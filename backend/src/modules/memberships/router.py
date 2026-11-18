from typing import Any
from uuid import UUID
from pydantic import BaseModel, EmailStr
from fastapi import APIRouter, status, HTTPException
from src.dependencies import (
    CurrentUserDep,
    DBSessionDep,
    BusinessContextDep,
)
from src.modules.users.service import UserService
from src.modules.memberships.service import MembershipService

router = APIRouter(
    prefix="/members",
    tags=["Business Memberships"],
)


class InviteMemberRequest(BaseModel):
    email: EmailStr


class AcceptInvitationRequest(BaseModel):
    invitation_id: UUID


class UpdateStaffPermissionsRequest(BaseModel):
    permissions: dict[str, dict[str, bool]]


async def get_authenticated_user(
    current_user: CurrentUserDep,
    session: DBSessionDep,
):
    user_service = UserService(session)
    return await user_service.get_or_create_user(current_user)


@router.get("/me")
async def get_my_business_context(
    context: BusinessContextDep,
):
    return {
        "actor_user_id": context.actor_user_id,
        "owner_user_id": context.owner_user_id,
        "role": context.role,
        "membership_id": context.membership_id,
    }


@router.get("/")
async def list_members(
    context: BusinessContextDep,
    session: DBSessionDep,
):
    if context.role != "owner":
        raise HTTPException(
            status_code=403,
            detail="Only the business owner can view staff members.",
        )

    membership_service = MembershipService(session)

    return await membership_service.list_members(context.owner_user_id)


@router.post("/invite", status_code=status.HTTP_201_CREATED)
async def invite_member(
    payload: InviteMemberRequest,
    current_user: CurrentUserDep,
    context: BusinessContextDep,
    session: DBSessionDep,
):
    if context.role != "owner" or context.actor_user_id != context.owner_user_id:
        raise HTTPException(
            status_code=403,
            detail="Only the business owner can invite staff.",
        )

    user = await get_authenticated_user(current_user, session)

    membership_service = MembershipService(session)

    membership = await membership_service.invite_member(
        owner_user=user,
        invited_email=str(payload.email),
    )

    return membership


@router.post("/accept")
async def accept_invitation(
    payload: AcceptInvitationRequest,
    current_user: CurrentUserDep,
    session: DBSessionDep,
):
    user = await get_authenticated_user(current_user, session)

    membership_service = MembershipService(session)

    membership = await membership_service.accept_invitation(
        member_user=user,
        invitation_id=str(payload.invitation_id),
    )

    return membership


@router.put("/{membership_id}/permissions")
async def update_staff_permissions(
    membership_id: str,
    payload: UpdateStaffPermissionsRequest,
    context: BusinessContextDep,
    session: DBSessionDep,
):
    if context.role != "owner":
        raise HTTPException(
            status_code=403,
            detail="Only the business owner can manage staff permissions.",
        )

    membership_service = MembershipService(session)

    membership = await membership_service.update_staff_permissions(
        actor_user_id=context.actor_user_id,
        owner_user_id=context.owner_user_id,
        membership_id=membership_id,
        permissions=payload.permissions,
    )

    return {
        "message": "Staff permissions updated successfully.",
        "membership_id": membership.id,
        "permissions": membership.permissions,
    }


@router.delete("/{membership_id}")
async def revoke_member(
    membership_id: str,
    context: BusinessContextDep,
    session: DBSessionDep,
):
    if context.role != "owner" or context.actor_user_id != context.owner_user_id:
        raise HTTPException(
            status_code=403,
            detail="Only the business owner can revoke staff access.",
        )

    membership_service = MembershipService(session)

    membership = await membership_service.revoke_member(
        owner_user_id=context.owner_user_id,
        membership_id=membership_id,
    )

    return {
        "message": "Staff access revoked successfully.",
        "membership_id": membership.id,
        "status": membership.status,
    }
