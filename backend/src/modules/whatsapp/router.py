import hashlib
import hmac
from typing import Any, Annotated

from src.dependencies import (
    BusinessContext,
    BusinessContextDep,
    DBSessionDep,
    require_permission,
)

from fastapi import (
    APIRouter,
    HTTPException,
    Query,
    Request,
    UploadFile,
    File,
    Depends,
    Form,
)
from fastapi.responses import PlainTextResponse
from pydantic import BaseModel, Field

from datetime import datetime, timezone
from sqlalchemy import select

from src.modules.whatsapp.models import WhatsAppMessage
from src.config import settings

from src.modules.whatsapp.service import WhatsAppConnectionService

router = APIRouter(
    prefix="/whatsapp",
    tags=["WhatsApp"],
)




class WhatsAppTextMessageRequest(BaseModel):
    recipient_phone: str = Field(min_length=8, max_length=20)
    message: str = Field(min_length=1, max_length=4096)


class WhatsAppConnectionCreateRequest(BaseModel):
    waba_id: str = Field(min_length=1, max_length=100)
    phone_number_id: str = Field(min_length=1, max_length=100)
    access_token: str = Field(min_length=1)
    display_phone_number: str | None = Field(default=None, max_length=50)
    business_name: str | None = Field(default=None, max_length=255)


class WhatsAppTokenUpdateRequest(BaseModel):
    access_token: str = Field(min_length=1)


@router.put("/connections/{connection_id}/token")
async def update_whatsapp_connection_token(
    connection_id: str,
    body: WhatsAppTokenUpdateRequest,
    context: BusinessContextDep,
    db: DBSessionDep,
) -> dict[str, str]:

    # Only Owner can update WhatsApp access token
    if context.role != "owner":
        raise HTTPException(
            status_code=403,
            detail="Only the business owner can update the WhatsApp access token.",
        )

    connection = await WhatsAppConnectionService.get_by_id(
        db,
        user_id=context.owner_user_id,
        connection_id=connection_id,
    )

    if connection is None:
        raise HTTPException(
            status_code=404,
            detail="WhatsApp connection not found.",
        )

    await WhatsAppConnectionService.update_access_token(
        db,
        connection=connection,
        access_token=body.access_token,
    )

    await db.commit()

    return {
        "status": "success",
        "message": "WhatsApp access token updated.",
    }


@router.get("/webhook", response_class=PlainTextResponse)
async def verify_webhook(
    hub_mode: str | None = Query(default=None, alias="hub.mode"),
    hub_verify_token: str | None = Query(default=None, alias="hub.verify_token"),
    hub_challenge: str | None = Query(default=None, alias="hub.challenge"),
):

    if hub_mode != "subscribe":
        raise HTTPException(status_code=400, detail="Invalid webhook mode.")

    if not settings.WHATSAPP_WEBHOOK_VERIFY_TOKEN:
        raise HTTPException(
            status_code=500,
            detail="WhatsApp webhook verify token is not configured.",
        )

    if hub_verify_token != settings.WHATSAPP_WEBHOOK_VERIFY_TOKEN:
        raise HTTPException(status_code=403, detail="Invalid webhook verify token.")

    if not hub_challenge:
        raise HTTPException(status_code=400, detail="Missing webhook challenge.")

    return hub_challenge


