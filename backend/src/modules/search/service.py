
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

    async def global_search(
        self,
        owner_user_id: str,
        query: str,
        permissions: dict,
    ) -> Dict[str, List[Any]]:

        results = {
            "documents": [],
            "clients": [],
            "items": [],
        }

        if not query or len(query.strip()) < 1:
            return results

        if not isinstance(permissions, dict):
            return results

        q = query.strip()

        # Documents search permission
        document_permissions = permissions.get("documents", {})
        if (
            isinstance(document_permissions, dict)
            and document_permissions.get("view") is True
        ):
            docs = await self.doc_service.list_documents(
                owner_user_id,
                search=q,
                limit=10,
            )

            results["documents"] = [
                {
                    "id": d.id,
                    "title": d.title,
                    "document_number": d.document_number,
                    "document_type": d.document_type,
                    "status": d.status,
                    "total_amount": float(d.total_amount),
                    "client_name": d.client.name if d.client else None,
                }
                for d in docs
            ]

        # Clients search permission
        client_permissions = permissions.get("clients", {})
        if (
            isinstance(client_permissions, dict)
            and client_permissions.get("view") is True
        ):
            clients = await self.client_service.list_clients(
                owner_user_id,
                search=q,
                limit=10,
            )

            results["clients"] = [
                {
                    "id": c.id,
                    "name": c.name,
                    "phone": c.phone,
                    "email": c.email,
                    "gst_number": c.gst_number,
                }
                for c in clients
            ]

        # Items search permission
        item_permissions = permissions.get("items", {})
        if (
            isinstance(item_permissions, dict)
            and item_permissions.get("view") is True
        ):
            items = await self.item_service.list_items(
                owner_user_id,
                search=q,
                limit=10,
            )

            results["items"] = [
                {
                    "id": i.id,
                    "name": i.name,
                    "sku": i.sku,
                    "rate": float(i.rate),
                    "unit": i.unit,
                }
                for i in items
            ]

        return results
