from sqlalchemy import String, Text, JSON, ForeignKey
from sqlalchemy.orm import Mapped, mapped_column, relationship
from src.common.base_model import BaseModelMixin


class BusinessProfile(BaseModelMixin):
    __tablename__ = "business_profiles"

    user_id: Mapped[str] = mapped_column(ForeignKey("users.id", ondelete="CASCADE"), unique=True, nullable=False)
    business_name: Mapped[str] = mapped_column(String(255), default="My Business", nullable=False)
    logo_url: Mapped[str] = mapped_column(String(500), nullable=True)
    phone: Mapped[str] = mapped_column(String(50), nullable=True)
    email: Mapped[str] = mapped_column(String(255), nullable=True)
    address: Mapped[str] = mapped_column(Text, nullable=True)
    gst_number: Mapped[str] = mapped_column(String(50), nullable=True)
    signature_url: Mapped[str] = mapped_column(String(500), nullable=True)
    stamp_url: Mapped[str] = mapped_column(String(500), nullable=True)
    description: Mapped[str] = mapped_column(Text, nullable=True)
    payment_info: Mapped[dict] = mapped_column(JSON, default=dict, nullable=True)

    # Business preferences
    currency: Mapped[str] = mapped_column(String(10), default="INR", nullable=False)
    tax_defaults: Mapped[str] = mapped_column(String(50), default="18%", nullable=False)
    invoice_prefix: Mapped[str] = mapped_column(String(20), default="INV", nullable=False)
    invoice_start_number: Mapped[int] = mapped_column(default=1, nullable=False)
    date_format: Mapped[str] = mapped_column(String(30), default="DD/MM/YYYY", nullable=False)
    time_format: Mapped[str] = mapped_column(String(20), default="12h", nullable=False)
    timezone: Mapped[str] = mapped_column(String(50), default="Asia/Kolkata", nullable=False)
    language: Mapped[str] = mapped_column(String(10), default="en", nullable=False)
    theme: Mapped[str] = mapped_column(String(20), default="dark", nullable=False)

    user = relationship("User", back_populates="business_profile")
