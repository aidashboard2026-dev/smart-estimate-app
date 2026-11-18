from typing import Annotated

from fastapi import APIRouter, Depends

from src.dependencies import (
    BusinessContext,
    require_permission,
    DBSessionDep,
)
from src.modules.dashboard.service import DashboardService


router = APIRouter(prefix="/dashboard", tags=["Dashboard"])


@router.get("/stats")
async def get_dashboard_stats(
    context: Annotated[
        BusinessContext,
        Depends(require_permission("dashboard", "view")),
    ],
    session: DBSessionDep,
):
    service = DashboardService(session)
    return await service.get_dashboard_stats(context.owner_user_id)