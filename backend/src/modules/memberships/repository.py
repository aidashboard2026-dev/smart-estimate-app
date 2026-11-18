
from typing import Optional

from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from src.modules.memberships.models import BusinessMembership


class MembershipRepository:
    def __init__(self, session: AsyncSession):
        self.session = session

    async def get_by_id(
        self,
        membership_id: str,
    ) -> Optional[BusinessMembership]:
        query = select(BusinessMembership).where(
            BusinessMembership.id == membership_id,
            BusinessMembership.deleted_at.is_(None),
        )
        result = await self.session.execute(query)
        return result.scalar_one_or_none()

    async def get_by_id_for_owner(
        self,
        membership_id: str,
        owner_user_id: str,
    ) -> Optional[BusinessMembership]:
        query = select(BusinessMembership).where(
            BusinessMembership.id == membership_id,
            BusinessMembership.owner_user_id == owner_user_id,
            BusinessMembership.role == "staff",
            BusinessMembership.deleted_at.is_(None),
        )
    
        result = await self.session.execute(query)
        return result.scalar_one_or_none()
    
    async def get_pending_invitation(
        self,
        owner_user_id: str,
        invited_email: str,
    ) -> Optional[BusinessMembership]:
        query = select(BusinessMembership).where(
            BusinessMembership.owner_user_id == owner_user_id,
            BusinessMembership.invited_email == invited_email,
            BusinessMembership.status == "pending",
            BusinessMembership.deleted_at.is_(None),
        )
        result = await self.session.execute(query)
        return result.scalar_one_or_none()

    async def get_active_membership_for_member(
        self,
        member_user_id: str,
    ) -> Optional[BusinessMembership]:
        query = select(BusinessMembership).where(
            BusinessMembership.member_user_id == member_user_id,
            BusinessMembership.status == "active",
            BusinessMembership.deleted_at.is_(None),
        )
        result = await self.session.execute(query)
        return result.scalar_one_or_none()

    async def list_for_owner(
        self,
        owner_user_id: str,
    ) -> list[BusinessMembership]:
        query = select(BusinessMembership).where(
            BusinessMembership.owner_user_id == owner_user_id,
            BusinessMembership.deleted_at.is_(None),
        ).order_by(BusinessMembership.created_at.desc())

        result = await self.session.execute(query)
        return list(result.scalars().all())

    async def create(
        self,
        membership: BusinessMembership,
    ) -> BusinessMembership:
        self.session.add(membership)
        await self.session.flush()
        await self.session.refresh(membership)
        return membership

    async def update(
        self,
        membership: BusinessMembership,
    ) -> BusinessMembership:
        await self.session.flush()
        await self.session.refresh(membership)
        return membership
    
    
    async def get_pending_invitation_by_email(
        self,
        invited_email: str,
    ) -> Optional[BusinessMembership]:
        query = select(BusinessMembership).where(
            BusinessMembership.invited_email == invited_email,
            BusinessMembership.status == "pending",
            BusinessMembership.deleted_at.is_(None),
        )
    
        result = await self.session.execute(query)
        return result.scalar_one_or_none()

    async def get_pending_invitation_by_id_for_update(
        self,
        invitation_id: str,
    ) -> Optional[BusinessMembership]:
        query = (
            select(BusinessMembership)
            .where(
                BusinessMembership.id == invitation_id,
                BusinessMembership.status == "pending",
                BusinessMembership.deleted_at.is_(None),
            )
            .with_for_update()
        )

        result = await self.session.execute(query)
        return result.scalar_one_or_none()


