from fastapi import APIRouter
from src.dependencies import CurrentUserDep, DBSessionDep
from src.modules.dashboard.service import DashboardService
from src.modules.users.service import UserService

router = APIRouter(prefix="/dashboard", tags=["Dashboard"])


@router.get("/stats")
async def get_dashboard_stats(
    current_user: CurrentUserDep,
    session: DBSessionDep,
):
    user_service = UserService(session)
    user = await user_service.get_or_create_user(current_user)
    service = DashboardService(session)
    return await service.get_dashboard_stats(user.id)
