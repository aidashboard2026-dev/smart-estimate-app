from sqlalchemy import String, JSON, ForeignKey
from sqlalchemy.orm import Mapped, mapped_column
from src.common.base_model import BaseModelMixin


class AuditLog(BaseModelMixin):
    __tablename__ = "audit_logs"

    user_id: Mapped[str] = mapped_column(ForeignKey("users.id", ondelete="CASCADE"), index=True, nullable=False)
    action: Mapped[str] = mapped_column(String(100), index=True, nullable=False) # e.g. DOCUMENT_CREATED, ITEM_DELETED
    entity_type: Mapped[str] = mapped_column(String(50), nullable=False)
    entity_id: Mapped[str] = mapped_column(String(36), nullable=True)
    changes: Mapped[dict] = mapped_column(JSON, default=dict, nullable=True)
    ip_address: Mapped[str] = mapped_column(String(45), nullable=True)
