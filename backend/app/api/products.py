from fastapi import APIRouter, HTTPException, Query
from typing import List, Optional
from app.db.database import get_connection
from app.schemas.schemas import Product

router = APIRouter(prefix="/products", tags=["products"])


@router.get("", response_model=List[Product])
def list_products(
    category: Optional[str] = Query(None),
    search: Optional[str] = Query(None),
):
    conn = get_connection()
    cur = conn.cursor()

    sql = "SELECT * FROM products WHERE 1=1"
    params: list = []

    if category:
        sql += " AND category = ?"
        params.append(category)
    if search:
        sql += " AND (name LIKE ? OR brand LIKE ? OR description LIKE ?)"
        term = f"%{search}%"
        params.extend([term, term, term])

    sql += " ORDER BY category, name"
    cur.execute(sql, params)
    rows = [dict(r) for r in cur.fetchall()]
    conn.close()
    return rows


@router.get("/categories", tags=["products"])
def list_categories():
    conn = get_connection()
    cur = conn.cursor()
    cur.execute("SELECT DISTINCT category FROM products ORDER BY category")
    categories = [r[0] for r in cur.fetchall()]
    conn.close()
    return categories


@router.get("/{product_id}", response_model=Product)
def get_product(product_id: int):
    conn = get_connection()
    cur = conn.cursor()
    cur.execute("SELECT * FROM products WHERE id = ?", (product_id,))
    row = cur.fetchone()
    conn.close()
    if not row:
        raise HTTPException(status_code=404, detail="Product not found")
    return dict(row)