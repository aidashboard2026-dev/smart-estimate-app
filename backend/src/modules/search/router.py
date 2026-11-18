
from fastapi import APIRouter, Query

from src.dependencies import BusinessContextDep, DBSessionDep
from src.modules.search.service import SearchService

router = APIRouter(prefix="/search", tags=["Global Search"])


@router.get("")
async def global_search(
    context: BusinessContextDep,
    session: DBSessionDep,
    q: str = Query(
        "",
        description="Search across permitted documents, clients and items",
    ),
):
    service = SearchService(session)

    return await service.global_search(
        owner_user_id=context.owner_user_id,
        query=q,
        permissions=context.permissions,
    )
