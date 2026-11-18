import httpx
from pathlib import Path
from fastapi import HTTPException
from src.config import settings
from datetime import datetime
from typing import Optional

from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from src.modules.whatsapp.encryption import whatsapp_token_encryption
from src.modules.whatsapp.models import WhatsAppConnection


class WhatsAppConnectionService:
    """Database operations for tenant WhatsApp connections."""

    @staticmethod
    async def create_connection(
        db: AsyncSession,
        *,
        user_id: str,
        waba_id: str,
        phone_number_id: str,
        access_token: str,
        display_phone_number: Optional[str] = None,
        business_name: Optional[str] = None,
        token_expires_at: Optional[datetime] = None,
    ) -> WhatsAppConnection:
        encrypted_token = whatsapp_token_encryption.encrypt(access_token)

        connection = WhatsAppConnection(
            user_id=user_id,
            waba_id=waba_id,
            phone_number_id=phone_number_id,
            display_phone_number=display_phone_number,
            business_name=business_name,
            access_token_encrypted=encrypted_token,
            token_expires_at=token_expires_at,
            status="active",
            is_active=True,
        )

        db.add(connection)
        await db.flush()
        await db.refresh(connection)

        return connection

    @staticmethod
    async def get_by_id(
        db: AsyncSession,
        *,
        user_id: str,
        connection_id: str,
    ) -> Optional[WhatsAppConnection]:
        result = await db.execute(
            select(WhatsAppConnection).where(
                WhatsAppConnection.id == connection_id,
                WhatsAppConnection.user_id == user_id,
                WhatsAppConnection.deleted_at.is_(None),
            )
        )

        return result.scalar_one_or_none()

    @staticmethod
    async def get_by_phone_number_id(
        db: AsyncSession,
        *,
        phone_number_id: str,
    ) -> Optional[WhatsAppConnection]:
        result = await db.execute(
            select(WhatsAppConnection).where(
                WhatsAppConnection.phone_number_id == phone_number_id,
                WhatsAppConnection.deleted_at.is_(None),
                WhatsAppConnection.is_active.is_(True),
            )
        )

        return result.scalar_one_or_none()

    @staticmethod
    async def list_for_user(
        db: AsyncSession,
        *,
        user_id: str,
    ) -> list[WhatsAppConnection]:
        result = await db.execute(
            select(WhatsAppConnection)
            .where(
                WhatsAppConnection.user_id == user_id,
                WhatsAppConnection.deleted_at.is_(None),
            )
            .order_by(WhatsAppConnection.created_at.desc())
        )

        return list(result.scalars().all())
    @staticmethod
    async def update_access_token(
        db: AsyncSession,
        *,
        connection: WhatsAppConnection,
        access_token: str,
    ) -> WhatsAppConnection:
        """Encrypt and save a replacement WhatsApp access token."""
        token = access_token.strip()

        if not token:
            raise HTTPException(
                status_code=422,
                detail="Access token is required.",
            )

        connection.access_token_encrypted = (
            whatsapp_token_encryption.encrypt(token)
        )

        await db.flush()
        await db.refresh(connection)

        return connection
    
    @staticmethod
    def decrypt_access_token(
        connection: WhatsAppConnection,
    ) -> str:
        return whatsapp_token_encryption.decrypt(
            connection.access_token_encrypted
        )
        
    @staticmethod
    async def send_text_message(
        connection: WhatsAppConnection,
        *,
        recipient_phone: str,
        message: str,
    ) -> dict:
        """Send a WhatsApp text message using a tenant's connection."""

        if not connection.is_active or connection.status != "active":
            raise HTTPException(
                status_code=400,
                detail="WhatsApp connection is not active.",
            )

        if not recipient_phone.strip() or not message.strip():
            raise HTTPException(
                status_code=422,
                detail="Recipient phone and message are required.",
            )

        api_version = settings.WHATSAPP_API_VERSION.strip()
        if not api_version:
            raise HTTPException(
                status_code=500,
                detail="WhatsApp API version is not configured.",
            )

        access_token = WhatsAppConnectionService.decrypt_access_token(
            connection
        )

        url = (
            f"https://graph.facebook.com/"
            f"{api_version}/{connection.phone_number_id}/messages"
        )

        payload = {
            "messaging_product": "whatsapp",
            "recipient_type": "individual",
            "to": recipient_phone.strip(),
            "type": "text",
            "text": {
                "preview_url": False,
                "body": message.strip(),
            },
        }

        headers = {
            "Authorization": f"Bearer {access_token}",
            "Content-Type": "application/json",
        }

        try:
            async with httpx.AsyncClient(timeout=20.0) as client:
                response = await client.post(
                    url,
                    json=payload,
                    headers=headers,
                )
        except httpx.RequestError as exc:
            raise HTTPException(
                status_code=502,
                detail="Could not connect to WhatsApp Cloud API.",
            ) from exc

        if response.is_error:
            # Avoid exposing the access token in error details or logs.
            raise HTTPException(
                status_code=502,
                detail={
                    "message": "WhatsApp Cloud API rejected the request.",
                    "status_code": response.status_code,
                    "error": response.json()
                    if response.headers.get("content-type", "").startswith(
                        "application/json"
                    )
                    else "Unexpected response from Meta.",
                },
            )

        return response.json()
    
    @staticmethod
    async def send_image_message(
        connection: WhatsAppConnection,
        *,
        recipient_phone: str,
        image_bytes: bytes,
        image_filename: str,
        image_content_type: str,
        caption: str = "",
    ) -> dict:
        """Upload an image to Meta and send it with an optional caption."""

        if not connection.is_active or connection.status != "active":
            raise HTTPException(
                status_code=400,
                detail="WhatsApp connection is not active.",
            )

        if not recipient_phone.strip() or not image_bytes:
            raise HTTPException(
                status_code=422,
                detail="Recipient phone and image are required.",
            )

        allowed_types = {
            "image/jpeg",
            "image/png",
        }
        if image_content_type not in allowed_types:
            raise HTTPException(
                status_code=415,
                detail="Only JPEG and PNG images are supported.",
            )

        if len(image_bytes) > 5 * 1024 * 1024:
            raise HTTPException(
                status_code=413,
                detail="Image must be 5 MB or smaller.",
            )

        api_version = settings.WHATSAPP_API_VERSION.strip()
        if not api_version:
            raise HTTPException(
                status_code=500,
                detail="WhatsApp API version is not configured.",
            )

        access_token = WhatsAppConnectionService.decrypt_access_token(
            connection
        )
        base_url = f"https://graph.facebook.com/{api_version}"

        headers = {
            "Authorization": f"Bearer {access_token}",
        }

        try:
            async with httpx.AsyncClient(timeout=30.0) as client:
                upload_response = await client.post(
                    f"{base_url}/{connection.phone_number_id}/media",
                    headers=headers,
                    data={"messaging_product": "whatsapp"},
                    files={
                        "file": (
                            image_filename,
                            image_bytes,
                            image_content_type,
                        )
                    },
                )

                if upload_response.is_error:
                    raise HTTPException(
                        status_code=502,
                        detail="WhatsApp image upload failed.",
                    )

                media_id = upload_response.json().get("id")
                if not media_id:
                    raise HTTPException(
                        status_code=502,
                        detail="WhatsApp did not return an image media ID.",
                    )

                image_payload = {
                    "messaging_product": "whatsapp",
                    "recipient_type": "individual",
                    "to": recipient_phone.strip(),
                    "type": "image",
                    "image": {
                        "id": media_id,
                    },
                }

                if caption.strip():
                    image_payload["image"]["caption"] = caption.strip()

                send_response = await client.post(
                    f"{base_url}/{connection.phone_number_id}/messages",
                    json=image_payload,
                    headers={
                        **headers,
                        "Content-Type": "application/json",
                    },
                )

        except httpx.RequestError as exc:
            raise HTTPException(
                status_code=502,
                detail="Could not connect to WhatsApp Cloud API.",
            ) from exc

        if send_response.is_error:
            try:
                error_details = send_response.json()
            except ValueError:
                error_details = send_response.text[:2000]
        
            raise HTTPException(
                status_code=502,
                detail={
                    "message": "WhatsApp rejected the image message.",
                    "status_code": send_response.status_code,
                    "error": error_details,
                },
            )

        return send_response.json()