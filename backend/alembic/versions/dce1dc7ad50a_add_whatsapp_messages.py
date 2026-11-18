"""add whatsapp messages

Revision ID: dce1dc7ad50a
Revises: 08cf55e0e0aa
"""

from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa

revision: str = "dce1dc7ad50a"
down_revision: Union[str, Sequence[str], None] = "08cf55e0e0aa"
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    op.create_table(
        "whatsapp_messages",
        sa.Column("connection_id", sa.String(length=36), nullable=False),
        sa.Column("meta_message_id", sa.String(length=255), nullable=True),
        sa.Column("direction", sa.String(length=20), nullable=False),
        sa.Column("sender_phone", sa.String(length=30), nullable=True),
        sa.Column("recipient_phone", sa.String(length=30), nullable=True),
        sa.Column("message_type", sa.String(length=30), nullable=False),
        sa.Column("message_text", sa.Text(), nullable=True),
        sa.Column("status", sa.String(length=30), nullable=False),
        sa.Column("error_details", sa.Text(), nullable=True),
        sa.Column("message_timestamp", sa.DateTime(timezone=True), nullable=True),
        sa.Column("id", sa.String(length=36), nullable=False),
        sa.Column("created_at", sa.DateTime(timezone=True), nullable=False),
        sa.Column("updated_at", sa.DateTime(timezone=True), nullable=False),
        sa.Column("deleted_at", sa.DateTime(timezone=True), nullable=True),
        sa.ForeignKeyConstraint(
            ["connection_id"],
            ["whatsapp_connections.id"],
            ondelete="CASCADE",
        ),
        sa.PrimaryKeyConstraint("id"),
        sa.UniqueConstraint("meta_message_id"),
    )

    op.create_index(
        "ix_whatsapp_messages_connection_id",
        "whatsapp_messages",
        ["connection_id"],
    )
    op.create_index(
        "ix_whatsapp_messages_status",
        "whatsapp_messages",
        ["status"],
    )


def downgrade() -> None:
    op.drop_index("ix_whatsapp_messages_status", table_name="whatsapp_messages")
    op.drop_index("ix_whatsapp_messages_connection_id", table_name="whatsapp_messages")
    op.drop_table("whatsapp_messages")