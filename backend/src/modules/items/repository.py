from typing import List, Optional

from sqlalchemy import select, or_
from sqlalchemy.ext.asyncio import AsyncSession

from src.common.base_repository import BaseRepository
from src.modules.items.models import Item


class ItemRepository(BaseRepository[Item]):
    def __init__(self, session: AsyncSession):
        super().__init__(Item, session)

    async def search_items(
        self,
        user_id: str,
        query_str: str,
        category_id: Optional[str] = None,
        skip: int = 0,
        limit: int = 50,
    ) -> List[Item]:

        term = f"%{query_str}%"

        stmt = select(Item).where(
            Item.user_id == user_id,
            Item.deleted_at.is_(None),
            or_(
                Item.name.ilike(term),
                Item.sku.ilike(term),
                Item.description.ilike(term),
            ),
        )

        if category_id:
            stmt = stmt.where(Item.category_id == category_id)

        stmt = stmt.order_by(Item.name.asc(), Item.id.asc()).offset(skip).limit(limit)

        result = await self.session.execute(stmt)

        return list(result.scalars().all())
