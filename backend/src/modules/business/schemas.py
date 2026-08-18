from typing import Optional
from pydantic import BaseModel, ConfigDict, EmailStr
from datetime import datetime


class BusinessProfileBase(BaseModel):
    business_name: str = "My Business"
    logo_url: Optional[str] = None
    phone: Optional[str] = None
    email: Optional[EmailStr] = None
    address: Optional[str] = None
    gst_number: Optional[str] = None
    signature_url: Optional[str] = None
    stamp_url: Optional[str] = None
    description: Optional[str] = None
    payment_info: Optional[dict] = None

    currency: str = "INR"
    tax_defaults: str = "18%"
    invoice_prefix: str = "INV"
    invoice_start_number: int = 1
    date_format: str = "DD/MM/YYYY"
    time_format: str = "12h"
    timezone: str = "Asia/Kolkata"
    language: str = "en"
    theme: str = "dark"


class BusinessProfileUpdate(BaseModel):
    business_name: Optional[str] = None
    logo_url: Optional[str] = None
    phone: Optional[str] = None
    email: Optional[EmailStr] = None
    address: Optional[str] = None
    gst_number: Optional[str] = None
    signature_url: Optional[str] = None
    stamp_url: Optional[str] = None
    description: Optional[str] = None
    payment_info: Optional[dict] = None

    currency: Optional[str] = None
    tax_defaults: Optional[str] = None
    invoice_prefix: Optional[str] = None
    invoice_start_number: Optional[int] = None
    date_format: Optional[str] = None
    time_format: Optional[str] = None
    timezone: Optional[str] = None
    language: Optional[str] = None
    theme: Optional[str] = None


class BusinessProfileResponse(BusinessProfileBase):
    id: str
    user_id: str
    created_at: datetime
    updated_at: datetime

    model_config = ConfigDict(from_attributes=True)
