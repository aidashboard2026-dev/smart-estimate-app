import asyncio
import getpass

from sqlalchemy import select

from src.core.database import async_session_factory
from src.modules.whatsapp.encryption import whatsapp_token_encryption
from src.modules.whatsapp.models import WhatsAppConnection
import src.main

CONNECTION_ID = "3da60044-c64b-4ff0-a415-a3e85b79ad57"
EXPECTED_PHONE_NUMBER_ID = "1361111893753171"


async def main():
    token = getpass.getpass("Paste fresh Meta access token (hidden): ").strip()
    if not token:
        raise ValueError("Access token cannot be empty.")

    async with async_session_factory() as db:
        result = await db.execute(
            select(WhatsAppConnection).where(
                WhatsAppConnection.id == CONNECTION_ID,
                WhatsAppConnection.phone_number_id == EXPECTED_PHONE_NUMBER_ID,
                WhatsAppConnection.deleted_at.is_(None),
            )
        )
        connection = result.scalar_one_or_none()

        if connection is None:
            raise RuntimeError("Expected WhatsApp connection was not found.")

        encrypted_token = whatsapp_token_encryption.encrypt(token)

        connection.access_token_encrypted = encrypted_token
        connection.status = "active"
        connection.is_active = True
        connection.last_error = None

        try:
            await db.commit()
            print("Access token updated and encrypted successfully.")
            print("Connection ID:", connection.id)
            print("Token value was not displayed.")
        except Exception:
            await db.rollback()
            raise
        finally:
            token = ""


if __name__ == "__main__":
    asyncio.run(main())
