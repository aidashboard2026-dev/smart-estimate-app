from typing import Any, Dict, List, Optional
from pydantic import BaseModel


class AIChatMessage(BaseModel):
    role: str # 'user' or 'assistant'
    content: str


class AIChatRequest(BaseModel):
    messages: List[AIChatMessage]
    document_id: Optional[str] = None


class AIToolCall(BaseModel):
    name: str
    arguments: Dict[str, Any]


class AIChatResponse(BaseModel):
    reply: str
    suggested_tool: Optional[AIToolCall] = None
    requires_confirmation: bool = True


class AIDocumentReviewRequest(BaseModel):
    document_id: str


class AIDocumentReviewResponse(BaseModel):
    is_ready: bool
    score: int # 0 to 100
    issues: List[str]
    suggestions: List[str]
