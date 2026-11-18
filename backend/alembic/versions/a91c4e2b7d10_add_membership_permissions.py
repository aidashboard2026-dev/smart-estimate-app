"""add membership permissions

Revision ID: a91c4e2b7d10
Revises: 4b3346f23926
Create Date: 2026-11-12 12:50:00.000000

"""

import json
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa
from sqlalchemy.dialects import postgresql

revision: str = "a91c4e2b7d10"
down_revision: Union[str, Sequence[str], None] = "4b3346f23926"
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


# Frozen default-deny structure. Do not import application code here;
# later permission edits must not rewrite this historical backfill.
STAFF_DEFAULT_DENY_PERMISSIONS = {
    "dashboard": {"view": False},
    "documents": {
        "view": False,
        "create": False,
        "edit": False,
        "delete": False,
    },
    "clients": {
        "view": False,
        "create": False,
        "edit": False,
        "delete": False,
    },
    "items": {
        "view": False,
        "create": False,
        "edit": False,
        "delete": False,
    },
    "sections": {
        "view": False,
        "create": False,
        "edit": False,
        "delete": False,
    },
    "categories": {
        "view": False,
        "create": False,
        "edit": False,
        "delete": False,
    },
    "payments": {"view": False, "record": False},
    "whatsapp": {"view": False, "send": False},
    "ai": {"use": False},
}

_PERMISSIONS_JSON = json.dumps(STAFF_DEFAULT_DENY_PERMISSIONS, separators=(",", ":"))
_PERMISSIONS_DEFAULT = sa.text("""
    jsonb_build_object(
        'dashboard', jsonb_build_object('view', false),
        'documents', jsonb_build_object(
            'view', false, 'create', false, 'edit', false, 'delete', false
        ),
        'clients', jsonb_build_object(
            'view', false, 'create', false, 'edit', false, 'delete', false
        ),
        'items', jsonb_build_object(
            'view', false, 'create', false, 'edit', false, 'delete', false
        ),
        'sections', jsonb_build_object(
            'view', false, 'create', false, 'edit', false, 'delete', false
        ),
        'categories', jsonb_build_object(
            'view', false, 'create', false, 'edit', false, 'delete', false
        ),
        'payments', jsonb_build_object('view', false, 'record', false),
        'whatsapp', jsonb_build_object('view', false, 'send', false),
        'ai', jsonb_build_object('use', false)
    )
    """)


def upgrade() -> None:
    op.add_column(
        "business_memberships",
        sa.Column(
            "permissions",
            postgresql.JSONB(astext_type=sa.Text()),
            nullable=True,
        ),
    )

    # Every existing membership, including pending and active staff, starts denied.
    op.execute(
        sa.text(
            "UPDATE business_memberships "
            "SET permissions = CAST(:permissions AS jsonb) "
            "WHERE permissions IS NULL"
        ).bindparams(permissions=_PERMISSIONS_JSON)
    )

    op.alter_column(
        "business_memberships",
        "permissions",
        existing_type=postgresql.JSONB(astext_type=sa.Text()),
        nullable=False,
        server_default=_PERMISSIONS_DEFAULT,
    )


def downgrade() -> None:
    op.drop_column("business_memberships", "permissions")
