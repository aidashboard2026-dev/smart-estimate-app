from fastapi import APIRouter, Query
from src.dependencies import CurrentUserDep, DBSessionDep
from src.modules.search.service import SearchService
from src.modules.users.service import UserService

router = APIRouter(prefix="/search", tags=["Global Search"])


@router.get("")
async def global_search(
    current_user: CurrentUserDep,
    session: DBSessionDep,
    q: str = Query("", description="Search term across documents, clients, items"),
):
    user_service = UserService(session)
    user = await user_service.get_or_create_user(current_user)
    service = SearchService(session)
    return await service.global_search(user.id, q)
