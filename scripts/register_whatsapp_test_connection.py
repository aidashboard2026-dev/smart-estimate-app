import asyncio
import getpass

import httpx
from sqlalchemy import text

from src.config import settings
from src.core.database import async_session_factory
import src.main  # Register all application ORM models before database operations
from src.modules.whatsapp.service import WhatsAppConnectionService

USER_ID = "da7b6b5c-834f-4457-8966-c7b5271491d5"


async def main():
    if not settings.is_development:
        raise RuntimeError("This registration script is for local development only.")

    api_version = settings.WHATSAPP_API_VERSION.strip()
    if not api_version:
        raise RuntimeError("WHATSAPP_API_VERSION is not configured.")

    phone_number_id = input("Meta Test Phone Number ID: ").strip()
    waba_id = input("WhatsApp Business Account ID: ").strip()
    token = getpass.getpass("Meta Access Token (hidden): ").strip()

    if not phone_number_id or not waba_id or not token:
        raise ValueError("All three values are required.")

    # Verify the token and phone number with Meta before storing anything.
    url = f"https://graph.facebook.com/{api_version}/{phone_number_id}"
    try:
        async with httpx.AsyncClient(timeout=20.0) as client:
            response = await client.get(
                url,
                params={"fields": "id,display_phone_number,verified_name"},
                headers={"Authorization": f"Bearer {token}"},
            )
    except httpx.RequestError as exc:
        raise RuntimeError("Could not connect to Meta. Check your internet connection.") from exc

    if response.is_error:
        raise RuntimeError(
            f"Meta verification failed (HTTP {response.status_code}). "
            "Check the token, Phone Number ID, and permissions in Meta API Setup."
        )

    meta_data = response.json()
    if str(meta_data.get("id")) != phone_number_id:
        raise RuntimeError("Meta returned a different Phone Number ID.")

    async with async_session_factory() as db:
        user_result = await db.execute(
            text(
                "SELECT id FROM users "
                "WHERE id = :user_id AND deleted_at IS NULL"
            ),
            {"user_id": USER_ID},
        )
        if user_result.scalar_one_or_none() is None:
            raise RuntimeError("Development user was not found in the database.")

        existing_result = await db.execute(
            text(
                "SELECT id FROM whatsapp_connections "
                "WHERE phone_number_id = :phone_id "
                "AND deleted_at IS NULL"
            ),
            {"phone_id": phone_number_id},
        )
        if existing_result.scalar_one_or_none() is not None:
            raise RuntimeError(
                "This Phone Number ID already has a connection. "
                "No record was changed."
            )

        try:
            connection = await WhatsAppConnectionService.create_connection(
                db,
                user_id=USER_ID,
                waba_id=waba_id,
                phone_number_id=phone_number_id,
                access_token=token,
                display_phone_number=meta_data.get("display_phone_number"),
                business_name=meta_data.get("verified_name"),
            )
            await db.commit()
            print("WhatsApp test connection saved successfully.")
            print("Connection ID:", connection.id)
            print("Phone number:", meta_data.get("display_phone_number", "Not provided"))
            print("Access token: stored encrypted; value not displayed.")
        except Exception:
            await db.rollback()
            raise
        finally:
            token = ""


if __name__ == "__main__":
    asyncio.run(main())
