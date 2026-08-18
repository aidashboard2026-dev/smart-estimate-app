from sqlalchemy.ext.asyncio import AsyncSession
from src.modules.business.models import BusinessProfile
from src.modules.business.repository import BusinessRepository
from src.modules.business.schemas import BusinessProfileUpdate


class BusinessService:
    def __init__(self, session: AsyncSession):
        self.repo = BusinessRepository(session)

    async def get_by_user(self, user_id: str) -> BusinessProfile:
        profile = await self.repo.get_by_user_id(user_id)
        if not profile:
            profile = BusinessProfile(user_id=user_id, business_name="My Business")
            profile = await self.repo.create(profile)
        return profile

    async def update_profile(self, user_id: str, data: BusinessProfileUpdate) -> BusinessProfile:
        profile = await self.get_by_user(user_id)
        for key, value in data.model_dump(exclude_unset=True).items():
            if hasattr(profile, key) and value is not None:
                setattr(profile, key, value)
        return await self.repo.update(profile)
