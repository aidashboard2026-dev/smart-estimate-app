
from sqlalchemy import String, ForeignKey, UniqueConstraint, Index
from sqlalchemy.orm import Mapped, mapped_column

from src.common.base_model import BaseModelMixin


class BusinessMembership(BaseModelMixin):
    __tablename__ = "business_memberships"

    __table_args__ = (
        UniqueConstraint(
            "owner_user_id",
            "invited_email",
            name="uq_business_membership_owner_email",
        ),
        Index(
            "ix_business_memberships_member_user_id",
            "member_user_id",
        ),
        Index(
            "ix_business_memberships_owner_user_id",
            "owner_user_id",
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
