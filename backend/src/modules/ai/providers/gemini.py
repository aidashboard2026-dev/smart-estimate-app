import json
import logging
from typing import List
from src.config import settings
from src.modules.ai.providers.base import BaseAIProvider
from src.modules.ai.schemas import AIChatMessage, AIChatResponse, AIToolCall

logger = logging.getLogger(__name__)


class GeminiAIProvider(BaseAIProvider):
    def __init__(self):
        self.api_key = settings.GEMINI_API_KEY

    async def chat(self, messages: List[AIChatMessage], context_info: str = "") -> AIChatResponse:
        last_user_msg = messages[-1].content if messages else "Hello"
        
        # Check if Google Gemini API key is configured or fallback to mock rule engine
        if self.api_key:
            try:
                import google.generativeai as genai
                genai.configure(api_key=self.api_key)
                model = genai.GenerativeModel("gemini-1.5-flash")
                prompt = f"System Context: {context_info}\nUser Prompt: {last_user_msg}"
                res = model.generate_content(prompt)
                return AIChatResponse(reply=res.text or "I have processed your request.", requires_confirmation=False)
            except Exception as e:
                logger.error(f"Gemini API error: {e}")

        # Intelligent local fallback rule-engine when API key is missing or offline
        lower_prompt = last_user_msg.lower()
        if "create" in lower_prompt or "invoice" in lower_prompt:
            return AIChatResponse(
                reply=f"I have parsed your prompt and prepared a draft document action for you.",
                suggested_tool=AIToolCall(
                    name="create_document",
                    arguments={"document_type": "Invoice", "client_name": "ABC Company"}
                ),
                requires_confirmation=True
            )
        
        return AIChatResponse(
            reply=f"I am your DocuPrime AI Assistant. How can I help automate your invoices, clients, or items today?",
            requires_confirmation=False
        )

    async def review_document(self, document_data: dict) -> dict:
        issues = []
        suggestions = []
        score = 100

        if not document_data.get("client"):
            issues.append("Missing client details (Billed To name & address).")
            score -= 25

        if document_data.get("total_amount", 0) <= 0:
            issues.append("Total document amount is zero or negative.")
            score -= 35

        tables = document_data.get("tables", [])
        if not tables or not any(t.get("rows") for t in tables):
            issues.append("Document table has no item rows.")
            score -= 30

        if score == 100:
            suggestions.append("Document looks completely ready for PDF generation!")
        else:
            suggestions.append("Please fix the highlighted fields above before client dispatch.")

        return {
            "is_ready": len(issues) == 0,
            "score": max(0, score),
            "issues": issues,
            "suggestions": suggestions
        }
