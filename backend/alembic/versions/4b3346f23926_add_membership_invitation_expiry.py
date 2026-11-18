"""add membership invitation expiry

Revision ID: 4b3346f23926
Revises: b25f2d0a280f
Create Date: 2026-11-03 08:14:02.845105

"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa


# revision identifiers, used by Alembic.
revision: str = '4b3346f23926'
down_revision: Union[str, Sequence[str], None] = 'b25f2d0a280f'
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    op.add_column(
        "business_memberships",
        sa.Column("expires_at", sa.DateTime(timezone=True), nullable=True),
    )

    # Preserve existing pending invitations with a 3-day expiry.
    op.execute("""
        UPDATE business_memberships
        SET expires_at = created_at + INTERVAL '3 days'
        WHERE status = 'pending'
        AND deleted_at IS NULL
    """)

    op.drop_constraint(
        "uq_business_membership_owner_email",
        "business_memberships",
        type_="unique",
    )

    # Keep uq_business_memberships_one_active_member unchanged.
    op.create_index(
        "uq_business_membership_pending_owner_email",
        "business_memberships",
        ["owner_user_id", "invited_email"],
        unique=True,
        postgresql_where=sa.text(
            "status = 'pending' AND deleted_at IS NULL"
        ),
    )


def downgrade() -> None:
    op.drop_index(
        "uq_business_membership_pending_owner_email",
        table_name="business_memberships",
        postgresql_where=sa.text(
            "status = 'pending' AND deleted_at IS NULL"
        ),
    )

    op.create_unique_constraint(
        "uq_business_membership_owner_email",
        "business_memberships",
        ["owner_user_id", "invited_email"],
    )

    op.drop_column("business_memberships", "expires_at")