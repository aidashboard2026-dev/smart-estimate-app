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
        from pathlib import Path

        key_file = settings.FIREBASE_SERVICE_ACCOUNT_FILE

        if key_file and Path(key_file).is_file():
            cred = credentials.Certificate(key_file)
            firebase_admin.initialize_app(
                cred,
                options=(
                    {"projectId": settings.FIREBASE_PROJECT_ID}
                    if settings.FIREBASE_PROJECT_ID
                    else None
                ),
            )
            _firebase_initialized = True
            logger.info("Firebase Admin SDK initialized successfully.")
        else:
            logger.warning(
                "Firebase service-account JSON file not configured. "
                "Firebase authentication is unavailable."
            )
    except Exception:
        logger.exception("Firebase Admin SDK initialization failed.")


class CurrentUser(BaseModel):
    uid: str
    email: Optional[EmailStr] = None
    display_name: Optional[str] = None
    photo_url: Optional[str] = None
    role: str = "user"
    email_verified: bool = False


def verify_firebase_token(token: str) -> CurrentUser:
    """Verify a Firebase ID token from Google or email/password sign-in."""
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
            email_verified=decoded.get("email_verified", False),
        )
    except Exception as e:
        logger.error(f"Failed to verify token: {e}")
        raise ValueError(f"Invalid authentication token: {str(e)}")

    # except Exception:
    # logger.exception("Firebase token verification failed.")
    # raise ValueError("Invalid authentication token.")