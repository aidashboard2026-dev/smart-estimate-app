from fastapi import APIRouter, Depends, status
from pydantic import BaseModel, EmailStr, Field
from sqlalchemy.ext.asyncio import AsyncSession

from src.dependencies import CurrentUserDep, DBSessionDep
from src.modules.users.service import UserService
from src.modules.users.membership_service import MembershipService


router = APIRouter(
    prefix="/members",
    tags=["Business Memberships"],
)


class InviteMemberRequest(BaseModel):
    email: EmailStr


async def get_authenticated_user(
    current_user: CurrentUserDep,
    session: DBSessionDep,
):
    user_service = UserService(session)
    return await user_service.get_or_create_user(current_user)


@router.get("/")
async def list_members(
    current_user: CurrentUserDep,
    session: DBSessionDep,
):
    user = await get_authenticated_user(current_user, session)

    membership_service = MembershipService(session)
    members = await membership_service.list_members(user.id)

    return members


@router.post("/invite", status_code=status.HTTP_201_CREATED)
async def invite_member(
    payload: InviteMemberRequest,
    current_user: CurrentUserDep,
    session: DBSessionDep,
):
    user = await get_authenticated_user(current_user, session)

    membership_service = MembershipService(session)
    membership = await membership_service.invite_member(
        owner_user=user,
        invited_email=str(payload.email),
    )

    return membership


@router.post("/accept")
async def accept_invitation(
    current_user: CurrentUserDep,
    session: DBSessionDep,
):
    user = await get_authenticated_user(current_user, session)

    membership_service = MembershipService(session)
    membership = await membership_service.accept_invitation(user)

    return membership


@router.delete("/{membership_id}")
async def revoke_member(
    membership_id: str,
    current_user: CurrentUserDep,
    session: DBSessionDep,
):
    user = await get_authenticated_user(current_user, session)

    membership_service = MembershipService(session)
    membership = await membership_service.revoke_member(
        owner_user_id=user.id,
        membership_id=membership_id,
    )

    return {
        "message": "Staff access revoked successfully.",
        "membership_id": membership.id,
        "status": membership.status,
    }