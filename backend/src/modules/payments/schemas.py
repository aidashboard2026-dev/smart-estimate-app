
from decimal import Decimal
from typing import Optional, Literal
from pydantic import BaseModel, ConfigDict, Field
from datetime import date, datetime


class PaymentCreate(BaseModel):
    amount: Decimal = Field(gt=0)
    method: Literal[
        "Cash",
        "UPI",
        "Bank Transfer",
        "Card",
        "Other",
    ] = "UPI"
    payment_date: date
    reference: Optional[str] = None
    notes: Optional[str] = None


class PaymentResponse(PaymentCreate):
    id: str
    document_id: str
    user_id: str
    created_by_user_id: Optional[str] = None
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)
