from datetime import datetime

from sqlalchemy import (
    String,
    ForeignKey,
    Index,
    DateTime,
    text,
)
from sqlalchemy.orm import Mapped, mapped_column

from src.common.base_model import BaseModelMixin

from sqlalchemy.dialects.postgresql import JSONB

from src.modules.memberships.permissions import (
    get_default_staff_permissions,
)


class BusinessMembership(BaseModelMixin):
    __tablename__ = "business_memberships"

    __table_args__ = (
        Index(
            "ix_business_memberships_member_user_id",
            "member_user_id",
        ),
        Index(
            "ix_business_memberships_owner_user_id",
            "owner_user_id",
        ),
        Index(
            "uq_business_memberships_one_active_member",
            "member_user_id",
            unique=True,
            postgresql_where=text(
                "status = 'active' AND member_user_id IS NOT NULL AND deleted_at IS NULL"
            ),
        ),
        Index(
            "uq_business_membership_pending_owner_email",
            "owner_user_id",
            "invited_email",
            unique=True,
            postgresql_where=text("status = 'pending' AND deleted_at IS NULL"),
        ),
    )

    owner_user_id: Mapped[str] = mapped_column(
        ForeignKey("users.id", ondelete="CASCADE"),
        nullable=False,
    )

    member_user_id: Mapped[str | None] = mapped_column(
        ForeignKey("users.id", ondelete="CASCADE"),
        nullable=True,
    )

    invited_email: Mapped[str] = mapped_column(
        String(255),
        nullable=False,
    )

    role: Mapped[str] = mapped_column(
        String(20),
        default="staff",
        nullable=False,
    )

    status: Mapped[str] = mapped_column(
        String(20),
        default="pending",
        nullable=False,
    )

    expires_at: Mapped[datetime | None] = mapped_column(
        DateTime(timezone=True),
        nullable=True,
    )

    permissions: Mapped[dict] = mapped_column(
        JSONB,
        default=get_default_staff_permissions,
        nullable=False,
    )
