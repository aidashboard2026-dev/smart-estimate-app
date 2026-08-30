from datetime import date
from typing import List, Optional
from sqlalchemy.ext.asyncio import AsyncSession
from src.modules.documents.models import Document, DocumentTable, DocumentColumn, DocumentRow
from src.modules.documents.repository import DocumentRepository
from src.modules.documents.schemas import DocumentCreate, DocumentUpdate
from src.modules.documents.calculations import calculate_document_totals
from src.modules.business.service import BusinessService


class DocumentService:
    def __init__(self, session: AsyncSession):
        self.repo = DocumentRepository(session)
        self.session = session

    async def create_document(self, user_id: str, data: DocumentCreate) -> Document:
        biz_service = BusinessService(self.session)
        biz_profile = await biz_service.get_by_user(user_id)
        
        prefix = biz_profile.invoice_prefix if data.document_type == "Invoice" else data.document_type[:3].upper()
        doc_number = await self.repo.get_next_number(user_id, data.document_type, prefix=prefix, start_num=biz_profile.invoice_start_number)

        doc = Document(
            user_id=user_id,
            document_type=data.document_type,
            document_number=doc_number,
            title=data.title or f"{data.document_type} {doc_number}",
            client_id=data.client_id,
            document_date=data.document_date or date.today(),
            status="Draft",
            payment_status="Unpaid",
        )
        doc = await self.repo.create(doc)

        # Create initial default table with default columns
        table = DocumentTable(
            document_id=doc.id,
            name="Item Details",
            sort_order=0,
            row_count=1,
            col_count=5,
        )
        self.session.add(table)
        await self.session.flush()

        default_cols = [
            ("S.No", "number", 60, "center"),
            ("Item / Description", "text", 250, "left"),
            ("Quantity", "number", 90, "right"),
            ("Rate", "currency", 120, "right"),
            ("Amount", "currency", 140, "right"),
        ]
        for idx, (name, ctype, width, align) in enumerate(default_cols):
            col = DocumentColumn(
                table_id=table.id,
                name=name,
                col_type=ctype,
                width=width,
                alignment=align,
                sort_order=idx
            )
            self.session.add(col)

        # Create default empty row
        row = DocumentRow(
            table_id=table.id,
            position=0,
            cell_data={"S.No": 1, "Item / Description": "", "Quantity": 1, "Rate": 0, "Amount": 0}
        )
        self.session.add(row)
        await self.session.flush()

        return await self.repo.get_with_details(doc.id, user_id)

    async def get_document(self, user_id: str, document_id: str) -> Optional[Document]:
        return await self.repo.get_with_details(document_id, user_id)

    async def list_documents(
        self,
        user_id: str,
        document_type: Optional[str] = None,
        search: Optional[str] = None,
        is_archived: bool = False,
        skip: int = 0,
        limit: int = 50
    ) -> List[Document]:
        return await self.repo.list_documents(
            user_id,
            document_type=document_type,
            search=search,
            is_archived=is_archived,
            skip=skip,
            limit=limit
        )

    async def update_document(self, user_id: str, document_id: str, data: DocumentUpdate) -> Optional[Document]:
        doc = await self.repo.get_with_details(document_id, user_id=user_id)
        if not doc:
            return None

        payload = data.model_dump(exclude_unset=True)
        tables_payload = payload.pop("tables", None)

        for key, val in payload.items():
            if val is not None:
                setattr(doc, key, val)

        if tables_payload is not None:
            doc.tables.clear()
            await self.session.flush()

            rows_for_totals = []
            for table_idx, table_data in enumerate(tables_payload):
                columns_payload = table_data.get("columns") or []
                rows_payload = table_data.get("rows") or []

                table = DocumentTable(
                    document_id=doc.id,
                    name=table_data.get("name") or "Items Table",
                    sort_order=table_data.get("sort_order", table_idx),
                    row_count=len(rows_payload),
                    col_count=len(columns_payload),
                )
                self.session.add(table)
                await self.session.flush()

                for col_idx, col_data in enumerate(columns_payload):
                    self.session.add(DocumentColumn(
                        table_id=table.id,
                        name=col_data.get("name") or f"Column {col_idx + 1}",
                        col_type=col_data.get("col_type") or "text",
                        width=col_data.get("width") or 150,
                        alignment=col_data.get("alignment") or "left",
                        format_mask=col_data.get("format_mask"),
                        sort_order=col_data.get("sort_order", col_idx),
                    ))

                for row_idx, row_data in enumerate(rows_payload):
                    cell_data = row_data.get("cell_data") or {}
                    rows_for_totals.append({"cell_data": cell_data})
                    self.session.add(DocumentRow(
                        table_id=table.id,
                        item_id=row_data.get("item_id"),
                        position=row_data.get("position", row_idx),
                        cell_data=cell_data,
                    ))

            totals = calculate_document_totals(
                rows_for_totals,
                discount_amount=doc.discount_amount,
                discount_type=doc.discount_type,
                paid_amount=doc.paid_amount,
            )
            for key, val in totals.items():
                setattr(doc, key, val)

        await self.repo.update(doc)
        return await self.get_document(user_id, document_id)

    async def duplicate_document(self, user_id: str, document_id: str) -> Optional[Document]:
        orig = await self.get_document(user_id, document_id)
        if not orig:
            return None

        data = DocumentCreate(
            document_type=orig.document_type,
            title=f"Copy of {orig.title}",
            client_id=orig.client_id,
        )
        new_doc = await self.create_document(user_id, data)
        return new_doc

    async def toggle_pin(self, user_id: str, document_id: str) -> Optional[Document]:
        doc = await self.repo.get_by_id(document_id, user_id=user_id)
        if not doc:
            return None
        doc.is_pinned = not doc.is_pinned
        await self.repo.update(doc)
        return await self.get_document(user_id, document_id)

    async def toggle_archive(self, user_id: str, document_id: str) -> Optional[Document]:
        doc = await self.repo.get_by_id(document_id, user_id=user_id)
        if not doc:
            return None
        doc.is_archived = not doc.is_archived
        await self.repo.update(doc)
        return await self.get_document(user_id, document_id)

    async def delete_document(self, user_id: str, document_id: str) -> bool:
        return await self.repo.soft_delete(document_id, user_id=user_id)
