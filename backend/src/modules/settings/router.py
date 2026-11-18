from fastapi import APIRouter, HTTPException, status

from src.dependencies import (
    CurrentUserDep,
    DBSessionDep,
    BusinessContextDep,
)
from src.modules.business.service import BusinessService
from src.modules.users.service import UserService
from src.modules.business.schemas import BusinessProfileUpdate
from src.modules.users.schemas import UserUpdate

router = APIRouter(prefix="/settings", tags=["Settings"])


@router.get("/business-profile")
async def get_business_profile(
    context: BusinessContextDep,
    session: DBSessionDep,
):
    if context.role != "owner" or context.actor_user_id != context.owner_user_id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Only business owners can access business settings.",
        )

    service = BusinessService(session)
    return await service.get_by_user(context.owner_user_id)


@router.put("/business-profile")
async def update_business_profile(
    data: dict,
    context: BusinessContextDep,
    session: DBSessionDep,
):
    if context.role != "owner" or context.actor_user_id != context.owner_user_id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Only business owners can update business settings.",
        )

    update_data = BusinessProfileUpdate(**data)

    service = BusinessService(session)

    return await service.update_profile(
        context.owner_user_id,
        update_data,
    )


@router.get("/user-profile")
async def get_user_profile(
    current_user: CurrentUserDep,
    session: DBSessionDep,
):
    user_service = UserService(session)
    user = await user_service.get_or_create_user(current_user)

    return {
        "id": user.id,
        "email": user.email,
        "display_name": user.display_name,
        "avatar_url": user.avatar_url,
        "is_active": user.is_active,
    }


@router.put("/user-profile")
async def update_user_profile(
    data: dict,
    current_user: CurrentUserDep,
    session: DBSessionDep,
):
    user_service = UserService(session)
    user = await user_service.get_or_create_user(current_user)

    update_data = UserUpdate(**data)

    return await user_service.update_profile(
        user.id,
        update_data,
    )
