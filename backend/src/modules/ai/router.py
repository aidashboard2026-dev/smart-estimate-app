from typing import Annotated

from fastapi import APIRouter, Depends, HTTPException

from src.dependencies import (
    BusinessContext,
    DBSessionDep,
    require_permission,
)
from src.modules.ai.schemas import AIChatRequest, AIChatResponse, AIDocumentReviewRequest, AIDocumentReviewResponse
from src.modules.ai.service import AIService


router = APIRouter(prefix="/ai", tags=["AI Assistant"])


@router.post("/chat", response_model=AIChatResponse)
async def ai_chat(
    body: AIChatRequest,
    context: Annotated[
        BusinessContext,
        Depends(require_permission("ai", "use")),
    ],
    session: DBSessionDep,
):
    service = AIService(session)

    return await service.chat(
        context.owner_user_id,
        body.messages,
        document_id=body.document_id,
    )


@router.post("/review", response_model=AIDocumentReviewResponse)
async def ai_review(
    body: AIDocumentReviewRequest,
    context: Annotated[
        BusinessContext,
        Depends(require_permission("ai", "use")),
    ],
    session: DBSessionDep,
):
    service = AIService(session)

    try:
        return await service.review_document(
            context.owner_user_id,
            body.document_id,
        )
    except ValueError as e:
        raise HTTPException(
            status_code=404,
            detail=str(e),
        )