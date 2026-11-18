from decimal import Decimal
from typing import List, Optional
from pydantic import BaseModel, ConfigDict, Field
from datetime import date, time, datetime
from src.modules.clients.schemas import ClientResponse


class DocumentColumnSchema(BaseModel):
    id: Optional[str] = None
    name: str
    col_type: str = "text" # text, number, currency, percentage, date
    width: int = 150
    alignment: str = "left"
    format_mask: Optional[str] = None
    sort_order: int = 0

    model_config = ConfigDict(from_attributes=True)


class DocumentRowSchema(BaseModel):
    id: Optional[str] = None
    item_id: Optional[str] = None
    position: int = 0
    cell_data: dict = Field(default_factory=dict)

    model_config = ConfigDict(from_attributes=True)


class DocumentTableSchema(BaseModel):
    id: Optional[str] = None
    name: str = "Items Table"
    sort_order: int = 0
    row_count: int = 0
    col_count: int = 0
    columns: List[DocumentColumnSchema] = Field(default_factory=list)
    rows: List[DocumentRowSchema] = Field(default_factory=list)

    model_config = ConfigDict(from_attributes=True)


class DocumentBase(BaseModel):
    client_id: Optional[str] = None
    document_type: str = "Invoice"
    document_number: Optional[str] = None
    title: str = "Untitled Section"
    status: str = "Draft"
    payment_status: str = "Unpaid"
    
    subtotal: Decimal = Decimal("0.00")
    discount_amount: Decimal = Decimal("0.00")
    discount_type: str = "fixed"
    tax_amount: Decimal = Decimal("0.00")
    total_amount: Decimal = Decimal("0.00")
    paid_amount: Decimal = Decimal("0.00")
    balance_amount: Decimal = Decimal("0.00")
    
    document_date: Optional[date] = None
    document_time: Optional[time] = None
    notes: Optional[str] = None
    is_pinned: bool = False
    is_archived: bool = False
    metadata_json: Optional[dict] = Field(default_factory=dict)


class DocumentCreate(BaseModel):
    document_type: str = "Invoice"
    title: Optional[str] = None
    client_id: Optional[str] = None
    document_date: Optional[date] = None
    
class DocumentClientUpdate(BaseModel):
    client_id: Optional[str] = None
    name: str
    phone: Optional[str] = None
    email: Optional[str] = None
    gst_number: Optional[str] = None
    address: Optional[str] = None
    
class DocumentItemsAdd(BaseModel):
    item_ids: List[str] = Field(
        ...,
        min_length=1,
        description="Item IDs to add to the document",
    )


class DocumentUpdate(BaseModel):
    client_id: Optional[str] = None
    document_type: Optional[str] = None
    title: Optional[str] = None
    status: Optional[str] = None
    payment_status: Optional[str] = None
    
    subtotal: Optional[Decimal] = None
    discount_amount: Optional[Decimal] = None
    discount_type: Optional[str] = None
    tax_amount: Optional[Decimal] = None
    total_amount: Optional[Decimal] = None
    paid_amount: Optional[Decimal] = None
    balance_amount: Optional[Decimal] = None
    
    document_date: Optional[date] = None
    document_time: Optional[time] = None
    notes: Optional[str] = None
    is_pinned: Optional[bool] = None
    is_archived: Optional[bool] = None
    metadata_json: Optional[dict] = None
    tables: Optional[List[DocumentTableSchema]] = None


class DocumentResponse(DocumentBase):
    id: str
    user_id: str
    document_number: str
    created_at: datetime
    updated_at: datetime

    client: Optional[ClientResponse] = None

    # Client details saved specifically for this document
    client_snapshot: Optional[dict] = None

    tables: List[DocumentTableSchema] = Field(
        default_factory=list
    )

    model_config = ConfigDict(from_attributes=True)