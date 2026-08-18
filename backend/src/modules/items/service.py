from typing import List, Optional
from sqlalchemy.ext.asyncio import AsyncSession
from src.modules.items.models import Item
from src.modules.items.repository import ItemRepository
from src.modules.items.schemas import ItemCreate, ItemUpdate


class ItemService:
    def __init__(self, session: AsyncSession):
        self.repo = ItemRepository(session)

    async def list_items(
        self,
        user_id: str,
        search: Optional[str] = None,
        category_id: Optional[str] = None,
        skip: int = 0,
        limit: int = 50
    ) -> List[Item]:
        if search:
            return await self.repo.search_items(user_id, search, category_id=category_id, limit=limit)
        return await self.repo.list_all(user_id=user_id, skip=skip, limit=limit)

    async def get_item(self, user_id: str, item_id: str) -> Optional[Item]:
        return await self.repo.get_by_id(item_id, user_id=user_id)

    async def create_item(self, user_id: str, data: ItemCreate) -> Item:
        item = Item(user_id=user_id, **data.model_dump())
        return await self.repo.create(item)

    async def update_item(self, user_id: str, item_id: str, data: ItemUpdate) -> Optional[Item]:
        item = await self.get_item(user_id, item_id)
        if not item:
            return None
        for key, val in data.model_dump(exclude_unset=True).items():
            if val is not None:
                setattr(item, key, val)
        return await self.repo.update(item)

    async def delete_item(self, user_id: str, item_id: str) -> bool:
        return await self.repo.soft_delete(item_id, user_id=user_id)

    async def bulk_delete_items(self, user_id: str, item_ids: List[str]) -> int:
        count = 0
        for item_id in item_ids:
            if await self.repo.soft_delete(item_id, user_id=user_id):
                count += 1
        return count
