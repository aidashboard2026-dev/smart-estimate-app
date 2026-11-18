from datetime import date, datetime
from typing import List, Optional

from sqlalchemy.ext.asyncio import AsyncSession
from decimal import Decimal, ROUND_HALF_UP
from src.modules.documents.models import (
    Document,
    DocumentTable,
    DocumentColumn,
    DocumentRow,
)
from src.modules.documents.repository import DocumentRepository
from src.modules.documents.schemas import DocumentCreate, DocumentUpdate
from src.modules.documents.calculations import calculate_document_totals
from src.modules.business.service import BusinessService
from sqlalchemy import select, func
from src.modules.items.models import Item
from src.modules.items.service import ItemService


class DocumentService:
    def __init__(self, session: AsyncSession):
        self.repo = DocumentRepository(session)
        self.session = session
        # ============================================================

    # QUANTITY HELPER
    # ============================================================

    @staticmethod
    def _read_quantity(cell_data: dict) -> int:
        if not cell_data:
            return 0

        candidates = [
            "Quantity",
            "quantity",
            "Qty",
            "qty",
            "Count",
            "count",
        ]

        for key in candidates:
            value = cell_data.get(key)

            if value not in (None, ""):
                try:
                    return max(0, int(float(value)))
                except (TypeError, ValueError):
                    return 0

        normalized = {
            str(key).strip().lower().replace("_", " ").replace("-", " "): value
            for key, value in cell_data.items()
        }

        for key in ("quantity", "qty", "count"):
            value = normalized.get(key)

            if value not in (None, ""):
                try:
                    return max(0, int(float(value)))
                except (TypeError, ValueError):
                    return 0

        return 0

    # ============================================================
    # CREATE DOCUMENT
    # ============================================================

    async def create_document(
        self,
        user_id: str,
        data: DocumentCreate,
    ) -> Document:

        biz_service = BusinessService(self.session)
        biz_profile = await biz_service.get_by_user(user_id)

        # Validate client belongs to this business
        if data.client_id:
            from src.modules.clients.repository import ClientRepository

            client_repo = ClientRepository(self.session)

            client = await client_repo.get_by_id(
                data.client_id,
                user_id=user_id,
            )

            if not client:
                raise ValueError("Selected client does not belong to this business.")

        prefix = (
            biz_profile.invoice_prefix
            if data.document_type == "Invoice"
            else data.document_type[:3].upper()
        )

        doc_number = await self.repo.get_next_number(
            user_id,
            data.document_type,
            prefix=prefix,
            start_num=biz_profile.invoice_start_number,
        )

        doc = Document(
            user_id=user_id,
            document_type=data.document_type,
            document_number=doc_number,
            title=data.title or f"{data.document_type} {doc_number}",
            client_id=data.client_id,
            document_date=data.document_date or date.today(),
            status="Draft",
            payment_status="Unpaid",
            discount_amount=Decimal(str(biz_profile.default_discount_rate or 0)),
            discount_type="percentage",
            metadata_json={
                "calculation_settings": {
                    "discount_rate": float(biz_profile.default_discount_rate or 0),
                    "tax_country": (biz_profile.tax_country or "India"),
                    "tax_1_enabled": bool(biz_profile.tax_1_enabled),
                    "tax_1_name": (biz_profile.tax_1_name or "CGST"),
                    "tax_1_rate": float(biz_profile.tax_1_rate or 0),
                    "tax_2_enabled": bool(biz_profile.tax_2_enabled),
                    "tax_2_name": (biz_profile.tax_2_name or "SGST"),
                    "tax_2_rate": float(biz_profile.tax_2_rate or 0),
                }
            },
        )
        doc = await self.repo.create(doc)

        # --------------------------------------------------------
        # Create default Item Details table
        # --------------------------------------------------------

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
            column = DocumentColumn(
                table_id=table.id,
                name=name,
                col_type=ctype,
                width=width,
                alignment=align,
                sort_order=idx,
            )

            self.session.add(column)

        # --------------------------------------------------------
        # Default empty row
        # --------------------------------------------------------

        row = DocumentRow(
            table_id=table.id,
            position=0,
            cell_data={
                "S.No": 1,
                "Item / Description": "",
                "Quantity": 1,
                "Rate": 0,
                "Amount": 0,
            },
        )

        self.session.add(row)

        await self.session.flush()

        return await self.repo.get_with_details(
            doc.id,
            user_id,
        )

    # ============================================================
    # GET DOCUMENT
    # ============================================================

    async def get_document(
        self,
        user_id: str,
        document_id: str,
    ) -> Optional[Document]:

        return await self.repo.get_with_details(
            document_id,
            user_id,
        )

    # ============================================================
    # LIST DOCUMENTS
    # ============================================================

    async def list_documents(
        self,
        user_id: str,
        document_type: Optional[str] = None,
        search: Optional[str] = None,
        is_archived: bool = False,
        skip: int = 0,
        limit: int = 50,
    ) -> List[Document]:

        return await self.repo.list_documents(
            user_id,
            document_type=document_type,
            search=search,
            is_archived=is_archived,
            skip=skip,
            limit=limit,
        )

    # ============================================================
    # UPDATE DOCUMENT
    # ============================================================

    async def update_document_client(
        self,
        user_id: str,
        document_id: str,
        client_id: Optional[str],
        name: str,
        phone: Optional[str],
        email: Optional[str],
        gst_number: Optional[str],
        address: Optional[str],
    ) -> Optional[Document]:

        # ---------------------------------------------------------
        # 1. Load current document
        # ---------------------------------------------------------

        doc = await self.repo.get_with_details(
            document_id,
            user_id=user_id,
        )

        if not doc:
            return None

        # ---------------------------------------------------------
        # 2. Validate client belongs to this user
        # ---------------------------------------------------------

        if client_id:
            from src.modules.clients.repository import ClientRepository

            client_repo = ClientRepository(self.session)

            client = await client_repo.get_by_id(
                client_id,
                user_id=user_id,
            )

            if not client:
                return None

        # ---------------------------------------------------------
        # 3. Keep client master untouched
        # ---------------------------------------------------------

        doc.client_id = client_id

        # ---------------------------------------------------------
        # 4. Save document-specific client snapshot
        # ---------------------------------------------------------

        metadata = dict(doc.metadata_json or {})

        metadata["client_snapshot"] = {
            "id": client_id,
            "name": name.strip(),
            "phone": (phone or "").strip(),
            "email": (email or "").strip(),
            "gst_number": (gst_number or "").strip(),
            "address": (address or "").strip(),
        }

        doc.metadata_json = metadata

        # ---------------------------------------------------------
        # 5. Save
        # ---------------------------------------------------------

        await self.repo.update(doc)

        # ---------------------------------------------------------
        # 6. Clear SQLAlchemy cache
        # ---------------------------------------------------------

        self.session.expire_all()

        # ---------------------------------------------------------
        # 7. Return fresh document
        # ---------------------------------------------------------

        return await self.get_document(
            user_id,
            document_id,
        )

        # ============================================================

    # UPDATE DOCUMENT
    # ============================================================

    async def update_document(
        self,
        user_id: str,
        document_id: str,
        data: DocumentUpdate,
    ) -> Optional[Document]:

        # --------------------------------------------------------
        # 1. Load current document
        # --------------------------------------------------------

        doc = await self.repo.get_with_details(
            document_id,
            user_id=user_id,
        )

        if not doc:
            return None

        payload = data.model_dump(exclude_unset=True)

        tables_payload = payload.pop(
            "tables",
            None,
        )

        # Validate client belongs to this business

        if "client_id" in payload and payload["client_id"]:
            from src.modules.clients.repository import ClientRepository

            client_repo = ClientRepository(self.session)

            client = await client_repo.get_by_id(
                payload["client_id"],
                user_id=user_id,
            )

            if not client:
                raise ValueError("Selected client does not belong to this business.")

        # --------------------------------------------------------
        # 2. Update normal document fields
        # --------------------------------------------------------

        for key, value in payload.items():
            setattr(doc, key, value)

        # --------------------------------------------------------
        # 3. Update tables
        # --------------------------------------------------------

        if tables_payload is not None:

            # ----------------------------------------------------
            # IMPORTANT
            #
            # Before replacing rows, collect the OLD inventory
            # quantities.
            #
            # item_id -> old quantity
            # ----------------------------------------------------

            old_item_quantities = {}

            if doc.tables:

                for old_table in doc.tables:

                    old_rows = list(old_table.rows or [])

                    for old_row in old_rows:

                        if not old_row.item_id:
                            continue

                        old_cell_data = old_row.cell_data or {}

                        old_quantity = self._read_quantity(old_cell_data)

                        item_key = str(old_row.item_id)

                        old_item_quantities[item_key] = (
                            old_item_quantities.get(
                                item_key,
                                0,
                            )
                            + old_quantity
                        )

            # ----------------------------------------------------
            # 4. Collect NEW inventory quantities
            # ----------------------------------------------------

            new_item_quantities = {}

            for table_data in tables_payload:

                rows_payload = table_data.get("rows") or []

                for row_data in rows_payload:

                    item_id = row_data.get("item_id")

                    if not item_id:
                        continue

                    cell_data = row_data.get("cell_data") or {}

                    quantity = self._read_quantity(cell_data)

                    item_key = str(item_id)

                    new_item_quantities[item_key] = (
                        new_item_quantities.get(
                            item_key,
                            0,
                        )
                        + quantity
                    )

            # ----------------------------------------------------
            # 5. Calculate inventory changes
            #
            # Example:
            #
            # OLD = 1
            # NEW = 2
            # DELTA = +1
            # STOCK -1
            #
            # OLD = 2
            # NEW = 1
            # DELTA = -1
            # STOCK +1
            # ----------------------------------------------------

            all_item_ids = set(old_item_quantities.keys()) | set(
                new_item_quantities.keys()
            )

            item_service = ItemService(self.session)

            for item_id in all_item_ids:

                old_quantity = old_item_quantities.get(
                    item_id,
                    0,
                )

                new_quantity = new_item_quantities.get(
                    item_id,
                    0,
                )

                quantity_delta = new_quantity - old_quantity

                # No change
                if quantity_delta == 0:
                    continue

                item = await item_service.get_item(
                    user_id=user_id,
                    item_id=item_id,
                )

                if not item:
                    continue

                current_stock = int(item.stock or 0)

                # ------------------------------------------------
                # Quantity increased
                #
                # Example:
                # 1 -> 2
                # delta = +1
                # stock 9 -> 8
                # ------------------------------------------------

                if quantity_delta > 0:

                    required_stock = quantity_delta

                    if current_stock < required_stock:
                        raise ValueError(
                            f"Insufficient stock for item '{item.name}'. "
                            f"Available: {current_stock}, "
                            f"Required: {required_stock}"
                        )

                    item.stock = current_stock - required_stock

                # ------------------------------------------------
                # Quantity decreased
                #
                # Example:
                # 2 -> 1
                # delta = -1
                # stock 8 -> 9
                # ------------------------------------------------

                else:

                    returned_stock = abs(quantity_delta)

                    item.stock = current_stock + returned_stock

            # ----------------------------------------------------
            # 6. Replace document tables
            #
            # Existing document data is replaced with the
            # current frontend state.
            #
            # Inventory stock adjustment was already calculated
            # above BEFORE deleting old rows.
            # ----------------------------------------------------

            # Validate all item IDs belong to this business
            if tables_payload:

                item_service = ItemService(self.session)

                for table_data in tables_payload:
                    for row_data in table_data.get("rows", []):
                        item_id = row_data.get("item_id")

                        if item_id:
                            item = await item_service.get_item(
                                user_id=user_id,
                                item_id=item_id,
                            )

                            if not item:
                                raise ValueError(
                                    "Selected item does not belong to this business."
                                )

            doc.tables.clear()

            await self.session.flush()

            rows_for_totals = []

            # ----------------------------------------------------
            # 7. Re-create tables
            # ----------------------------------------------------

            for table_idx, table_data in enumerate(tables_payload):

                columns_payload = table_data.get("columns") or []

                rows_payload = table_data.get("rows") or []

                table = DocumentTable(
                    document_id=doc.id,
                    name=(table_data.get("name") or "Items Table"),
                    sort_order=table_data.get(
                        "sort_order",
                        table_idx,
                    ),
                    row_count=len(rows_payload),
                    col_count=len(columns_payload),
                )

                self.session.add(table)

                await self.session.flush()

                # ------------------------------------------------
                # Columns
                # ------------------------------------------------

                for col_idx, col_data in enumerate(columns_payload):

                    column = DocumentColumn(
                        table_id=table.id,
                        name=(col_data.get("name") or f"Column {col_idx + 1}"),
                        col_type=(col_data.get("col_type") or "text"),
                        width=(col_data.get("width") or 150),
                        alignment=(col_data.get("alignment") or "left"),
                        format_mask=col_data.get("format_mask"),
                        sort_order=col_data.get(
                            "sort_order",
                            col_idx,
                        ),
                    )

                    self.session.add(column)

                # ------------------------------------------------
                # Rows
                # ------------------------------------------------

                for row_idx, row_data in enumerate(rows_payload):

                    cell_data = row_data.get("cell_data") or {}

                    # --------------------------------------------
                    # Keep frontend/user values exactly as sent.
                    # --------------------------------------------

                    rows_for_totals.append({"cell_data": cell_data})

                    row = DocumentRow(
                        table_id=table.id,
                        item_id=row_data.get("item_id"),
                        position=row_data.get(
                            "position",
                            row_idx,
                        ),
                        cell_data=cell_data,
                    )

                    self.session.add(row)

            # ----------------------------------------------------
            # 8. Calculate totals
            # ----------------------------------------------------

            calculation_settings = (doc.metadata_json or {}).get(
                "calculation_settings", {}
            )

            if doc.discount_type == "percentage":
                discount_input = Decimal(
                    str(
                        calculation_settings.get(
                            "discount_rate",
                            0,
                        )
                    )
                )
            else:
                discount_input = Decimal(str(doc.discount_amount or 0))

            totals = calculate_document_totals(
                rows_for_totals,
                discount_amount=discount_input,
                discount_type=doc.discount_type,
                paid_amount=doc.paid_amount,
                calculation_settings=calculation_settings,
            )

            for key, value in totals.items():

                setattr(
                    doc,
                    key,
                    value,
                )

        # --------------------------------------------------------
        # 9. Save document
        # --------------------------------------------------------

        await self.repo.update(doc)

        # --------------------------------------------------------
        # 10. Flush changes
        # --------------------------------------------------------

        await self.session.flush()

        # --------------------------------------------------------
        # 11. Clear SQLAlchemy cache
        # --------------------------------------------------------

        self.session.expire_all()

        # --------------------------------------------------------
        # 12. Reload fresh document
        # --------------------------------------------------------

        return await self.get_document(
            user_id,
            document_id,
        )

    # ============================================================
    # DUPLICATE DOCUMENT
    # ============================================================

    async def duplicate_document(
        self,
        user_id: str,
        document_id: str,
    ) -> Optional[Document]:

        original = await self.get_document(
            user_id,
            document_id,
        )

        if not original:
            return None

        data = DocumentCreate(
            document_type=original.document_type,
            title=f"Copy of {original.title}",
            client_id=original.client_id,
        )

        new_doc = await self.create_document(
            user_id,
            data,
        )

        return new_doc

    # ============================================================
    # PIN
    # ============================================================

    async def toggle_pin(
        self,
        user_id: str,
        document_id: str,
    ) -> Optional[Document]:

        doc = await self.repo.get_by_id(
            document_id,
            user_id=user_id,
        )

        if not doc:
            return None

        doc.is_pinned = not doc.is_pinned

        await self.repo.update(doc)

        self.session.expire_all()

        return await self.get_document(
            user_id,
            document_id,
        )

    # ============================================================
    # ARCHIVE
    # ============================================================

    async def toggle_archive(
        self,
        user_id: str,
        document_id: str,
    ) -> Optional[Document]:

        doc = await self.repo.get_by_id(
            document_id,
            user_id=user_id,
        )

        if not doc:
            return None

        doc.is_archived = not doc.is_archived

        await self.repo.update(doc)

        self.session.expire_all()

        return await self.get_document(
            user_id,
            document_id,
        )

    # ============================================================
    # ADD INVENTORY ITEMS TO DOCUMENT
    # ============================================================

    async def add_items_to_document(
        self,
        user_id: str,
        document_id: str,
        item_ids: list[str],
        quantities: dict[str, int] | None = None,
    ) -> Optional[Document]:

        # ---------------------------------------------------------
        # 1. LOAD DOCUMENT
        # ---------------------------------------------------------
        result = await self.session.execute(
            select(Document).where(
                Document.id == document_id,
                Document.user_id == user_id,
                Document.deleted_at.is_(None),
            )
        )

        doc = result.scalar_one_or_none()

        if not doc:
            return None

        # Item List documents do not calculate financial totals.
        is_item_list = doc.document_type == "Item List"

        # ---------------------------------------------------------
        # 2. LOAD SELECTED INVENTORY ITEMS
        # ---------------------------------------------------------
        items: list[Item] = []

        for item_id in item_ids:
            result = await self.session.execute(
                select(Item).where(
                    Item.id == item_id,
                    Item.user_id == user_id,
                )
            )

            item = result.scalar_one_or_none()

            if item:
                items.append(item)

        if not items:
            return None

        # ---------------------------------------------------------
        # 3. GET DOCUMENT TABLE
        # ---------------------------------------------------------
        table_result = await self.session.execute(
            select(DocumentTable)
            .where(DocumentTable.document_id == document_id)
            .order_by(DocumentTable.sort_order.asc())
        )

        table = table_result.scalars().first()

        if not table:
            table = DocumentTable(
                document_id=doc.id,
                name="Item Details",
                sort_order=0,
                row_count=0,
                col_count=5,
            )

            self.session.add(table)
            await self.session.flush()

        # ---------------------------------------------------------
        # 4. GET EXISTING COLUMNS
        # ---------------------------------------------------------
        columns_result = await self.session.execute(
            select(DocumentColumn)
            .where(DocumentColumn.table_id == table.id)
            .order_by(DocumentColumn.sort_order.asc())
        )

        columns = columns_result.scalars().all()

        # Create default columns only when the table has none.
        if not columns:
            default_columns = [
                ("S.No", "number", 60, "center"),
                ("Item / Description", "text", 250, "left"),
                ("Quantity", "number", 90, "right"),
                ("Rate", "currency", 120, "right"),
                ("Amount", "currency", 140, "right"),
            ]

            for idx, (name, col_type, width, alignment) in enumerate(default_columns):
                self.session.add(
                    DocumentColumn(
                        table_id=table.id,
                        name=name,
                        col_type=col_type,
                        width=width,
                        alignment=alignment,
                        sort_order=idx,
                    )
                )

            await self.session.flush()

        # ---------------------------------------------------------
        # 5. LOAD EXISTING ROWS
        # ---------------------------------------------------------
        rows_result = await self.session.execute(
            select(DocumentRow)
            .where(
                DocumentRow.table_id == table.id,
                DocumentRow.deleted_at.is_(None),
            )
            .order_by(DocumentRow.position.asc())
        )

        existing_rows = rows_result.scalars().all()

        # ---------------------------------------------------------
        # 6. REMOVE EMPTY PLACEHOLDER ROWS
        # ---------------------------------------------------------
        for row in existing_rows:
            cell_data = row.cell_data or {}

            description = str(cell_data.get("Item / Description", "")).strip()

            quantity = cell_data.get("Quantity")
            rate = cell_data.get("Rate")
            amount = cell_data.get("Amount")

            is_placeholder = (
                row.item_id is None
                and not description
                and (rate in (None, "", 0) or str(rate) == "0")
                and (amount in (None, "", 0) or str(amount) == "0")
            )

            if is_placeholder:
                await self.session.delete(row)

        await self.session.flush()

        # ---------------------------------------------------------
        # 7. RELOAD REAL EXISTING ROWS
        # ---------------------------------------------------------
        rows_result = await self.session.execute(
            select(DocumentRow)
            .where(
                DocumentRow.table_id == table.id,
                DocumentRow.deleted_at.is_(None),
            )
            .order_by(DocumentRow.position.asc())
        )

        existing_rows = rows_result.scalars().all()

        # ---------------------------------------------------------
        # 8. EXISTING ROWS FOR CALCULATION
        # ---------------------------------------------------------
        calculation_rows: list[dict] = []

        for row in existing_rows:
            cell_data = row.cell_data or {}

            if not cell_data:
                continue

            calculation_rows.append(
                {
                    "cell_data": {
                        "Quantity": cell_data.get("Quantity", 0),
                        "Rate": cell_data.get("Rate", 0),
                        "Tax": cell_data.get("Tax", 0),
                        "Amount": cell_data.get("Amount", 0),
                    }
                }
            )

        # ---------------------------------------------------------
        # 9. NEXT ROW POSITION
        # ---------------------------------------------------------
        next_position = 0

        if existing_rows:
            next_position = max(int(row.position or 0) for row in existing_rows) + 1

        # ---------------------------------------------------------
        # 10. ADD NEW ITEMS
        # ---------------------------------------------------------
        new_rows_for_calculation: list[dict] = []

        for item in items:

            requested_quantity = 1

            if quantities:
                requested_quantity = quantities.get(
                    str(item.id),
                    1,
                )

            try:
                invoice_quantity = Decimal(str(requested_quantity))
            except (TypeError, ValueError):
                invoice_quantity = Decimal("1")

            if invoice_quantity <= 0:
                invoice_quantity = Decimal("1")

            try:
                rate = Decimal(str(item.rate or 0))
            except (TypeError, ValueError):
                rate = Decimal("0")

            try:
                item_tax_rate = Decimal(str(item.tax_rate or 0))
            except (TypeError, ValueError):
                item_tax_rate = Decimal("0")

            amount = (invoice_quantity * rate).quantize(
                Decimal("0.01"),
                rounding=ROUND_HALF_UP,
            )

            cell_data = {
                "S.No": next_position + 1,
                "Item / Description": item.name or "",
                "Quantity": float(invoice_quantity),
                "Rate": float(rate),
                "Amount": float(amount),
                "Tax": float(item_tax_rate),
            }

            new_row = DocumentRow(
                table_id=table.id,
                item_id=item.id,
                position=next_position,
                cell_data=cell_data,
            )

            self.session.add(new_row)

            if not is_item_list:
                item.reserved = Decimal(str(item.reserved or 0)) + invoice_quantity

            new_rows_for_calculation.append(
                {
                    "cell_data": {
                        "Quantity": invoice_quantity,
                        "Rate": rate,
                        "Tax": item_tax_rate,
                        "Amount": amount,
                    }
                }
            )

            next_position += 1

        await self.session.flush()

        calculation_rows.extend(new_rows_for_calculation)

        # ---------------------------------------------------------
        # 11. CALCULATION SETTINGS SNAPSHOT
        # ---------------------------------------------------------
        metadata = doc.metadata_json or {}

        if isinstance(metadata, dict):
            calculation_settings = (
                metadata.get(
                    "calculation_settings",
                    {},
                )
                or {}
            )
        else:
            calculation_settings = {}

        # ---------------------------------------------------------
        # 12. CALCULATE TOTALS
        # ---------------------------------------------------------
        if is_item_list:

            doc.subtotal = Decimal("0")
            doc.discount_amount = Decimal("0")
            doc.tax_amount = Decimal("0")
            doc.total_amount = Decimal("0")
            doc.paid_amount = Decimal("0")
            doc.balance_amount = Decimal("0")

        else:

            # IMPORTANT:
            # For percentage discount, metadata contains the RATE.
            # doc.discount_amount contains the calculated MONEY value.
            if doc.discount_type == "percentage":
                discount_input = Decimal(
                    str(
                        calculation_settings.get(
                            "discount_rate",
                            0,
                        )
                    )
                )
            else:
                discount_input = Decimal(str(doc.discount_amount or 0))

            totals = calculate_document_totals(
                calculation_rows,
                discount_amount=discount_input,
                discount_type=doc.discount_type,
                paid_amount=doc.paid_amount,
                calculation_settings=calculation_settings,
            )

            doc.subtotal = totals["subtotal"]
            doc.discount_amount = totals["discount_amount"]
            doc.tax_amount = totals["tax_amount"]
            doc.total_amount = totals["total_amount"]
            doc.paid_amount = totals["paid_amount"]
            doc.balance_amount = totals["balance_amount"]

        # ---------------------------------------------------------
        # 13. UPDATE TABLE ROW COUNT
        # ---------------------------------------------------------
        row_count_result = await self.session.execute(
            select(func.count(DocumentRow.id)).where(
                DocumentRow.table_id == table.id,
                DocumentRow.deleted_at.is_(None),
            )
        )

        table.row_count = row_count_result.scalar() or 0

        # ---------------------------------------------------------
        # 14. UPDATE TIMESTAMP
        # ---------------------------------------------------------
        doc.updated_at = datetime.utcnow()

        # ---------------------------------------------------------
        # 15. SAVE
        # ---------------------------------------------------------
        await self.session.flush()

        # ---------------------------------------------------------
        # 16. RETURN FRESH DOCUMENT
        # ---------------------------------------------------------
        self.session.expire_all()

        return await self.get_document(
            user_id,
            document_id,
        )

    # ============================================================
    # DELETE DOCUMENT
    # ============================================================

    async def delete_document(
        self,
        user_id: str,
        document_id: str,
    ) -> bool:

        return await self.repo.soft_delete(
            document_id,
            user_id=user_id,
        )

    # ============================================================
    # RECYCLE BIN
    # ============================================================

    async def list_deleted_documents(
        self,
        user_id: str,
        skip: int = 0,
        limit: int = 50,
    ) -> List[Document]:

        return await self.repo.list_deleted_documents(
            user_id=user_id,
            skip=skip,
            limit=limit,
        )

    # ============================================================
    # RESTORE DOCUMENT
    # ============================================================

    async def restore_document(
        self,
        user_id: str,
        document_id: str,
    ) -> Optional[Document]:

        doc = await self.repo.get_deleted_document(
            document_id=document_id,
            user_id=user_id,
        )

        if not doc:
            return None

        await self.repo.restore_document(doc)

        self.session.expire_all()

        return await self.repo.get_with_details(
            document_id=document_id,
            user_id=user_id,
        )

    # ============================================================
    # PERMANENTLY DELETE DOCUMENT
    # ============================================================

    async def permanently_delete_document(
        self,
        user_id: str,
        document_id: str,
    ) -> bool:

        doc = await self.repo.get_deleted_document(
            document_id=document_id,
            user_id=user_id,
        )

        if not doc:
            return False

        await self.repo.permanently_delete_document(doc)

        return True
