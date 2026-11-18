from pathlib import Path

from sqlalchemy.ext.asyncio import AsyncSession

from src.config import settings
from src.modules.documents.service import DocumentService
from src.modules.business.service import BusinessService
from src.modules.pdf.generator import PDFGenerator


class PDFService:
    def __init__(self, session: AsyncSession):
        self.doc_service = DocumentService(session)
        self.biz_service = BusinessService(session)

    # ---------------------------------------------------------
    # Resolve uploaded branding files for WeasyPrint
    # ---------------------------------------------------------
    @staticmethod
    def resolve_upload_path(url: str | None):
        if not url:
            return None

        # Already an absolute URL
        if url.startswith("http://") or url.startswith("https://"):
            return url

        # Local uploaded file
        if url.startswith("/uploads/"):
            filename = url.replace("/uploads/", "", 1)

            file_path = (Path(settings.STORAGE_LOCAL_DIR) / filename).resolve()

            # Do not break PDF generation if the file was deleted
            if not file_path.exists():
                return None

            # WeasyPrint can reliably load file:// URIs
            return file_path.as_uri()

        return url

    async def generate_pdf(
        self,
        user_id: str,
        document_id: str,
    ) -> bytes:

        # ---------------------------------------------------------
        # Get document
        # ---------------------------------------------------------
        doc = await self.doc_service.get_document(
            user_id,
            document_id,
        )

        if not doc:
            raise ValueError("Document section not found")

        # ---------------------------------------------------------
        # Business / User settings
        # ---------------------------------------------------------
        biz = await self.biz_service.get_by_user(user_id)

        # ---------------------------------------------------------
        # Document metadata
        # ---------------------------------------------------------
        metadata = doc.metadata_json or {}

        sections = metadata.get("sections", {})

        # Default = visible
        show_business = sections.get("business", True)
        show_client = sections.get("client", True)
        show_logo = sections.get("logo", True)
        show_summary = sections.get("summary", True)
        show_terms = sections.get("terms", True)
        show_signature = sections.get("signature", True)

        # ---------------------------------------------------------
        # Document-specific client snapshot
        # ---------------------------------------------------------
        client_snapshot = metadata.get("client_snapshot")

        client_dict = None

        if client_snapshot:
            client_dict = {
                "id": client_snapshot.get("id"),
                "name": client_snapshot.get("name", ""),
                "address": client_snapshot.get("address", ""),
                "phone": client_snapshot.get("phone", ""),
                "email": client_snapshot.get("email", ""),
                "gst_number": client_snapshot.get("gst_number", ""),
            }

        else:
            # Backward compatibility for older documents
            client = doc.client

            if client:
                client_dict = {
                    "id": client.id,
                    "name": client.name,
                    "address": client.address,
                    "phone": client.phone,
                    "email": client.email,
                    "gst_number": client.gst_number,
                }

        # ---------------------------------------------------------
        # Terms and Conditions
        # ---------------------------------------------------------
        terms_conditions = metadata.get("terms_conditions") or doc.notes or ""

        # ---------------------------------------------------------
        # Signature
        # ---------------------------------------------------------
        signature_url = metadata.get("signature_url") or biz.signature_url

        # ---------------------------------------------------------
        # Document dictionary
        # ---------------------------------------------------------
        doc_dict = {
            "id": doc.id,
            "title": doc.title,
            "document_number": doc.document_number,
            "document_type": doc.document_type,
            "document_date": (str(doc.document_date) if doc.document_date else ""),
            "document_time": (str(doc.document_time) if doc.document_time else ""),
            "status": doc.status,
            "payment_status": doc.payment_status,
            # -----------------------------------------------------
            # Financial summary
            # -----------------------------------------------------
            "subtotal": float(doc.subtotal or 0),
            "discount_amount": float(doc.discount_amount or 0),
            "discount_type": doc.discount_type,
            "tax_amount": float(doc.tax_amount or 0),
            "total_amount": float(doc.total_amount or 0),
            "paid_amount": float(doc.paid_amount or 0),
            "balance_amount": float(doc.balance_amount or 0),
            "notes": doc.notes,
            # -----------------------------------------------------
            # Terms
            # -----------------------------------------------------
            "terms_conditions": terms_conditions,
            # -----------------------------------------------------
            # Signature
            # -----------------------------------------------------
            "signature_url": signature_url,
            # -----------------------------------------------------
            # Original metadata
            # -----------------------------------------------------
            "metadata_json": metadata,
            # -----------------------------------------------------
            # Section visibility
            # -----------------------------------------------------
            "sections": {
                "business": show_business,
                "client": show_client,
                "logo": show_logo,
                "summary": show_summary,
                "terms": show_terms,
                "signature": show_signature,
            },
            # -----------------------------------------------------
            # Document tables
            # -----------------------------------------------------
            "tables": [
                {
                    "id": t.id,
                    "name": t.name,
                    "columns": [
                        {
                            "id": c.id,
                            "name": c.name,
                            "col_type": c.col_type,
                            "alignment": c.alignment,
                            "width": c.width,
                            "format_mask": c.format_mask,
                        }
                        for c in t.columns
                    ],
                    "rows": [
                        {
                            "id": r.id,
                            "item_id": r.item_id,
                            "position": r.position,
                            "cell_data": r.cell_data or {},
                        }
                        for r in t.rows
                    ],
                }
                for t in doc.tables
            ],
        }

        # ---------------------------------------------------------
        # Business / User details from Settings
        # ---------------------------------------------------------
        biz_dict = {
            "business_name": biz.business_name,
            "address": biz.address,
            "phone": biz.phone,
            "email": biz.email,
            "gst_number": biz.gst_number,
            # -----------------------------------------------------
            # PDF Branding
            # -----------------------------------------------------
            "logo_url": self.resolve_upload_path(biz.logo_url),
            "signature_url": self.resolve_upload_path(biz.signature_url),
            "stamp_url": self.resolve_upload_path(biz.stamp_url),
            # ---------------------------------------------------------
            # PDF Content
            # ---------------------------------------------------------
            "description": biz.description,
            "terms_and_conditions": biz.terms_and_conditions,
            "payment_info": biz.payment_info or {},
            # -----------------------------------------------------
            # Business settings
            # -----------------------------------------------------
            "currency": biz.currency,
            "tax_defaults": biz.tax_defaults,
            "invoice_prefix": biz.invoice_prefix,
            "date_format": biz.date_format,
            "time_format": biz.time_format,
            "timezone": biz.timezone,
            "language": biz.language,
            "theme": biz.theme,
        }

        # ---------------------------------------------------------
        # Render HTML
        # ---------------------------------------------------------
        html = PDFGenerator.render_html(
            document_dict=doc_dict,
            business_dict=biz_dict,
            client_dict=client_dict,
        )

        # ---------------------------------------------------------
        # Generate PDF
        # ---------------------------------------------------------
        return PDFGenerator.generate_pdf_bytes(html)
