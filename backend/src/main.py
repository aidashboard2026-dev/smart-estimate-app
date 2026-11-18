from contextlib import asynccontextmanager
import logging
from fastapi import FastAPI, status
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
import os

from src.config import settings
from src.core.database import engine, Base
from src.core.logging import setup_logging
from src.core.security import initialize_firebase

# Import ORM models so Alembic/SQLAlchemy detects them
from src.modules.users import User, users_router
from src.modules.memberships.router import router as membership_router
from src.modules.business import BusinessProfile, business_router
from src.modules.clients import Client, clients_router
from src.modules.categories import Category
from src.modules.categories.router import router as categories_router
from src.modules.items import Item, items_router
from src.modules.documents import (
    Document,
    DocumentTable,
    DocumentColumn,
    DocumentRow,
)
from src.modules.payments import Payment, payments_router
from src.modules.audit import AuditLog
from src.modules.audit.router import router as audit_router
from src.modules.search import search_router
from src.modules.dashboard import dashboard_router
from src.modules.pdf import pdf_router
from src.modules.ai import ai_router
from src.modules.sections import Section, SectionItem
from src.modules.memberships.models import BusinessMembership
from src.modules.sections.router import router as sections_router
from src.modules.settings.router import router as settings_router
from src.modules.documents.router import router as documents_router
from src.modules.whatsapp.router import router as whatsapp_router


setup_logging()
logger = logging.getLogger(__name__)


@asynccontextmanager
async def lifespan(app: FastAPI):
    logger.info("Initializing application startup...")
    initialize_firebase()

    # Ensure local upload dir exists
    os.makedirs(settings.STORAGE_LOCAL_DIR, exist_ok=True)

    # Auto-create tables in dev environment
    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.create_all)

    yield

    logger.info("Shutting down application...")
    await engine.dispose()


app = FastAPI(
    title=settings.PROJECT_NAME,
    version="1.0.0",
    openapi_url=f"{settings.API_V1_STR}/openapi.json",
    lifespan=lifespan,
)

# CORS configuration
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Mount local upload storage if available
if os.path.exists(settings.STORAGE_LOCAL_DIR):
    app.mount(
        "/uploads", StaticFiles(directory=settings.STORAGE_LOCAL_DIR), name="uploads"
    )

# Mount API Routers under /api/v1
api_prefix = settings.API_V1_STR
app.include_router(users_router, prefix=api_prefix)
app.include_router(membership_router, prefix=api_prefix)
app.include_router(business_router, prefix=api_prefix)
app.include_router(clients_router, prefix=api_prefix)
app.include_router(categories_router, prefix=api_prefix)
app.include_router(items_router, prefix=api_prefix)
app.include_router(documents_router, prefix=api_prefix)
app.include_router(payments_router, prefix=api_prefix)
app.include_router(search_router, prefix=api_prefix)
app.include_router(dashboard_router, prefix=api_prefix)
app.include_router(pdf_router, prefix=api_prefix)
app.include_router(ai_router, prefix=api_prefix)
app.include_router(sections_router, prefix=api_prefix)
app.include_router(settings_router, prefix=api_prefix)
app.include_router(audit_router, prefix=api_prefix)
app.include_router(
    whatsapp_router,
    prefix=settings.API_V1_STR,
)


@app.get("/health", status_code=status.HTTP_200_OK, tags=["Health"])
async def health_check():
    return {"status": "healthy", "app": settings.PROJECT_NAME, "version": "1.0.0"}

