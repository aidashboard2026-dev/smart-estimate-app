import logging
from typing import Optional
from pydantic import BaseModel, EmailStr
from src.config import settings

logger = logging.getLogger(__name__)

_firebase_initialized = False


def initialize_firebase():
    global _firebase_initialized
    if _firebase_initialized:
        return

    try:
        import firebase_admin
        from firebase_admin import credentials

        if settings.FIREBASE_PROJECT_ID and settings.FIREBASE_PRIVATE_KEY:
            cred = credentials.Certificate({
                "type": "service_account",
                "project_id": settings.FIREBASE_PROJECT_ID,
                "client_email": settings.FIREBASE_CLIENT_EMAIL,
                "private_key": settings.FIREBASE_PRIVATE_KEY.replace("\\n", "\n"),
            })
            firebase_admin.initialize_app(cred)
            _firebase_initialized = True
            logger.info("Firebase Admin SDK initialized successfully.")
        else:
            logger.warning("Firebase credentials not configured. Auth will operate in dev mode.")
    except Exception as e:
        logger.warning(f"Firebase initialization skipped: {str(e)}")


class CurrentUser(BaseModel):
    uid: str
    email: Optional[EmailStr] = None
    display_name: Optional[str] = None
    photo_url: Optional[str] = None
    role: str = "user"


def verify_firebase_token(token: str) -> CurrentUser:
    """Verify Firebase ID token or return mock user in dev mode."""
    if settings.is_development and token == "dev-token":
        # Development fallback
        return CurrentUser(
            uid="dev-user-001",
            email="developer@example.com",
            display_name="Dev Business Owner",
            role="admin",
        )

    if not settings.FIREBASE_PROJECT_ID:
        raise ValueError("Firebase authentication is not configured.")

    try:
        from firebase_admin import auth
        decoded = auth.verify_id_token(token)
        return CurrentUser(
            uid=decoded.get("uid"),
            email=decoded.get("email"),
            display_name=decoded.get("name"),
            photo_url=decoded.get("picture"),
            role=decoded.get("role", "user"),
        )
    except Exception as e:
        logger.error(f"Failed to verify token: {e}")
        raise ValueError(f"Invalid authentication token: {str(e)}")
