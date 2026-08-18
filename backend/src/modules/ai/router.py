from fastapi import APIRouter, HTTPException
from src.dependencies import CurrentUserDep, DBSessionDep
from src.modules.ai.schemas import AIChatRequest, AIChatResponse, AIDocumentReviewRequest, AIDocumentReviewResponse
from src.modules.ai.service import AIService
from src.modules.users.service import UserService

router = APIRouter(prefix="/ai", tags=["AI Assistant"])


@router.post("/chat", response_model=AIChatResponse)
async def ai_chat(
    body: AIChatRequest,
    current_user: CurrentUserDep,
    session: DBSessionDep,
):
    user_service = UserService(session)
    user = await user_service.get_or_create_user(current_user)
    service = AIService(session)
    return await service.chat(user.id, body.messages, document_id=body.document_id)


@router.post("/review", response_model=AIDocumentReviewResponse)
async def ai_review(
    body: AIDocumentReviewRequest,
    current_user: CurrentUserDep,
    session: DBSessionDep,
):
    user_service = UserService(session)
    user = await user_service.get_or_create_user(current_user)
    service = AIService(session)
    try:
        return await service.review_document(user.id, body.document_id)
    except ValueError as e:
        raise HTTPException(status_code=404, detail=str(e))
