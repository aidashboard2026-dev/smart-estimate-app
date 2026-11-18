"""add business memberships

Revision ID: ee65e74a3cf7
Revises: dce1dc7ad50a
Create Date: 2026-10-28 07:54:24.878504

"""


from alembic import op
import sqlalchemy as sa


# revision identifiers, used by Alembic.
revision = 'ee65e74a3cf7'
down_revision = 'dce1dc7ad50a'
branch_labels = None
depends_on = None



def upgrade() -> None:
    op.create_index(
        "uq_business_memberships_one_active_member",
        "business_memberships",
        ["member_user_id"],
        unique=True,
        postgresql_where=sa.text(
            "status = 'active' "
            "AND member_user_id IS NOT NULL "
            "AND deleted_at IS NULL"
        ),
    )


def downgrade() -> None:
    op.drop_index(
        "uq_business_memberships_one_active_member",
        table_name="business_memberships",
    )