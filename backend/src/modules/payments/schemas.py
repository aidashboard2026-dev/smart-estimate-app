from decimal import Decimal
from typing import Optional
from pydantic import BaseModel, ConfigDict
from datetime import date, datetime


class PaymentCreate(BaseModel):
    amount: Decimal
    method: str = "UPI"
    payment_date: date
    reference: Optional[str] = None
    notes: Optional[str] = None


class PaymentResponse(PaymentCreate):
    id: str
    document_id: str
    user_id: str
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)
