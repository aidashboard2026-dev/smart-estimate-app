from datetime import date
from decimal import Decimal
from sqlalchemy import String, Text, Numeric, Date, ForeignKey
from sqlalchemy.orm import Mapped, mapped_column, relationship
from src.common.base_model import BaseModelMixin


class Payment(BaseModelMixin):
    __tablename__ = "payments"

    document_id: Mapped[str] = mapped_column(ForeignKey("documents.id", ondelete="CASCADE"), index=True, nullable=False)
    user_id: Mapped[str] = mapped_column( ForeignKey("users.id", ondelete="CASCADE"), index=True, nullable=False,)
    created_by_user_id: Mapped[str | None] = mapped_column(ForeignKey("users.id", ondelete="SET NULL"), index=True, nullable=True,)  
    amount: Mapped[Decimal] = mapped_column(Numeric(14, 2), default=Decimal("0.00"), nullable=False)
    method: Mapped[str] = mapped_column(String(50), default="UPI", nullable=False) # Cash, UPI, Bank Transfer, Card, Other
    payment_date: Mapped[date] = mapped_column(Date, nullable=False)
    reference: Mapped[str] = mapped_column(String(100), nullable=True)
    notes: Mapped[str] = mapped_column(Text, nullable=True)

    document = relationship("Document", back_populates="payments")
