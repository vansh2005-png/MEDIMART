from fastapi import APIRouter, HTTPException
from app.db.database import get_connection
from app.schemas.schemas import OrderCreate, OrderResponse
import json

router = APIRouter(prefix="/orders", tags=["orders"])

DELIVERY_FEE = 40.0


@router.post("", response_model=OrderResponse, status_code=201)
def create_order(payload: OrderCreate):
    conn = get_connection()
    cur = conn.cursor()

    product_ids = [item.product_id for item in payload.items]
    placeholders = ",".join(["?"] * len(product_ids))
    cur.execute(
        f"SELECT id, name, price, stock FROM products WHERE id IN ({placeholders})",
        product_ids,
    )
    product_rows = {row["id"]: dict(row) for row in cur.fetchall()}

    missing = [pid for pid in product_ids if pid not in product_rows]
    if missing:
        conn.close()
        raise HTTPException(status_code=400, detail=f"Invalid product ids: {missing}")

    normalized_items = []
    subtotal = 0.0
    for item in payload.items:
        product = product_rows[item.product_id]
        if item.quantity > product["stock"]:
            conn.close()
            raise HTTPException(
                status_code=400,
                detail=f"Insufficient stock for {product['name']}",
            )

        normalized_item = {
            "product_id": item.product_id,
            "name": product["name"],
            "quantity": item.quantity,
            "price": float(product["price"]),
        }
        normalized_items.append(normalized_item)
        subtotal += normalized_item["price"] * normalized_item["quantity"]

    total = subtotal + DELIVERY_FEE
    items_json = json.dumps(normalized_items)

    cur.execute(
        """INSERT INTO orders
           (customer_name, customer_email, customer_phone, address, items, subtotal, delivery_fee, total)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?)""",
        (
            payload.customer_name,
            payload.customer_email,
            payload.customer_phone,
            payload.address,
            items_json,
            subtotal,
            DELIVERY_FEE,
            total,
        ),
    )
    order_id = cur.lastrowid

    for item in normalized_items:
        cur.execute(
            "UPDATE products SET stock = stock - ? WHERE id = ?",
            (item["quantity"], item["product_id"]),
        )

    conn.commit()

    cur.execute("SELECT * FROM orders WHERE id = ?", (order_id,))
    row = dict(cur.fetchone())
    conn.close()

    row["items"] = json.loads(row["items"])
    return row


@router.get("/{order_id}", response_model=OrderResponse)
def get_order(order_id: int):
    conn = get_connection()
    cur = conn.cursor()
    cur.execute("SELECT * FROM orders WHERE id = ?", (order_id,))
    row = cur.fetchone()
    conn.close()
    if not row:
        raise HTTPException(status_code=404, detail="Order not found")
    data = dict(row)
    data["items"] = json.loads(data["items"])
    return data