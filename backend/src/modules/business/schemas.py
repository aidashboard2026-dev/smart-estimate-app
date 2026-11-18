from datetime import datetime
from decimal import Decimal
from typing import Optional

from pydantic import BaseModel, ConfigDict, EmailStr, Field


class BusinessProfileBase(BaseModel):
    # ============================================================
    # BUSINESS INFORMATION
    # ============================================================

    business_name: str = "My Business"
    logo_url: Optional[str] = None
    phone: Optional[str] = None
    email: Optional[EmailStr] = None
    address: Optional[str] = None
    gst_number: Optional[str] = None
    signature_url: Optional[str] = None
    stamp_url: Optional[str] = None
    description: Optional[str] = None
    terms_and_conditions: Optional[str] = None
    payment_info: Optional[dict] = None

    # ============================================================
    # BUSINESS PREFERENCES
    # ============================================================

    currency: str = "INR"
    tax_defaults: str = "18%"
    invoice_prefix: str = "INV"
    invoice_start_number: int = 1
    date_format: str = "DD/MM/YYYY"
    time_format: str = "12h"
    timezone: str = "Asia/Kolkata"
    language: str = "en"
    theme: str = "dark"

    # ============================================================
    # FUTURE DISCOUNT / TAX SETTINGS
    # ============================================================

    default_discount_rate: Decimal = Field(
        default=Decimal("0.00"),
        ge=Decimal("0"),
        le=Decimal("100"),
    )

    tax_country: str = Field(
        default="India",
        min_length=1,
        max_length=100,
    )

    # ============================================================
    # TAX 1
    # ============================================================

    tax_1_enabled: bool = True

    tax_1_name: str = Field(
        default="CGST",
        min_length=1,
        max_length=100,
    )

    tax_1_rate: Decimal = Field(
        default=Decimal("9.00"),
        ge=Decimal("0"),
        le=Decimal("100"),
    )

    # ============================================================
    # TAX 2
    # ============================================================

    tax_2_enabled: bool = True

    tax_2_name: str = Field(
        default="SGST",
        min_length=1,
        max_length=100,
    )

    tax_2_rate: Decimal = Field(
        default=Decimal("9.00"),
        ge=Decimal("0"),
        le=Decimal("100"),
    )


class BusinessProfileUpdate(BaseModel):
    # ============================================================
    # BUSINESS INFORMATION
    # ============================================================

    business_name: Optional[str] = None
    logo_url: Optional[str] = None
    phone: Optional[str] = None
    email: Optional[EmailStr] = None
    address: Optional[str] = None
    gst_number: Optional[str] = None
    signature_url: Optional[str] = None
    stamp_url: Optional[str] = None
    description: Optional[str] = None
    terms_and_conditions: Optional[str] = None
    payment_info: Optional[dict] = None

    # ============================================================
    # BUSINESS PREFERENCES
    # ============================================================

    currency: Optional[str] = None
    tax_defaults: Optional[str] = None
    invoice_prefix: Optional[str] = None
    invoice_start_number: Optional[int] = None
    date_format: Optional[str] = None
    time_format: Optional[str] = None
    timezone: Optional[str] = None
    language: Optional[str] = None
    theme: Optional[str] = None

    # ============================================================
    # FUTURE DISCOUNT / TAX SETTINGS
    # ============================================================

    default_discount_rate: Optional[Decimal] = Field(
        default=None,
        ge=Decimal("0"),
        le=Decimal("100"),
    )

    tax_country: Optional[str] = Field(
        default=None,
        min_length=1,
        max_length=100,
    )

    # ============================================================
    # TAX 1
    # ============================================================

    tax_1_enabled: Optional[bool] = None

    tax_1_name: Optional[str] = Field(
        default=None,
        min_length=1,
        max_length=100,
    )

    tax_1_rate: Optional[Decimal] = Field(
        default=None,
        ge=Decimal("0"),
        le=Decimal("100"),
    )

    # ============================================================
    # TAX 2
    # ============================================================

    tax_2_enabled: Optional[bool] = None

    tax_2_name: Optional[str] = Field(
        default=None,
        min_length=1,
        max_length=100,
    )

    tax_2_rate: Optional[Decimal] = Field(
        default=None,
        ge=Decimal("0"),
        le=Decimal("100"),
    )


class BusinessProfileResponse(BusinessProfileBase):
    id: str
    user_id: str
    created_at: datetime
    updated_at: datetime

    model_config = ConfigDict(from_attributes=True)