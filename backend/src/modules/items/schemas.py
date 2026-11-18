from pydantic import BaseModel, ConfigDict, Field
from uuid import UUID
from decimal import Decimal
from typing import Optional
from datetime import datetime


class BulkDeleteItems(BaseModel):
    item_ids: list[UUID] = Field(min_length=1, max_length=100)
class ItemBase(BaseModel):
    name: str
    category_id: Optional[str] = None
    image_url: Optional[str] = None
    rate: Decimal = Decimal("0.00")
    quantity: int = 1
    description: Optional[str] = None
    sku: Optional[str] = None
    tax_rate: Decimal = Decimal("0.00")
    unit: str = "Pcs"
    is_active: bool = True

    stock: int = 0
    reserved: int = 0
    low_stock_threshold: int = 5


class ItemCreate(ItemBase):
    pass


class ItemUpdate(BaseModel):
    name: Optional[str] = None
    category_id: Optional[str] = None
    image_url: Optional[str] = None
    rate: Optional[Decimal] = None
    quantity: Optional[int] = None
    description: Optional[str] = None
    sku: Optional[str] = None
    tax_rate: Optional[Decimal] = None
    unit: Optional[str] = None
    is_active: Optional[bool] = None

    stock: Optional[int] = None
    reserved: Optional[int] = None
    low_stock_threshold: Optional[int] = None


class ItemResponse(ItemBase):
    id: str
    user_id: str
    created_at: datetime
    updated_at: datetime

    model_config = ConfigDict(
        from_attributes=True
    )