from typing import Optional
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession
from src.common.base_repository import BaseRepository
from src.modules.business.models import BusinessProfile


class BusinessRepository(BaseRepository[BusinessProfile]):
    def __init__(self, session: AsyncSession):
        super().__init__(BusinessProfile, session)

    async def get_by_user_id(self, user_id: str) -> Optional[BusinessProfile]:
        query = select(BusinessProfile).where(BusinessProfile.user_id == user_id, BusinessProfile.deleted_at.is_(None))
        result = await self.session.execute(query)
        return result.scalar_one_or_none()
