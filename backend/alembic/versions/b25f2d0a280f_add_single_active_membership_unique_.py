"""add single active membership unique index"""

from typing import Sequence, Union

from alembic import op

revision: str = "b25f2d0a280f"
down_revision: Union[str, Sequence[str], None] = "8a9beeeee469"
branch_labels = None
depends_on = None


def upgrade() -> None:
    op.execute("""
        CREATE UNIQUE INDEX IF NOT EXISTS
        uq_business_memberships_one_active_member
        ON business_memberships (member_user_id)
        WHERE status = 'active'
          AND member_user_id IS NOT NULL
          AND deleted_at IS NULL;
    """)


def downgrade() -> None:
    op.execute("""
        DROP INDEX IF EXISTS
        uq_business_memberships_one_active_member;
    """)