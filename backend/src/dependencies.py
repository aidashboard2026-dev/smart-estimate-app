from typing import Annotated
from fastapi import Depends, HTTPException, status
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
from sqlalchemy.ext.asyncio import AsyncSession
from src.core.database import get_db_session
from src.core.security import CurrentUser, verify_firebase_token
from dataclasses import dataclass

from src.modules.users.service import UserService
from src.modules.memberships.service import MembershipService

security = HTTPBearer(auto_error=False)


async def get_current_user(
    auth_credentials: Annotated[
        HTTPAuthorizationCredentials | None, Depends(security)
    ] = None,
) -> CurrentUser:
    """Require a verified Firebase ID token. Missing credentials are rejected."""
    if auth_credentials and auth_credentials.credentials:
        try:
            return verify_firebase_token(auth_credentials.credentials)
        except ValueError as e:
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail=str(e),
                headers={"WWW-Authenticate": "Bearer"},
            )

    raise HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail="Missing authentication credentials.",
        headers={"WWW-Authenticate": "Bearer"},
    )


DBSessionDep = Annotated[AsyncSession, Depends(get_db_session)]
CurrentUserDep = Annotated[CurrentUser, Depends(get_current_user)]


@dataclass
class BusinessContext:
    actor_user_id: str
    owner_user_id: str
    role: str
    membership_id: str | None
    permissions: dict


async def get_business_context(
    current_user: CurrentUserDep,
    session: DBSessionDep,
) -> BusinessContext:
    user_service = UserService(session)

    actor = await user_service.get_or_create_user(current_user)

    membership_service = MembershipService(session)

    context = await membership_service.get_business_context(actor)

    return BusinessContext(
        actor_user_id=context["actor_user_id"],
        owner_user_id=context["owner_user_id"],
        role=context["role"],
        membership_id=context["membership_id"],
        permissions=context["permissions"],
    )


BusinessContextDep = Annotated[
    BusinessContext,
    Depends(get_business_context),
]


def require_permission(module: str, action: str):
    """
    Enforce business permissions.
    Owners have unrestricted access.
    Staff must have the specific permission enabled.
    Unknown roles are denied by default.
    """

    async def permission_checker(
        context: BusinessContextDep,
    ) -> BusinessContext:

        # Owner has full access
        if context.role == "owner":
            return context

        # Only Staff role is allowed to use permission checks
        if context.role != "staff":
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="Access denied.",
            )

        # Validate permissions structure
        if not isinstance(context.permissions, dict):
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="Invalid permissions.",
            )

        module_permissions = context.permissions.get(module)

        if not isinstance(module_permissions, dict):
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="Permission denied.",
            )

        # Strict Default Deny
        if module_permissions.get(action) is not True:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail=f"Permission denied: {module}.{action}",
            )

        return context

    return permission_checker