@router.post("/webhook")
async def receive_webhook(
    request: Request,
    db: DBSessionDep,
) -> dict[str, str]:
    app_secret = settings.META_APP_SECRET.strip()

    if not app_secret:
        raise HTTPException(
            status_code=500,
            detail="WhatsApp webhook security is not configured.",
        )

    signature = request.headers.get("X-Hub-Signature-256", "")
    if not signature.startswith("sha256="):
        raise HTTPException(
            status_code=401,
            detail="Missing or invalid webhook signature.",
        )

    raw_body = await request.body()
    expected = (
        "sha256="
        + hmac.new(
            app_secret.encode("utf-8"),
            raw_body,
            hashlib.sha256,
        ).hexdigest()
    )

    if not hmac.compare_digest(signature, expected):
        raise HTTPException(
            status_code=401,
            detail="Invalid webhook signature.",
        )

    try:
        payload = await request.json()
    except ValueError:
        raise HTTPException(status_code=400, detail="Invalid JSON payload.")

    saved = 0
    updated = 0

    for entry in payload.get("entry", []):
        for change in entry.get("changes", []):
            value = change.get("value", {})
            metadata = value.get("metadata", {})
            phone_number_id = metadata.get("phone_number_id")

            if not phone_number_id:
                continue

            connection = await WhatsAppConnectionService.get_by_phone_number_id(
                db,
                phone_number_id=phone_number_id,
            )

            if connection is None:
                continue

            # Save incoming messages. The Meta message ID prevents duplicates.
            for message in value.get("messages", []):
                meta_id = message.get("id")
                if not meta_id:
                    continue

                existing = await db.execute(
                    select(WhatsAppMessage).where(
                        WhatsAppMessage.meta_message_id == meta_id
                    )
                )
                if existing.scalar_one_or_none() is not None:
                    continue

                message_type = message.get("type", "unknown")
                text_body = None

                if message_type == "text":
                    text_body = message.get("text", {}).get("body")

                timestamp = None
                raw_timestamp = message.get("timestamp")
                if raw_timestamp:
                    try:
                        timestamp = datetime.fromtimestamp(
                            int(raw_timestamp),
                            tz=timezone.utc,
                        )
                    except (ValueError, TypeError, OSError):
                        timestamp = None

                db.add(
                    WhatsAppMessage(
                        connection_id=connection.id,
                        meta_message_id=meta_id,
                        direction="inbound",
                        sender_phone=message.get("from"),
                        recipient_phone=metadata.get("display_phone_number"),
                        message_type=message_type,
                        message_text=text_body,
                        status="received",
                        message_timestamp=timestamp,
                    )
                )
                saved += 1

            # Update statuses for previously saved outbound messages.
            for status_event in value.get("statuses", []):
                meta_id = status_event.get("id")
                new_status = status_event.get("status")

                if not meta_id or new_status not in {
                    "sent",
                    "delivered",
                    "read",
                    "failed",
                }:
                    continue

                result = await db.execute(
                    select(WhatsAppMessage).where(
                        WhatsAppMessage.connection_id == connection.id,
                        WhatsAppMessage.meta_message_id == meta_id,
                        WhatsAppMessage.direction == "outbound",
                    )
                )
                stored_message = result.scalar_one_or_none()

                if stored_message is None:
                    continue

                stored_message.status = new_status

                if new_status == "failed":
                    errors = status_event.get("errors", [])
                    stored_message.error_details = str(errors)[:4000]

                updated += 1

    await db.commit()

    return {
        "status": "processed",
        "messages_saved": str(saved),
        "statuses_updated": str(updated),
    }


@router.post("/connections", status_code=201)
async def create_whatsapp_connection(
    body: WhatsAppConnectionCreateRequest,
    context: BusinessContextDep,
    db: DBSessionDep,
) -> dict[str, Any]:

    # Only Owner can create a WhatsApp connection
    if context.role != "owner":
        raise HTTPException(
            status_code=403,
            detail="Only the business owner can connect a WhatsApp account.",
        )

    connection = await WhatsAppConnectionService.create_connection(
        db,
        user_id=context.owner_user_id,
        waba_id=body.waba_id,
        phone_number_id=body.phone_number_id.strip(),
        access_token=body.access_token,
        display_phone_number=body.display_phone_number,
        business_name=body.business_name,
    )

    await db.commit()

    return {
        "id": str(connection.id),
        "business_name": connection.business_name,
        "display_phone_number": connection.display_phone_number,
        "status": connection.status,
        "is_active": connection.is_active,
    }


@router.get("/connections")
async def list_whatsapp_connections(
    context: Annotated[
        BusinessContext,
        Depends(require_permission("whatsapp", "view")),
    ],
    db: DBSessionDep,
) -> list[dict[str, Any]]:

    connections = await WhatsAppConnectionService.list_for_user(
        db,
        user_id=context.owner_user_id,
    )

    return [
        {
            "id": str(connection.id),
            "business_name": connection.business_name,
            "display_phone_number": connection.display_phone_number,
            "status": connection.status,
            "is_active": connection.is_active,
        }
        for connection in connections
    ]


