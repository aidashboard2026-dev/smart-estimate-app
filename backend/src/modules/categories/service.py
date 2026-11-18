
from typing import List, Optional

from sqlalchemy.ext.asyncio import AsyncSession

from src.modules.categories.models import Category
from src.modules.categories.repository import CategoryRepository
from src.modules.categories.schemas import CategoryCreate, CategoryUpdate


class CategoryService:
    def __init__(self, session: AsyncSession):
        self.repo = CategoryRepository(session)

    async def list_categories(
        self,
        user_id: str,
    ) -> List[Category]:
        return await self.repo.list_categories(user_id)

    async def get_category(
        self,
        user_id: str,
        category_id: str,
    ) -> Optional[Category]:
        return await self.repo.get_by_id(
            category_id,
            user_id=user_id,
        )

    async def create_category(
        self,
        user_id: str,
        data: CategoryCreate,
    ) -> Category:
        category = Category(
            user_id=user_id,
            **data.model_dump(),
        )
        return await self.repo.create(category)

    async def update_category(
        self,
        user_id: str,
        category_id: str,
        data: CategoryUpdate,
    ) -> Optional[Category]:

        category = await self.get_category(
            user_id,
            category_id,
        )

        if not category:
            return None

        payload = data.model_dump(exclude_unset=True)

        for key, value in payload.items():
            if value is not None:
                setattr(category, key, value)

        return await self.repo.update(category)

    async def delete_category(
        self,
        user_id: str,
        category_id: str,
    ) -> bool:
        return await self.repo.soft_delete(
            category_id,
            user_id=user_id,
        )
