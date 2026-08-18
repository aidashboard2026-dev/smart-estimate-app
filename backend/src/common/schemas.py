from typing import Generic, List, Optional, TypeVar
from pydantic import BaseModel, ConfigDict

T = TypeVar("T")


class PageResponse(BaseModel, Generic[T]):
    items: List[T]
    total: int
    page: int
    page_size: int
    pages: int

    model_config = ConfigDict(from_attributes=True)


class ErrorResponse(BaseModel):
    code: str
    detail: str
    status_code: int


class MessageResponse(BaseModel):
    message: str
    success: bool = True
