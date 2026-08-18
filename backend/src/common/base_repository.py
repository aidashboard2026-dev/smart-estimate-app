from typing import Any, Generic, List, Optional, Type, TypeVar
from datetime import datetime, timezone
from sqlalchemy import select, func, update
from sqlalchemy.ext.asyncio import AsyncSession
from src.common.base_model import BaseModelMixin

ModelType = TypeVar("ModelType", bound=BaseModelMixin)


class BaseRepository(Generic[ModelType]):
    def __init__(self, model: Type[ModelType], session: AsyncSession):
        self.model = model
        self.session = session

    async def get_by_id(self, id_val: str, user_id: Optional[str] = None) -> Optional[ModelType]:
        query = select(self.model).where(
            self.model.id == id_val,
            self.model.deleted_at.is_(None)
        )
        if user_id and hasattr(self.model, "user_id"):
            query = query.where(self.model.user_id == user_id)
        result = await self.session.execute(query)
        return result.scalar_one_or_none()

    async def list_all(
        self,
        user_id: Optional[str] = None,
        skip: int = 0,
        limit: int = 50,
        include_deleted: bool = False
    ) -> List[ModelType]:
        query = select(self.model)
        if not include_deleted:
            query = query.where(self.model.deleted_at.is_(None))
        if user_id and hasattr(self.model, "user_id"):
            query = query.where(self.model.user_id == user_id)

        query = query.offset(skip).limit(limit)
        result = await self.session.execute(query)
        return list(result.scalars().all())

    async def count(self, user_id: Optional[str] = None, include_deleted: bool = False) -> int:
        query = select(func.count()).select_from(self.model)
        if not include_deleted:
            query = query.where(self.model.deleted_at.is_(None))
        if user_id and hasattr(self.model, "user_id"):
            query = query.where(self.model.user_id == user_id)

        result = await self.session.execute(query)
        return result.scalar_one() or 0

    async def create(self, instance: ModelType) -> ModelType:
        self.session.add(instance)
        await self.session.flush()
        return instance

    async def update(self, instance: ModelType) -> ModelType:
        instance.updated_at = datetime.now(timezone.utc)
        self.session.add(instance)
        await self.session.flush()
        return instance

    async def soft_delete(self, id_val: str, user_id: Optional[str] = None) -> bool:
        instance = await self.get_by_id(id_val, user_id=user_id)
        if not instance:
            return False
        instance.deleted_at = datetime.now(timezone.utc)
        await self.session.flush()
        return True
