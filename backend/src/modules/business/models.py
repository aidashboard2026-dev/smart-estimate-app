from decimal import Decimal
from datetime import date, datetime
from sqlalchemy import (
    String,
    Text,
    JSON,
    ForeignKey,
    Boolean,
    Numeric,
)
from sqlalchemy.orm import Mapped, mapped_column, relationship

from src.common.base_model import BaseModelMixin


class BusinessProfile(BaseModelMixin):
    __tablename__ = "business_profiles"

    # ============================================================
    # BUSINESS INFORMATION
    # ============================================================

    user_id: Mapped[str] = mapped_column(
        ForeignKey("users.id", ondelete="CASCADE"),
        unique=True,
        nullable=False,
    )

    business_name: Mapped[str] = mapped_column(
        String(255),
        default="My Business",
        nullable=False,
    )

    logo_url: Mapped[str] = mapped_column(
        String(500),
        nullable=True,
    )

    phone: Mapped[str] = mapped_column(
        String(50),
        nullable=True,
    )

    email: Mapped[str] = mapped_column(
        String(255),
        nullable=True,
    )

    address: Mapped[str] = mapped_column(
        Text,
        nullable=True,
    )

    gst_number: Mapped[str] = mapped_column(
        String(50),
        nullable=True,
    )

    signature_url: Mapped[str] = mapped_column(
        String(500),
        nullable=True,
    )

    stamp_url: Mapped[str] = mapped_column(
        String(500),
        nullable=True,
    )

    description: Mapped[str] = mapped_column(
        Text,
        nullable=True,
    )

    terms_and_conditions: Mapped[str] = mapped_column(
        Text,
        nullable=True,
    )

    payment_info: Mapped[dict] = mapped_column(
        JSON,
        default=dict,
        nullable=True,
    )

    # ============================================================
    # BUSINESS PREFERENCES
    # ============================================================

    currency: Mapped[str] = mapped_column(
        String(10),
        default="INR",
        nullable=False,
    )

    # Existing field kept for backward compatibility.
    tax_defaults: Mapped[str] = mapped_column(
        String(50),
        default="18%",
        nullable=False,
    )

    invoice_prefix: Mapped[str] = mapped_column(
        String(20),
        default="INV",
        nullable=False,
    )

    invoice_start_number: Mapped[int] = mapped_column(
        default=1,
        nullable=False,
    )

    date_format: Mapped[str] = mapped_column(
        String(30),
        default="DD/MM/YYYY",
        nullable=False,
    )

    time_format: Mapped[str] = mapped_column(
        String(20),
        default="12h",
        nullable=False,
    )

    timezone: Mapped[str] = mapped_column(
        String(50),
        default="Asia/Kolkata",
        nullable=False,
    )

    language: Mapped[str] = mapped_column(
        String(10),
        default="en",
        nullable=False,
    )

    theme: Mapped[str] = mapped_column(
        String(20),
        default="dark",
        nullable=False,
    )

    # ============================================================
    # FUTURE TAX / DISCOUNT SETTINGS
    # ============================================================

    # Default discount percentage.
    # Example: 5.00 = 5%
    default_discount_rate: Mapped[Decimal] = mapped_column(
        Numeric(5, 2),
        default=Decimal("0.00"),
        nullable=False,
    )

    # Country used to determine the tax configuration.
    # Example:
    # India, USA, UK, UAE, etc.
    tax_country: Mapped[str] = mapped_column(
        String(100),
        default="India",
        nullable=False,
    )

    # ============================================================
    # TAX 1
    # ============================================================

    tax_1_enabled: Mapped[bool] = mapped_column(
        Boolean,
        default=True,
        nullable=False,
    )

    tax_1_name: Mapped[str] = mapped_column(
        String(100),
        default="CGST",
        nullable=False,
    )

    # Example:
    # India -> 9.00
    # USA -> configurable
    tax_1_rate: Mapped[Decimal] = mapped_column(
        Numeric(5, 2),
        default=Decimal("9.00"),
        nullable=False,
    )

    # ============================================================
    # TAX 2
    # ============================================================

    tax_2_enabled: Mapped[bool] = mapped_column(
        Boolean,
        default=True,
        nullable=False,
    )

    tax_2_name: Mapped[str] = mapped_column(
        String(100),
        default="SGST",
        nullable=False,
    )

    # Example:
    # India -> 9.00
    # Other countries -> configurable
    tax_2_rate: Mapped[Decimal] = mapped_column(
        Numeric(5, 2),
        default=Decimal("9.00"),
        nullable=False,
    )

    # ============================================================
    # RELATIONSHIP
    # ============================================================

    user = relationship(
        "User",
        back_populates="business_profile",
    )
