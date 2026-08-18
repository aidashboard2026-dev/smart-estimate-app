from fastapi import APIRouter
from src.dependencies import CurrentUserDep, DBSessionDep
from src.modules.users.schemas import UserResponse, UserUpdate
from src.modules.users.service import UserService

router = APIRouter(prefix="/users", tags=["Users"])


@router.get("/me", response_model=UserResponse)
async def get_current_user_profile(
    current_user: CurrentUserDep,
    session: DBSessionDep,
):
    service = UserService(session)
    user = await service.get_or_create_user(current_user)
    return user


@router.put("/me", response_model=UserResponse)
async def update_current_user_profile(
    data: UserUpdate,
    current_user: CurrentUserDep,
    session: DBSessionDep,
):
    service = UserService(session)
    user = await service.get_or_create_user(current_user)
    updated = await service.update_profile(user.id, data)
    return updated
