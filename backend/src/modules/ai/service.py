from typing import List
from sqlalchemy.ext.asyncio import AsyncSession
from src.modules.ai.providers.gemini import GeminiAIProvider
from src.modules.ai.schemas import AIChatMessage, AIChatResponse, AIDocumentReviewResponse
from src.modules.documents.service import DocumentService


class AIService:
    def __init__(self, session: AsyncSession):
        self.provider = GeminiAIProvider()
        self.doc_service = DocumentService(session)

    async def chat(self, user_id: str, messages: List[AIChatMessage], document_id: str = None) -> AIChatResponse:
        context = f"User ID: {user_id}"
        if document_id:
            doc = await self.doc_service.get_document(user_id, document_id)
            if doc:
                context += f", Active Document: {doc.title} ({doc.document_number}), Total: {doc.total_amount}"

        return await self.provider.chat(messages, context_info=context)

    async def review_document(self, user_id: str, document_id: str) -> AIDocumentReviewResponse:
        doc = await self.doc_service.get_document(user_id, document_id)
        if not doc:
            raise ValueError("Document section not found")

        doc_dict = {
            "title": doc.title,
            "document_number": doc.document_number,
            "total_amount": float(doc.total_amount),
            "client": doc.client.name if doc.client else None,
            "tables": [{"rows": [r.cell_data for r in t.rows]} for t in doc.tables]
        }

        res = await self.provider.review_document(doc_dict)
        return AIDocumentReviewResponse(**res)
