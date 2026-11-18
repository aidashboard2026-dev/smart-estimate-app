
from fastapi import APIRouter, HTTPException, Query
from sqlalchemy import select, func

from src.dependencies import BusinessContextDep, DBSessionDep
from src.modules.audit.models import AuditLog
from src.modules.memberships.models import BusinessMembership


router = APIRouter(
    prefix="/audit-logs",
    tags=["Audit Logs"],
)


@router.get("/")
async def list_audit_logs(
    context: BusinessContextDep,
    session: DBSessionDep,
    limit: int = Query(default=50, ge=1, le=100),
    offset: int = Query(default=0, ge=0),
    action: str | None = Query(default=None),
):
    # Owner-only access
    if (
        context.role != "owner"
        or context.actor_user_id != context.owner_user_id
    ):
        raise HTTPException(
            status_code=403,
            detail="Only the business owner can view audit logs.",
        )

    # Scope audit records to this owner's memberships
    base_query = (
        select(AuditLog)
        .join(
            BusinessMembership,
            AuditLog.entity_id == BusinessMembership.id,
        )
        .where(
            BusinessMembership.owner_user_id == context.owner_user_id,
            AuditLog.entity_type == "business_membership",
        )
    )

    if action:
        base_query = base_query.where(AuditLog.action == action)

    count_query = (
        select(func.count())
        .select_from(AuditLog)
        .join(
            BusinessMembership,
            AuditLog.entity_id == BusinessMembership.id,
        )
        .where(
            BusinessMembership.owner_user_id == context.owner_user_id,
            AuditLog.entity_type == "business_membership",
        )
    )

    if action:
        count_query = count_query.where(AuditLog.action == action)

    total_result = await session.execute(count_query)
    total = total_result.scalar_one()

    logs_query = (
        base_query
        .order_by(AuditLog.created_at.desc())
        .offset(offset)
        .limit(limit)
    )

    result = await session.execute(logs_query)
    logs = result.scalars().all()

    return {
        "total": total,
        "limit": limit,
        "offset": offset,
        "items": [
            {
                "id": log.id,
                "user_id": log.user_id,
                "action": log.action,
                "entity_type": log.entity_type,
                "entity_id": log.entity_id,
                "changes": log.changes,
                "ip_address": log.ip_address,
                "created_at": log.created_at,
            }
            for log in logs
        ],
    }
