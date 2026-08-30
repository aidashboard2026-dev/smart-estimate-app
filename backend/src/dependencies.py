from typing import Annotated
from fastapi import Depends, HTTPException, Header, status
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
from sqlalchemy.ext.asyncio import AsyncSession
from src.config import settings
from src.core.database import get_db_session
from src.core.security import CurrentUser, verify_firebase_token

security = HTTPBearer(auto_error=False)


async def get_current_user(
    auth_credentials: Annotated[HTTPAuthorizationCredentials | None, Depends(security)] = None,
    x_dev_user_id: Annotated[str | None, Header()] = None
) -> CurrentUser:
    """Extract and verify Firebase token from Bearer header or fallback to dev user."""
    if auth_credentials and auth_credentials.credentials:
        try:
            return verify_firebase_token(auth_credentials.credentials)
        except ValueError as e:
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail=str(e),
                headers={"WWW-Authenticate": "Bearer"},
            )
    
    if settings.is_development:
        dev_uid = x_dev_user_id or "dev-user-001"
        return CurrentUser(
            uid=dev_uid,
            email="dev@business.local",
            display_name="Dev Business Owner",
            role="admin"
        )

    raise HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail="Missing authentication credentials.",
        headers={"WWW-Authenticate": "Bearer"},
    )


DBSessionDep = Annotated[AsyncSession, Depends(get_db_session)]
CurrentUserDep = Annotated[CurrentUser, Depends(get_current_user)]
