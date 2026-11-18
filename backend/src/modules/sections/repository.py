from typing import List, Optional

from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import selectinload

from src.common.base_repository import BaseRepository
from src.modules.sections.models import Section, SectionItem


class SectionRepository(BaseRepository[Section]):
    def __init__(self, session: AsyncSession):
        super().__init__(Section, session)

    async def list_sections(
        self,
        user_id: str,
    ) -> List[Section]:
        stmt = (
            select(Section)
            .where(
                Section.user_id == user_id,
                Section.deleted_at.is_(None),
            )
            .options(
                selectinload(Section.items)
            )
            .order_by(
                Section.created_at.desc()
            )
        )

        result = await self.session.execute(stmt)

        return list(result.scalars().unique().all())

    async def get_section(
        self,
        user_id: str,
        section_id: str,
    ) -> Optional[Section]:
        stmt = (
            select(Section)
            .where(
                Section.id == section_id,
                Section.user_id == user_id,
                Section.deleted_at.is_(None),
            )
            .options(
                selectinload(Section.items)
            )
        )

        result = await self.session.execute(stmt)

        return result.scalar_one_or_none()

    async def add_item(
        self,
        section_id: str,
        item_id: str,
        sort_order: int = 0,
        quantity: int = 1,
    ) -> SectionItem:
        section_item = SectionItem(
            section_id=section_id,
            item_id=item_id,
            sort_order=sort_order,
            quantity=quantity,
        )

        self.session.add(section_item)

        await self.session.flush()

        return section_item

    async def remove_items(
        self,
        section_id: str,
    ) -> None:
        stmt = (
            select(SectionItem)
            .where(
                SectionItem.section_id == section_id
            )
        )

        result = await self.session.execute(stmt)

        section_items = list(
            result.scalars().all()
        )

        for section_item in section_items:
            await self.session.delete(
                section_item
            )

        await self.session.flush()

    async def get_section_items(
        self,
        section_id: str,
    ) -> List[SectionItem]:
        stmt = (
            select(SectionItem)
            .where(
                SectionItem.section_id == section_id
            )
            .order_by(
                SectionItem.sort_order.asc()
            )
        )

        result = await self.session.execute(stmt)

        return list(result.scalars().all())
