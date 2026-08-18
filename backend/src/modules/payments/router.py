from typing import List
from fastapi import APIRouter, HTTPException, status
from src.dependencies import CurrentUserDep, DBSessionDep
from src.modules.payments.schemas import PaymentCreate, PaymentResponse
from src.modules.payments.service import PaymentService
from src.modules.users.service import UserService

router = APIRouter(prefix="/documents", tags=["Payments"])


@router.get("/{document_id}/payments", response_model=List[PaymentResponse])
async def list_payments(
    document_id: str,
    current_user: CurrentUserDep,
    session: DBSessionDep,
):
    user_service = UserService(session)
    user = await user_service.get_or_create_user(current_user)
    service = PaymentService(session)
    return await service.list_payments(user.id, document_id)


@router.post("/{document_id}/payments", response_model=PaymentResponse, status_code=status.HTTP_201_CREATED)
async def record_payment(
    document_id: str,
    data: PaymentCreate,
    current_user: CurrentUserDep,
    session: DBSessionDep,
):
    user_service = UserService(session)
    user = await user_service.get_or_create_user(current_user)
    service = PaymentService(session)
    try:
        return await service.record_payment(user.id, document_id, data)
    except ValueError as e:
        raise HTTPException(status_code=404, detail=str(e))
