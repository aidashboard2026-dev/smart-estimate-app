"""enforce single active business membership

Revision ID: 8a9beeeee469
Revises: ee65e74a3cf7
Create Date: 2026-10-30 02:01:32.167456

"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa


# revision identifiers, used by Alembic.
revision: str = '8a9beeeee469'
down_revision: Union[str, Sequence[str], None] = 'ee65e74a3cf7'
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    """Upgrade schema."""
    pass


def downgrade() -> None:
    """Downgrade schema."""
    pass
