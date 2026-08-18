from typing import Optional
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession
from src.common.base_repository import BaseRepository
from src.modules.users.models import User


class UserRepository(BaseRepository[User]):
    def __init__(self, session: AsyncSession):
        super().__init__(User, session)

    async def get_by_firebase_uid(self, firebase_uid: str) -> Optional[User]:
        query = select(User).where(User.firebase_uid == firebase_uid, User.deleted_at.is_(None))
        result = await self.session.execute(query)
        return result.scalar_one_or_none()

    async def get_by_email(self, email: str) -> Optional[User]:
        query = select(User).where(User.email == email, User.deleted_at.is_(None))
        result = await self.session.execute(query)
        return result.scalar_one_or_none()
