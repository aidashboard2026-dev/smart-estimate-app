from logging.config import fileConfig

from alembic import context
from sqlalchemy import pool
from sqlalchemy.engine import Connection
from sqlalchemy.ext.asyncio import async_engine_from_config

from src.config import settings
from src.core.database import Base

# Import all ORM models so Alembic can detect them.
from src.modules.users.models import User
from src.modules.memberships.models import BusinessMembership
from src.modules.business.models import BusinessProfile
from src.modules.clients.models import Client
from src.modules.categories.models import Category
from src.modules.items.models import Item
from src.modules.documents.models import (
    Document,
    DocumentTable,
    DocumentColumn,
    DocumentRow,
)
from src.modules.payments.models import Payment
from src.modules.audit.models import AuditLog
from src.modules.sections.models import Section, SectionItem
from src.modules.whatsapp.models import WhatsAppConnection, WhatsAppMessage

config = context.config

if config.config_file_name is not None:
    fileConfig(config.config_file_name)

# Use the application's SQLAlchemy metadata.
target_metadata = Base.metadata


def get_database_url() -> str:
    """
    Get the database URL from the application's Settings.

    This keeps the real database credentials out of alembic.ini.
    """
    return settings.DATABASE_ASYNC_URL


def run_migrations_offline() -> None:
    """Run migrations in offline mode."""

    url = get_database_url()

    context.configure(
        url=url,
        target_metadata=target_metadata,
        literal_binds=True,
        dialect_opts={"paramstyle": "named"},
        compare_type=True,
        compare_server_default=False,
    )

    with context.begin_transaction():
        context.run_migrations()


def do_run_migrations(connection: Connection) -> None:
    """Configure Alembic and run migrations."""

    context.configure(
        connection=connection,
        target_metadata=target_metadata,
        compare_type=True,
        compare_server_default=False,
    )

    with context.begin_transaction():
        context.run_migrations()


async def run_async_migrations() -> None:
    """Run migrations using SQLAlchemy's async engine."""

    configuration = config.get_section(config.config_ini_section) or {}

    # Use the application's database URL instead of the placeholder
    # URL from alembic.ini.
    configuration["sqlalchemy.url"] = get_database_url()

    connectable = async_engine_from_config(
        configuration,
        prefix="sqlalchemy.",
        poolclass=pool.NullPool,
    )

    async with connectable.connect() as connection:
        await connection.run_sync(do_run_migrations)

    await connectable.dispose()


def run_migrations_online() -> None:
    """Run migrations in online mode."""

    import asyncio

    asyncio.run(run_async_migrations())


if context.is_offline_mode():
    run_migrations_offline()
else:
    run_migrations_online()
