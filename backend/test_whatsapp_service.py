import asyncio

from src.core.database import async_session_factory

# Load the application's ORM models so SQLAlchemy
# can resolve all relationships and foreign keys.
from src.modules.users import User
from src.modules.business import BusinessProfile
from src.modules.clients import Client
from src.modules.categories import Category
from src.modules.items import Item
from src.modules.documents import (
    Document,
    DocumentTable,
    DocumentColumn,
    DocumentRow,
)
from src.modules.payments import Payment
from src.modules.audit import AuditLog
from src.modules.sections import Section, SectionItem

from src.modules.whatsapp.service import WhatsAppConnectionService


async def main():
    async with async_session_factory() as db:
        connection = await WhatsAppConnectionService.create_connection(
            db,
            user_id="50a8fc69-85dc-4abf-8ee7-4f18ce831212",
            waba_id="test-waba-001",
            phone_number_id="test-phone-001",
            access_token="test-meta-token-123",
            display_phone_number="+910000000000",
            business_name="Test WhatsApp Business",
        )

        await db.commit()

        decrypted_token = (
            WhatsAppConnectionService.decrypt_access_token(connection)
        )

        print("Connection created:", connection.id)
        print("User ID:", connection.user_id)
        print("Phone Number ID:", connection.phone_number_id)
        print("Token decrypted:", decrypted_token)


if __name__ == "__main__":
    asyncio.run(main())