from decimal import Decimal

from sqlalchemy.ext.asyncio import AsyncSession

from src.modules.business.models import BusinessProfile
from src.modules.business.repository import BusinessRepository
from src.modules.business.schemas import BusinessProfileUpdate


class BusinessService:
    def __init__(self, session: AsyncSession):
        self.repo = BusinessRepository(session)

    async def get_by_user(self, user_id: str) -> BusinessProfile:
        """
        Get the business profile for a user.

        If the profile does not exist, create it with
        India-friendly default settings.

        Existing profiles are never overwritten.
        """

        profile = await self.repo.get_by_user_id(user_id)

        if not profile:
            profile = BusinessProfile(
                user_id=user_id,
                # ------------------------------------------------
                # Business defaults
                # ------------------------------------------------
                business_name="My Business",
                # ------------------------------------------------
                # Existing preferences
                # ------------------------------------------------
                currency="INR",
                tax_defaults="18%",
                invoice_prefix="INV",
                invoice_start_number=1,
                date_format="DD/MM/YYYY",
                time_format="12h",
                timezone="Asia/Kolkata",
                language="en",
                theme="dark",
                # ------------------------------------------------
                # Future discount / tax settings
                # India default
                # ------------------------------------------------
                default_discount_rate=Decimal("0.00"),
                tax_country="India",
                tax_1_enabled=True,
                tax_1_name="CGST",
                tax_1_rate=Decimal("9.00"),
                tax_2_enabled=True,
                tax_2_name="SGST",
                tax_2_rate=Decimal("9.00"),
            )

            profile = await self.repo.create(profile)

        return profile

    async def update_profile(
        self,
        user_id: str,
        data: BusinessProfileUpdate,
    ) -> BusinessProfile:
        """
        Update only the fields supplied by the client.

        Existing values remain unchanged when a field is not
        included in the request.
        """

        profile = await self.get_by_user(user_id)

        update_data = data.model_dump(
            exclude_unset=True,
        )

        for key, value in update_data.items():
            if hasattr(profile, key):
                setattr(profile, key, value)

        return await self.repo.update(profile)
