from pydantic import BaseModel, EmailStr, field_validator
from typing import List, Optional
from datetime import datetime


class Product(BaseModel):
    id: int
    name: str
    brand: str
    category: str
    price: float
    stock: int
    description: Optional[str]
    requires_rx: bool


class OrderItem(BaseModel):
    product_id: int
    name: str
    quantity: int
    price: float

    @field_validator("quantity")
    @classmethod
    def qty_positive(cls, v):
        if v < 1:
            raise ValueError("quantity must be at least 1")
        return v

    @field_validator("price")
    @classmethod
    def price_positive(cls, v):
        if v <= 0:
            raise ValueError("price must be positive")
        return v


class OrderCreate(BaseModel):
    customer_name: str
    customer_email: str
    customer_phone: str
    address: str
    items: List[OrderItem]

    @field_validator("customer_name")
    @classmethod
    def name_not_empty(cls, v):
        if not v.strip():
            raise ValueError("name cannot be empty")
        return v.strip()

    @field_validator("items")
    @classmethod
    def items_not_empty(cls, v):
        if not v:
            raise ValueError("cart cannot be empty")
        return v


class OrderResponse(BaseModel):
    id: int
    customer_name: str
    customer_email: str
    customer_phone: str
    address: str
    items: List[OrderItem]
    subtotal: float
    delivery_fee: float
    total: float
    status: str
    created_at: str