
from typing import List
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from src.common.base_repository import BaseRepository
from src.modules.categories.models import Category


class CategoryRepository(BaseRepository[Category]):
    def __init__(self, session: AsyncSession):
        super().__init__(Category, session)

    async def list_categories(
        self,
        user_id: str,
    ) -> List[Category]:

        stmt = (
            select(Category)
            .where(
                Category.user_id == user_id,
                Category.deleted_at.is_(None),
            )
            .order_by(
                Category.sort_order.asc(),
                Category.name.asc(),
            )
        )

        result = await self.session.execute(stmt)

        return list(result.scalars().all())
