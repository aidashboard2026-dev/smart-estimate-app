from fastapi import APIRouter
from src.dependencies import CurrentUserDep, DBSessionDep
from src.modules.business.schemas import BusinessProfileResponse, BusinessProfileUpdate
from src.modules.business.service import BusinessService
from src.modules.users.service import UserService

router = APIRouter(prefix="/business", tags=["Business Profile"])


@router.get("", response_model=BusinessProfileResponse)
async def get_business_profile(
    current_user: CurrentUserDep,
    session: DBSessionDep,
):
    user_service = UserService(session)
    user = await user_service.get_or_create_user(current_user)
    service = BusinessService(session)
    return await service.get_by_user(user.id)


@router.put("", response_model=BusinessProfileResponse)
async def update_business_profile(
    data: BusinessProfileUpdate,
    current_user: CurrentUserDep,
    session: DBSessionDep,
):
    user_service = UserService(session)
    user = await user_service.get_or_create_user(current_user)
    service = BusinessService(session)
    return await service.update_profile(user.id, data)
