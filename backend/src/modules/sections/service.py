
from typing import List, Optional

from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from src.modules.sections.models import Section
from src.modules.sections.repository import SectionRepository
from src.modules.sections.schemas import (
    SectionCreate,
    SectionUpdate,
)
from src.modules.items.models import Item


class SectionService:
    def __init__(
        self,
        session: AsyncSession,
    ):
        self.repo = SectionRepository(session)
        self.session = session

    async def validate_item_ids(
        self,
        user_id: str,
        item_ids: List[str],
    ) -> None:
        if not item_ids:
            return

        if len(item_ids) != len(set(item_ids)):
            raise ValueError(
                "Duplicate items are not allowed in a section."
            )

        stmt = select(Item.id).where(
            Item.id.in_(item_ids),
            Item.user_id == user_id,
            Item.deleted_at.is_(None),
        )

        result = await self.session.execute(stmt)
        valid_item_ids = set(result.scalars().all())

        invalid_item_ids = set(item_ids) - valid_item_ids

        if invalid_item_ids:
            raise ValueError(
                "One or more selected items do not belong to this business or are unavailable."
            )

    async def list_sections(
        self,
        user_id: str,
    ) -> List[Section]:
        return await self.repo.list_sections(user_id)

    async def get_section(
        self,
        user_id: str,
        section_id: str,
    ) -> Optional[Section]:
        return await self.repo.get_section(
            user_id,
            section_id,
        )

    async def create_section(
        self,
        user_id: str,
        data: SectionCreate,
    ) -> Section:

        await self.validate_item_ids(
            user_id,
            data.item_ids,
        )

        section = Section(
            user_id=user_id,
            created_by=user_id,
            name=data.name,
            description=data.description,
            is_active=True,
        )

        section = await self.repo.create(section)

        for index, item_id in enumerate(data.item_ids):
            await self.repo.add_item(
                section_id=section.id,
                item_id=item_id,
                sort_order=index,
                quantity=1,
            )

        await self.session.refresh(section)

        return await self.repo.get_section(
            user_id,
            section.id,
        )

    async def update_section(
        self,
        user_id: str,
        section_id: str,
        data: SectionUpdate,
    ) -> Optional[Section]:

        section = await self.repo.get_section(
            user_id,
            section_id,
        )

        if not section:
            return None

        if data.item_ids is not None:
            await self.validate_item_ids(
                user_id,
                data.item_ids,
            )

        if data.name is not None:
            section.name = data.name

        if data.description is not None:
            section.description = data.description

        await self.repo.update(section)

        if data.item_ids is not None:
            await self.repo.remove_items(section.id)

            for index, item_id in enumerate(data.item_ids):
                await self.repo.add_item(
                    section_id=section.id,
                    item_id=item_id,
                    sort_order=index,
                    quantity=1,
                )

        return await self.repo.get_section(
            user_id,
            section.id,
        )

    async def delete_section(
        self,
        user_id: str,
        section_id: str,
    ) -> bool:
        return await self.repo.soft_delete(
            section_id,
            user_id=user_id,
        )
