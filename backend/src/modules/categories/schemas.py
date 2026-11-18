
from typing import Optional
from pydantic import BaseModel, ConfigDict
from datetime import datetime


class CategoryBase(BaseModel):
    name: str
    color: str = "#6366f1"
    sort_order: int = 0


class CategoryCreate(CategoryBase):
    pass


class CategoryUpdate(BaseModel):
    name: Optional[str] = None
    color: Optional[str] = None
    sort_order: Optional[int] = None


class CategoryResponse(CategoryBase):
    id: str
    user_id: str
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)
