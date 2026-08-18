from typing import Any, Dict, List
from sqlalchemy.ext.asyncio import AsyncSession
from src.modules.documents.service import DocumentService
from src.modules.items.service import ItemService
from src.modules.clients.service import ClientService


class SearchService:
    def __init__(self, session: AsyncSession):
        self.doc_service = DocumentService(session)
        self.item_service = ItemService(session)
        self.client_service = ClientService(session)

    async def global_search(self, user_id: str, query: str) -> Dict[str, List[Any]]:
        if not query or len(query.strip()) < 1:
            return {"documents": [], "clients": [], "items": []}

        q = query.strip()
        docs = await self.doc_service.list_documents(user_id, search=q, limit=10)
        clients = await self.client_service.list_clients(user_id, search=q, limit=10)
        items = await self.item_service.list_items(user_id, search=q, limit=10)

        return {
            "documents": [
                {
                    "id": d.id,
                    "title": d.title,
                    "document_number": d.document_number,
                    "document_type": d.document_type,
                    "status": d.status,
                    "total_amount": float(d.total_amount),
                    "client_name": d.client.name if d.client else None
                }
                for d in docs
            ],
            "clients": [
                {
                    "id": c.id,
                    "name": c.name,
                    "phone": c.phone,
                    "email": c.email,
                    "gst_number": c.gst_number
                }
                for c in clients
            ],
            "items": [
                {
                    "id": i.id,
                    "name": i.name,
                    "sku": i.sku,
                    "rate": float(i.rate),
                    "unit": i.unit
                }
                for i in items
            ]
        }
