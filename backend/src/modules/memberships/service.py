from fastapi import HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession
from datetime import datetime, timedelta, timezone
from src.modules.memberships.models import BusinessMembership
from src.modules.memberships.repository import MembershipRepository
from src.modules.users.models import User
from src.modules.audit.models import AuditLog
from copy import deepcopy

from src.modules.memberships.permissions import (
    STAFF_DEFAULT_PERMISSIONS,
    get_default_staff_permissions,
    get_owner_permissions,
)
from src.modules.memberships.permissions import (
    get_default_staff_permissions,
    get_owner_permissions,
)



class MembershipService:
    def __init__(self, session: AsyncSession):
        self.session = session
        self.repository = MembershipRepository(session)

    def record_audit(
        self,
        user_id: str,
        action: str,
        entity_id: str,
        changes: dict,
    ):
        audit_log = AuditLog(
            user_id=user_id,
            action=action,
            entity_type="business_membership",
            entity_id=entity_id,
            changes=changes,
        )

        self.session.add(audit_log)


    @staticmethod
    def normalize_email(email: str) -> str:
        return email.strip().lower()

    async def get_business_context(
        self,
        actor_user: User,
    ) -> dict:
        active_membership = await self.repository.get_active_membership_for_member(
            actor_user.id
        )

        if active_membership:
            return {
                "actor_user_id": actor_user.id,
                "owner_user_id": active_membership.owner_user_id,
                "role": "staff",
                "membership_id": active_membership.id,
                "permissions": (
                    active_membership.permissions or get_default_staff_permissions()
                ),
            }

        return {
            "actor_user_id": actor_user.id,
            "owner_user_id": actor_user.id,
            "role": "owner",
            "membership_id": None,
            "permissions": get_owner_permissions(),
        }

    async def ensure_owner(self, owner_user_id: str):
        active_membership = await self.repository.get_active_membership_for_member(
            owner_user_id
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

        now = datetime.now(timezone.utc)

        if existing:
            if existing.expires_at and existing.expires_at > now:
                return existing

            # Expired invitation: release the pending-only unique index.
            existing.status = "expired"
            await self.repository.update(existing)

        membership = BusinessMembership(
            owner_user_id=owner_user.id,
            invited_email=email,
            role="staff",
            status="pending",
            expires_at=now + timedelta(days=3),
            permissions=get_default_staff_permissions(),
        )

        membership = await self.repository.create(membership)

        self.record_audit(
            user_id=owner_user.id,
            action="STAFF_INVITED",
            entity_id=membership.id,
            changes={
                "role": "staff",
                "status": "pending",
            },
        )

        return membership

    async def accept_invitation(
        self,
        member_user: User,
        invitation_id: str,
    ) -> BusinessMembership:
        email = self.normalize_email(member_user.email or "")

        if not email:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Your account email is required.",
            )

        invitation = await self.repository.get_pending_invitation_by_id_for_update(
            invitation_id
        )

        if not invitation:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Pending invitation not found.",
            )

        if self.normalize_email(invitation.invited_email) != email:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="This invitation belongs to a different email account.",
            )

        if invitation.owner_user_id == member_user.id:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="You cannot join your own business as staff.",
            )

        now = datetime.now(timezone.utc)

        if not invitation.expires_at or invitation.expires_at <= now:
            raise HTTPException(
                status_code=status.HTTP_410_GONE,
                detail="This invitation has expired.",
            )

        existing_active = await self.repository.get_active_membership_for_member(
            member_user.id
        )

        if existing_active:
            raise HTTPException(
                status_code=status.HTTP_409_CONFLICT,
                detail="You already belong to an active business.",
            )

        invitation.member_user_id = member_user.id
        invitation.status = "active"

        invitation.permissions = get_default_staff_permissions()

        invitation = await self.repository.update(invitation)

        self.record_audit(
            user_id=member_user.id,
            action="STAFF_ACCEPTED",
            entity_id=invitation.id,
            changes={
                "status": "active",
                "role": "staff",
            },
        )

        return invitation


    async def update_staff_permissions(
        self,
        actor_user_id: str,
        owner_user_id: str,
        membership_id: str,
        permissions: dict,
    ) -> BusinessMembership:

        if actor_user_id != owner_user_id:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="Only the business owner can manage staff permissions.",
            )

        await self.ensure_owner(actor_user_id)

        if not isinstance(permissions, dict):
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Invalid permissions format.",
            )

        membership = await self.repository.get_by_id_for_owner(
            membership_id=membership_id,
            owner_user_id=owner_user_id,
        )

        if not membership or membership.status != "active":
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Active staff membership not found.",
            )

        # Start with all permissions disabled
        validated_permissions = get_default_staff_permissions()

        # Validate module names, action names and boolean values
        for module, actions in permissions.items():

            if module not in STAFF_DEFAULT_PERMISSIONS:
                raise HTTPException(
                    status_code=status.HTTP_400_BAD_REQUEST,
                    detail=f"Unknown permission module: {module}",
                )

            if not isinstance(actions, dict):
                raise HTTPException(
                    status_code=status.HTTP_400_BAD_REQUEST,
                    detail=f"Invalid permissions for module: {module}",
                )

            for action, enabled in actions.items():

                if action not in STAFF_DEFAULT_PERMISSIONS[module]:
                    raise HTTPException(
                        status_code=status.HTTP_400_BAD_REQUEST,
                        detail=f"Unknown permission: {module}.{action}",
                    )

                if type(enabled) is not bool:
                    raise HTTPException(
                        status_code=status.HTTP_400_BAD_REQUEST,
                        detail=f"Permission value must be boolean: {module}.{action}",
                    )

                validated_permissions[module][action] = enabled

        membership.permissions = validated_permissions

        membership = await self.repository.update(membership)

        self.record_audit(
            user_id=actor_user_id,
            action="STAFF_PERMISSIONS_UPDATED",
            entity_id=membership.id,
            changes={
                "permissions": validated_permissions,
            },
        )

        return membership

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

        membership = await self.repository.update(membership)
        
        self.record_audit(
            user_id=owner_user_id,
            action="STAFF_REVOKED",
            entity_id=membership.id,
            changes={
                "status": "revoked",
            },
        )
        
        return membership
