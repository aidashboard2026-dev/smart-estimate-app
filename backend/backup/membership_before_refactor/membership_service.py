from fastapi import HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession

from src.modules.users.membership_models import BusinessMembership
from src.modules.users.membership_repository import MembershipRepository
from src.modules.users.models import User


class MembershipService:
    def __init__(self, session: AsyncSession):
        self.session = session
        self.repository = MembershipRepository(session)

    @staticmethod
    def normalize_email(email: str) -> str:
        return email.strip().lower()

    async def get_business_context(
        self,
        actor_user: User,
    ) -> dict:
        active_membership = (
            await self.repository.get_active_membership_for_member(
                actor_user.id
            )
        )

        if active_membership:
            return {
                "actor_user_id": actor_user.id,
                "owner_user_id": active_membership.owner_user_id,
                "role": "staff",
                "membership_id": active_membership.id,
            }

        return {
            "actor_user_id": actor_user.id,
            "owner_user_id": actor_user.id,
            "role": "owner",
            "membership_id": None,
        }
        
    async def ensure_owner(self, owner_user_id: str):
        active_membership = (
            await self.repository.get_active_membership_for_member(
                owner_user_id
            )
        )

        if active_membership:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="Staff accounts cannot manage business memberships.",
            )
            
    async def list_members(self, owner_user_id: str):
        await self.ensure_owner(owner_user_id)
        return await self.repository.list_for_owner(owner_user_id)

    async def invite_member(
        self,
        owner_user: User,
        invited_email: str,
    ) -> BusinessMembership:
        await self.ensure_owner(owner_user.id)
        email = self.normalize_email(invited_email)

        if not email:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Invitation email is required.",
            )

        if email == self.normalize_email(owner_user.email):
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="You cannot invite yourself.",
            )

        existing = await self.repository.get_pending_invitation(
            owner_user.id,
            email,
        )

        if existing:
            return existing

        membership = BusinessMembership(
            owner_user_id=owner_user.id,
            invited_email=email,
            role="staff",
            status="pending",
        )

        return await self.repository.create(membership)

    async def accept_invitation(
        self,
        member_user: User,
    ) -> BusinessMembership:
        email = self.normalize_email(member_user.email)

        if not email:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Your account email is required.",
            )

        existing_active = (
            await self.repository.get_active_membership_for_member(
                member_user.id
            )
        )

        if existing_active:
            raise HTTPException(
                status_code=status.HTTP_409_CONFLICT,
                detail="You already belong to an active business.",
            )

        invitation = (
            await self.repository.get_pending_invitation_by_email(email)
        )

        if not invitation:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="No pending invitation found for your email.",
            )

        if invitation.owner_user_id == member_user.id:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="You cannot join your own business as staff.",
            )

        invitation.member_user_id = member_user.id
        invitation.status = "active"

        return await self.repository.update(invitation)

    async def revoke_member(
        self,
        owner_user_id: str,
        membership_id: str,
    ) -> BusinessMembership:
        await self.ensure_owner(owner_user_id)
        membership = await self.repository.get_by_id(membership_id)

        if not membership or membership.owner_user_id != owner_user_id:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Membership not found.",
            )

        membership.status = "revoked"
        membership.member_user_id = None

        return await self.repository.update(membership)