from typing import List, Optional
from sqlalchemy import select, or_
from sqlalchemy.ext.asyncio import AsyncSession
from src.common.base_repository import BaseRepository
from src.modules.clients.models import Client


class ClientRepository(BaseRepository[Client]):
    def __init__(self, session: AsyncSession):
        super().__init__(Client, session)

    async def search_clients(self, user_id: str, query_str: str, limit: int = 10) -> List[Client]:
        term = f"%{query_str}%"
        stmt = (
            select(Client)
            .where(
                Client.user_id == user_id,
                Client.deleted_at.is_(None),
                or_(
                    Client.name.ilike(term),
                    Client.email.ilike(term),
                    Client.phone.ilike(term),
                    Client.gst_number.ilike(term)
                )
            )
            .limit(limit)
        )
        result = await self.session.execute(stmt)
        return list(result.scalars().all())
