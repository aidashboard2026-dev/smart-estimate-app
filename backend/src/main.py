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
from src.modules.users.models import User
from src.modules.business.models import BusinessProfile
from src.modules.clients.models import Client
from src.modules.categories.models import Category
from src.modules.items.models import Item
from src.modules.documents.models import Document, DocumentTable, DocumentColumn, DocumentRow
from src.modules.payments.models import Payment
from src.modules.audit.models import AuditLog

# Import API Routers
from src.modules.users.router import router as users_router
from src.modules.business.router import router as business_router
from src.modules.clients.router import router as clients_router
from src.modules.items.router import router as items_router
from src.modules.documents.router import router as documents_router
from src.modules.payments.router import router as payments_router
from src.modules.search.router import router as search_router
from src.modules.dashboard.router import router as dashboard_router
from src.modules.pdf.router import router as pdf_router
from src.modules.ai.router import router as ai_router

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
    app.mount("/uploads", StaticFiles(directory=settings.STORAGE_LOCAL_DIR), name="uploads")

# Mount API Routers under /api/v1
api_prefix = settings.API_V1_STR
app.include_router(users_router, prefix=api_prefix)
app.include_router(business_router, prefix=api_prefix)
app.include_router(clients_router, prefix=api_prefix)
app.include_router(items_router, prefix=api_prefix)
app.include_router(documents_router, prefix=api_prefix)
app.include_router(payments_router, prefix=api_prefix)
app.include_router(search_router, prefix=api_prefix)
app.include_router(dashboard_router, prefix=api_prefix)
app.include_router(pdf_router, prefix=api_prefix)
app.include_router(ai_router, prefix=api_prefix)


@app.get("/health", status_code=status.HTTP_200_OK, tags=["Health"])
async def health_check():
    return {
        "status": "healthy",
        "app": settings.PROJECT_NAME,
        "version": "1.0.0"
    }
