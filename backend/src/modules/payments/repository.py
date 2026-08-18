from typing import List
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession
from src.common.base_repository import BaseRepository
from src.modules.payments.models import Payment


class PaymentRepository(BaseRepository[Payment]):
    def __init__(self, session: AsyncSession):
        super().__init__(Payment, session)

    async def list_by_document(self, document_id: str, user_id: str) -> List[Payment]:
        query = select(Payment).where(Payment.document_id == document_id, Payment.user_id == user_id, Payment.deleted_at.is_(None))
        result = await self.session.execute(query)
        return list(result.scalars().all())
