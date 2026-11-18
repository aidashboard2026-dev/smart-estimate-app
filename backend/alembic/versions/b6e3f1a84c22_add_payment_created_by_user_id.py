"""add payment created_by_user_id

Revision ID: b6e3f1a84c22
Revises: a91c4e2b7d10
Create Date: 2026-11-12 12:50:00.000000

"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa


revision: str = "b6e3f1a84c22"
down_revision: Union[str, Sequence[str], None] = "a91c4e2b7d10"
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    op.add_column(
        "payments",
        sa.Column("created_by_user_id", sa.String(length=36), nullable=True),
    )
    op.create_index(
        "ix_payments_created_by_user_id",
        "payments",
        ["created_by_user_id"],
    )
    op.create_foreign_key(
        "payments_created_by_user_id_fkey",
        "payments",
        "users",
        ["created_by_user_id"],
        ["id"],
        ondelete="SET NULL",
    )


def downgrade() -> None:
    op.drop_constraint(
        "payments_created_by_user_id_fkey",
        "payments",
        type_="foreignkey",
    )
    op.drop_index("ix_payments_created_by_user_id", table_name="payments")
    op.drop_column("payments", "created_by_user_id")