@router.post("/connections/{connection_id}/messages")
async def send_whatsapp_text_message(
    connection_id: str,
    body: WhatsAppTextMessageRequest,
    context: Annotated[
        BusinessContext,
        Depends(require_permission("whatsapp", "send")),
    ],
    db: DBSessionDep,
) -> dict[str, Any]:

    connection = await WhatsAppConnectionService.get_by_id(
        db,
        user_id=context.owner_user_id,
        connection_id=connection_id,
    )

    if connection is None:
        raise HTTPException(
            status_code=404,
            detail="WhatsApp connection not found.",
        )

    result = await WhatsAppConnectionService.send_text_message(
        connection,
        recipient_phone=body.recipient_phone,
        message=body.message,
    )

    messages = result.get("messages") or []
    contacts = result.get("contacts") or []
    message_id = messages[0].get("id") if messages else None

    if not message_id:
        raise HTTPException(
            status_code=502,
            detail="WhatsApp accepted no trackable message ID.",
        )

    db.add(
        WhatsAppMessage(
            connection_id=connection.id,
            meta_message_id=message_id,
            direction="outbound",
            sender_phone=connection.display_phone_number,
            recipient_phone=body.recipient_phone.strip(),
            message_type="text",
            message_text=body.message.strip(),
            status="submitted",
            message_timestamp=datetime.now(timezone.utc),
        )
    )

    await db.commit()

    return {
        "status": "submitted",
        "message_id": message_id,
        "recipient_wa_id": contacts[0].get("wa_id") if contacts else None,
    }


@router.post("/connections/{connection_id}/image")
async def send_whatsapp_image_message(
    connection_id: str,
    context: Annotated[
        BusinessContext,
        Depends(require_permission("whatsapp", "send")),
    ],
    db: DBSessionDep,
    recipient_phone: str = Form(..., min_length=8, max_length=20),
    caption: str = Form(default="", max_length=1024),
    image: UploadFile = File(...),
) -> dict[str, Any]:

    connection = await WhatsAppConnectionService.get_by_id(
        db,
        user_id=context.owner_user_id,
        connection_id=connection_id,
    )

    if connection is None:
        raise HTTPException(
            status_code=404,
            detail="WhatsApp connection not found.",
        )

    allowed_types = {
        "image/jpeg",
        "image/png",
    }

    if image.content_type not in allowed_types:
        raise HTTPException(
            status_code=415,
            detail="Only JPEG and PNG images are supported.",
        )

    image_bytes = await image.read(5 * 1024 * 1024 + 1)

    if not image_bytes or len(image_bytes) > 5 * 1024 * 1024:
        raise HTTPException(
            status_code=413,
            detail="Image must be non-empty and 5 MB or smaller.",
        )

    # Verify actual file signatures instead of trusting MIME type alone.
    if image.content_type == "image/jpeg" and not image_bytes.startswith(
        b"\xff\xd8\xff"
    ):
        raise HTTPException(
            status_code=415,
            detail="Invalid JPEG image file.",
        )

    if image.content_type == "image/png" and not image_bytes.startswith(
        b"\x89PNG\r\n\x1a\n"
    ):
        raise HTTPException(
            status_code=415,
            detail="Invalid PNG image file.",
        )

    result = await WhatsAppConnectionService.send_image_message(
        connection,
        recipient_phone=recipient_phone,
        image_bytes=image_bytes,
        image_filename=image.filename or "offer-image",
        image_content_type=image.content_type,
        caption=caption,
    )

    messages = result.get("messages") or []
    message_id = messages[0].get("id") if messages else None

    if not message_id:
        raise HTTPException(
            status_code=502,
            detail="WhatsApp accepted no trackable image message ID.",
        )

    db.add(
        WhatsAppMessage(
            connection_id=connection.id,
            meta_message_id=message_id,
            direction="outbound",
            sender_phone=connection.display_phone_number,
            recipient_phone=recipient_phone.strip(),
            message_type="image",
            message_text=caption.strip() or None,
            status="submitted",
            message_timestamp=datetime.now(timezone.utc),
        )
    )

    await db.commit()

    return {
        "status": "submitted",
        "message_id": message_id,
        "recipient_wa_id": ((result.get("contacts") or [{}])[0].get("wa_id")),
    }

