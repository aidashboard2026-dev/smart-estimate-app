from sqlalchemy.ext.asyncio import AsyncSession
from src.core.security import CurrentUser
from src.modules.users.models import User
from src.modules.users.repository import UserRepository
from src.modules.users.schemas import UserCreate, UserUpdate
from src.modules.business.models import BusinessProfile


class UserService:
    def __init__(self, session: AsyncSession):
        self.repo = UserRepository(session)
        self.session = session

    async def get_or_create_user(self, current_user: CurrentUser) -> User:
        user = await self.repo.get_by_firebase_uid(current_user.uid)
        if not user:
            user = User(
                firebase_uid=current_user.uid,
                email=current_user.email or f"{current_user.uid}@business.local",
                display_name=current_user.display_name or "Business User",
                avatar_url=current_user.photo_url,
            )
            user = await self.repo.create(user)
            
            # Create default business profile
            profile = BusinessProfile(
                user_id=user.id,
                business_name=current_user.display_name or "My Business",
                email=user.email,
            )
            self.session.add(profile)
            await self.session.flush()
        return user

    async def update_profile(self, user_id: str, data: UserUpdate) -> User:
        user = await self.repo.get_by_id(user_id)
        if not user:
            raise ValueError("User not found")
        if data.display_name is not None:
            user.display_name = data.display_name
        if data.avatar_url is not None:
            user.avatar_url = data.avatar_url
        return await self.repo.update(user)
