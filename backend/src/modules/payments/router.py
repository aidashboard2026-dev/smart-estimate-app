from typing import Annotated, List

from fastapi import APIRouter, Depends, HTTPException, status

from src.dependencies import (
    BusinessContext,
    DBSessionDep,
    require_permission,
)
from src.modules.payments.schemas import PaymentCreate, PaymentResponse
from src.modules.payments.service import PaymentService

router = APIRouter(prefix="/documents", tags=["Payments"])


@router.get(
    "/{document_id}/payments",
    response_model=List[PaymentResponse],
)
async def list_payments(
    document_id: str,
    context: Annotated[
        BusinessContext,
        Depends(require_permission("payments", "view")),
    ],
    session: DBSessionDep,
):
    service = PaymentService(session)

    return await service.list_payments(
        context.owner_user_id,
        document_id,
    )


@router.post(
    "/{document_id}/payments",
    response_model=PaymentResponse,
    status_code=status.HTTP_201_CREATED,
)
async def record_payment(
    document_id: str,
    data: PaymentCreate,
    context: Annotated[
        BusinessContext,
        Depends(require_permission("payments", "record")),
    ],
    session: DBSessionDep,
):
    service = PaymentService(session)

    try:
        return await service.record_payment(
            owner_user_id=context.owner_user_id,
            actor_user_id=context.actor_user_id,
            document_id=document_id,
            data=data,
        )
    except ValueError as exc:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=str(exc),
        )
