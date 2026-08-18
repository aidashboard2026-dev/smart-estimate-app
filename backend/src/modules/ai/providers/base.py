from abc import ABC, abstractmethod
from typing import List
from src.modules.ai.schemas import AIChatMessage, AIChatResponse


class BaseAIProvider(ABC):
    @abstractmethod
    async def chat(self, messages: List[AIChatMessage], context_info: str = "") -> AIChatResponse:
        pass

    @abstractmethod
    async def review_document(self, document_data: dict) -> dict:
        pass
