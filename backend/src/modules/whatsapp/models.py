from datetime import datetime
from typing import Optional

from sqlalchemy import Boolean, DateTime, ForeignKey, String, Text
from sqlalchemy.orm import Mapped, mapped_column

from src.common.base_model import BaseModelMixin


class WhatsAppConnection(BaseModelMixin):
    __tablename__ = "whatsapp_connections"

    user_id: Mapped[str] = mapped_column(
        String(36),
        ForeignKey("users.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )

    waba_id: Mapped[str] = mapped_column(
        String(100),
        nullable=False,
    )

    phone_number_id: Mapped[str] = mapped_column(
        String(100),
        nullable=False,
        unique=True,
        index=True,
    )

    display_phone_number: Mapped[Optional[str]] = mapped_column(
        String(50),
        nullable=True,
    )

    business_name: Mapped[Optional[str]] = mapped_column(
        String(255),
        nullable=True,
    )

    access_token_encrypted: Mapped[str] = mapped_column(
        Text,
        nullable=False,
    )

    token_expires_at: Mapped[Optional[datetime]] = mapped_column(
        DateTime(timezone=True),
        nullable=True,
    )

    status: Mapped[str] = mapped_column(
        String(30),
        nullable=False,
        default="active",
    )

    is_active: Mapped[bool] = mapped_column(
        Boolean,
        nullable=False,
        default=True,
    )

    last_verified_at: Mapped[Optional[datetime]] = mapped_column(
        DateTime(timezone=True),
        nullable=True,
    )

    last_error: Mapped[Optional[str]] = mapped_column(
        Text,
        nullable=True,
    )
    

class WhatsAppMessage(BaseModelMixin):
    __tablename__ = "whatsapp_messages"

    connection_id: Mapped[str] = mapped_column(
        String(36),
        ForeignKey("whatsapp_connections.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )

    meta_message_id: Mapped[Optional[str]] = mapped_column(
        String(255),
        nullable=True,
        unique=True,
    )

    direction: Mapped[str] = mapped_column(
        String(20),
        nullable=False,
    )

    sender_phone: Mapped[Optional[str]] = mapped_column(
        String(30),
        nullable=True,
    )

    recipient_phone: Mapped[Optional[str]] = mapped_column(
        String(30),
        nullable=True,
    )

    message_type: Mapped[str] = mapped_column(
        String(30),
        nullable=False,
        default="text",
    )

    message_text: Mapped[Optional[str]] = mapped_column(
        Text,
        nullable=True,
    )

    status: Mapped[str] = mapped_column(
        String(30),
        nullable=False,
        default="received",
        index=True,
    )

    error_details: Mapped[Optional[str]] = mapped_column(
        Text,
        nullable=True,
    )

    message_timestamp: Mapped[Optional[datetime]] = mapped_column(
        DateTime(timezone=True),
        nullable=True,
    )
