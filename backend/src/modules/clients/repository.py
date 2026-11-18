from typing import List, Optional
from sqlalchemy import select, or_, case
from sqlalchemy.ext.asyncio import AsyncSession
from src.common.base_repository import BaseRepository
from src.modules.clients.models import Client


class ClientRepository(BaseRepository[Client]):
    def __init__(self, session: AsyncSession):
        super().__init__(Client, session)

    async def search_clients(self, user_id: str, query_str: str, limit: int = 10) -> List[Client]:
        clean_query = query_str.strip()
        if not clean_query:
            return []

        prefix_term = f"{clean_query}%"
        contains_term = f"%{clean_query}%"

        relevance = case(
            (Client.name.ilike(prefix_term), 1),
            (Client.name.ilike(contains_term), 2),
            else_=3
        )

        stmt = (
            select(Client)
            .where(
                Client.user_id == user_id,
                Client.deleted_at.is_(None),
                or_(
                    Client.name.ilike(contains_term),
                    Client.email.ilike(contains_term),
                    Client.phone.ilike(contains_term),
                    Client.gst_number.ilike(contains_term)
                )
            )
            .order_by(relevance, Client.name.asc())
            .limit(limit)
        )
        result = await self.session.execute(stmt)
        return list(result.scalars().all())

