from typing import List, Optional
from datetime import datetime, timezone
from sqlalchemy import select, or_, func
from sqlalchemy.orm import selectinload
from sqlalchemy.ext.asyncio import AsyncSession
from src.common.base_repository import BaseRepository
from src.modules.documents.models import Document, DocumentTable, DocumentColumn, DocumentRow


class DocumentRepository(BaseRepository[Document]):
    def __init__(self, session: AsyncSession):
        super().__init__(Document, session)

    async def get_with_details(
        self,
        document_id: str,
        user_id: str,
    ) -> Optional[Document]:

        query = (
            select(Document)
            .where(
                Document.id == document_id,
                Document.user_id == user_id,
                Document.deleted_at.is_(None),
            )
            .options(
                selectinload(Document.client),
                selectinload(Document.tables).selectinload(
                    DocumentTable.columns
                ),
                selectinload(Document.tables)
                    .selectinload(DocumentTable.rows)
                    .selectinload(DocumentRow.item),
            )
            .execution_options(
                populate_existing=True
            )
        )

        result = await self.session.execute(query)

        return result.scalar_one_or_none()
    
    async def list_documents(
        self,
        user_id: str,
        document_type: Optional[str] = None,
        search: Optional[str] = None,
        is_archived: bool = False,
        skip: int = 0,
        limit: int = 50
    ) -> List[Document]:
        query = (
            select(Document)
            .where(
                Document.user_id == user_id,
                Document.deleted_at.is_(None),
                Document.is_archived == is_archived
            )
            .options(
                selectinload(Document.client),
                selectinload(Document.tables).selectinload(DocumentTable.columns),
                selectinload(Document.tables).selectinload(DocumentTable.rows)
            )
        )
        if document_type:
            query = query.where(Document.document_type == document_type)

        if search:
            term = f"%{search}%"
            query = query.where(
                or_(
                    Document.title.ilike(term),
                    Document.document_number.ilike(term),
                    Document.document_type.ilike(term)
                )
            )

        query = query.order_by(Document.is_pinned.desc(), Document.updated_at.desc()).offset(skip).limit(limit)
        result = await self.session.execute(query)
        return list(result.scalars().all())

    async def list_deleted_documents(
        self,
        user_id: str,
        skip: int = 0,
        limit: int = 50,
    ) -> List[Document]:

        query = (
            select(Document)
            .where(
                Document.user_id == user_id,
                Document.deleted_at.is_not(None),
            )
            .options(
                selectinload(Document.client),
                selectinload(Document.tables).selectinload(
                    DocumentTable.columns
                ),
                selectinload(Document.tables).selectinload(
                    DocumentTable.rows
                ),
            )
            .order_by(Document.deleted_at.desc())
            .offset(skip)
            .limit(limit)
        )

        result = await self.session.execute(query)
        return list(result.scalars().all())

    async def get_deleted_document(
        self,
        document_id: str,
        user_id: str,
    ) -> Optional[Document]:

        query = (
            select(Document)
            .where(
                Document.id == document_id,
                Document.user_id == user_id,
                Document.deleted_at.is_not(None),
            )
            .options(
                selectinload(Document.tables).selectinload(
                    DocumentTable.columns
                ),
                selectinload(Document.tables).selectinload(
                    DocumentTable.rows
                ),
                selectinload(Document.payments),
            )
        )

        result = await self.session.execute(query)
        return result.scalar_one_or_none()

    async def restore_document(
        self,
        document: Document,
    ) -> Document:

        document.deleted_at = None
        document.updated_at = datetime.now(timezone.utc)

        await self.session.flush()
        return document

    async def permanently_delete_document(
        self,
        document: Document,
    ) -> None:

        await self.session.delete(document)
        await self.session.flush()
        
    async def get_next_number(self, user_id: str, doc_type: str, prefix: str = "INV", start_num: int = 1) -> str:
        query = select(func.count()).select_from(Document).where(
            Document.user_id == user_id,
            Document.document_type == doc_type,
        )
        result = await self.session.execute(query)
        count = result.scalar_one() or 0
        num = start_num + count
        year = datetime.now().year
        return f"{prefix[:3].upper()}-{year}-{num:04d}"
