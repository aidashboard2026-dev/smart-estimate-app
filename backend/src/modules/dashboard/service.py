from typing import Any, Dict
from sqlalchemy.ext.asyncio import AsyncSession
from src.modules.documents.service import DocumentService
from src.modules.items.service import ItemService
from src.modules.clients.service import ClientService


class DashboardService:
    def __init__(self, session: AsyncSession):
        self.doc_service = DocumentService(session)
        self.item_service = ItemService(session)
        self.client_service = ClientService(session)

    async def get_dashboard_stats(self, user_id: str) -> Dict[str, Any]:
        docs = await self.doc_service.list_documents(user_id, limit=1000)
        items = await self.item_service.list_items(user_id, limit=1000)
        clients = await self.client_service.list_clients(user_id, limit=1000)

        total_sales = sum(d.total_amount for d in docs)
        total_paid = sum(d.paid_amount for d in docs)
        total_pending = sum(d.balance_amount for d in docs if d.payment_status in ["Unpaid", "Partially Paid"])
        overdue_count = sum(1 for d in docs if d.payment_status == "Overdue")

        # Top items & sales by month
        recent_docs = docs[:5]

        return {
            "total_documents": len(docs),
            "total_sales": float(total_sales),
            "paid_amount": float(total_paid),
            "pending_amount": float(total_pending),
            "overdue_count": overdue_count,
            "total_customers": len(clients),
            "total_items": len(items),
            "recent_documents": [
                {
                    "id": d.id,
                    "title": d.title,
                    "document_number": d.document_number,
                    "document_type": d.document_type,
                    "total_amount": float(d.total_amount),
                    "status": d.status,
                    "payment_status": d.payment_status,
                    "created_at": d.created_at.isoformat() if d.created_at else None
                }
                for d in recent_docs
            ]
        }
