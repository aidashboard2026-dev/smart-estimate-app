from datetime import datetime
from typing import List, Optional

from pydantic import BaseModel, ConfigDict, Field


class SectionCreate(BaseModel):
    name: str = Field(
        ...,
        min_length=1,
        max_length=255,
    )

    description: Optional[str] = None

    item_ids: List[str] = Field(
        default_factory=list
    )


class SectionUpdate(BaseModel):
    name: Optional[str] = Field(
        default=None,
        min_length=1,
        max_length=255,
    )

    description: Optional[str] = None

    item_ids: Optional[List[str]] = None


class SectionItemResponse(BaseModel):
    id: str
    item_id: str
    sort_order: int
    quantity: int

    model_config = ConfigDict(
        from_attributes=True
    )


class SectionResponse(BaseModel):
    id: str
    user_id: str
    name: str
    description: Optional[str]
    is_active: bool
    created_at: datetime
    updated_at: datetime

    items: List[SectionItemResponse] = Field(
        default_factory=list
    )

    model_config = ConfigDict(
        from_attributes=True
    )
