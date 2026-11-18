from sqlalchemy.ext.asyncio import AsyncSession

from src.modules.business.service import BusinessService
from src.modules.users.service import UserService


class SettingsService:
    def __init__(self, session: AsyncSession):
        self.session = session
        self.business_service = BusinessService(session)
        self.user_service = UserService(session)

    async def get_business_profile(self, user_id: str):
        return await self.business_service.get_by_user(user_id)

    async def get_user_profile(self, current_user):
        user = await self.user_service.get_or_create_user(current_user)

        return {
            "id": user.id,
            "email": user.email,
            "display_name": user.display_name,
            "avatar_url": user.avatar_url,
            "is_active": user.is_active,
        }
