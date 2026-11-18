from datetime import date, datetime, time
from decimal import Decimal
from typing import List, Optional
from sqlalchemy import String, Text, Numeric, Integer, Boolean, Date, Time, JSON, ForeignKey
from sqlalchemy.orm import Mapped, mapped_column, relationship
from src.common.base_model import BaseModelMixin


class Document(BaseModelMixin):
    __tablename__ = "documents"

    user_id: Mapped[str] = mapped_column(ForeignKey("users.id", ondelete="CASCADE"), index=True, nullable=False)
    client_id: Mapped[str] = mapped_column(ForeignKey("clients.id", ondelete="SET NULL"), nullable=True)
    
    document_type: Mapped[str] = mapped_column(String(50), index=True, default="Invoice", nullable=False)
    document_number: Mapped[str] = mapped_column(String(100), index=True, nullable=False)
    title: Mapped[str] = mapped_column(String(255), default="Untitled Section", nullable=False)
    
    status: Mapped[str] = mapped_column(String(30), default="Draft", nullable=False)
    payment_status: Mapped[str] = mapped_column(String(30), default="Unpaid", nullable=False)
    
    # Financial fields
    subtotal: Mapped[Decimal] = mapped_column(Numeric(14, 2), default=Decimal("0.00"), nullable=False)
    discount_amount: Mapped[Decimal] = mapped_column(Numeric(14, 2), default=Decimal("0.00"), nullable=False)
    discount_type: Mapped[str] = mapped_column(String(20), default="fixed", nullable=False) # 'fixed' or 'percentage'
    tax_amount: Mapped[Decimal] = mapped_column(Numeric(14, 2), default=Decimal("0.00"), nullable=False)
    total_amount: Mapped[Decimal] = mapped_column(Numeric(14, 2), default=Decimal("0.00"), nullable=False)
    paid_amount: Mapped[Decimal] = mapped_column(Numeric(14, 2), default=Decimal("0.00"), nullable=False)
    balance_amount: Mapped[Decimal] = mapped_column(Numeric(14, 2), default=Decimal("0.00"), nullable=False)
    
    document_date: Mapped[Optional[date]] = mapped_column(Date, nullable=True)
    document_time: Mapped[Optional[time]] = mapped_column(Time, nullable=True)
    notes: Mapped[str] = mapped_column(Text, nullable=True)
    
    # UI states
    is_pinned: Mapped[bool] = mapped_column(Boolean, default=False, nullable=False)
    is_archived: Mapped[bool] = mapped_column(Boolean, default=False, nullable=False)
    metadata_json: Mapped[dict] = mapped_column(JSON, default=dict, nullable=True)
    
    @property
    def client_snapshot(self):
        return (self.metadata_json or {}).get(
            "client_snapshot"
        )

    client = relationship("Client")
    tables = relationship("DocumentTable", back_populates="document", cascade="all, delete-orphan", order_by="DocumentTable.sort_order")
    payments = relationship("Payment", back_populates="document", cascade="all, delete-orphan")


class DocumentTable(BaseModelMixin):
    __tablename__ = "document_tables"

    document_id: Mapped[str] = mapped_column(ForeignKey("documents.id", ondelete="CASCADE"), index=True, nullable=False)
    name: Mapped[str] = mapped_column(String(100), default="Items Table", nullable=False)
    sort_order: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
    row_count: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
    col_count: Mapped[int] = mapped_column(Integer, default=0, nullable=False)

    document = relationship("Document", back_populates="tables")
    columns = relationship("DocumentColumn", back_populates="table", cascade="all, delete-orphan", order_by="DocumentColumn.sort_order")
    rows = relationship("DocumentRow", back_populates="table", cascade="all, delete-orphan", order_by="DocumentRow.position")


class DocumentColumn(BaseModelMixin):
    __tablename__ = "document_columns"

    table_id: Mapped[str] = mapped_column(ForeignKey("document_tables.id", ondelete="CASCADE"), index=True, nullable=False)
    name: Mapped[str] = mapped_column(String(100), nullable=False)
    col_type: Mapped[str] = mapped_column(String(30), default="text", nullable=False) # text, number, currency, percentage, date
    width: Mapped[int] = mapped_column(Integer, default=150, nullable=False)
    alignment: Mapped[str] = mapped_column(String(15), default="left", nullable=False) # left, right, center
    format_mask: Mapped[str] = mapped_column(String(50), nullable=True)
    sort_order: Mapped[int] = mapped_column(Integer, default=0, nullable=False)

    table = relationship("DocumentTable", back_populates="columns")


class DocumentRow(BaseModelMixin):
    __tablename__ = "document_rows"

    table_id: Mapped[str] = mapped_column(ForeignKey("document_tables.id", ondelete="CASCADE"), index=True, nullable=False)
    item_id: Mapped[str] = mapped_column(ForeignKey("items.id", ondelete="SET NULL"), nullable=True)
    position: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
    cell_data: Mapped[dict] = mapped_column(JSON, default=dict, nullable=False)

    table = relationship("DocumentTable", back_populates="rows")
    item = relationship("Item")
