from sqlalchemy.ext.asyncio import AsyncSession
from src.modules.documents.service import DocumentService
from src.modules.business.service import BusinessService
from src.modules.pdf.generator import PDFGenerator


class PDFService:
    def __init__(self, session: AsyncSession):
        self.doc_service = DocumentService(session)
        self.biz_service = BusinessService(session)

    async def generate_pdf(self, user_id: str, document_id: str) -> bytes:
        doc = await self.doc_service.get_document(user_id, document_id)
        if not doc:
            raise ValueError("Document section not found")

        biz = await self.biz_service.get_by_user(user_id)
        client = doc.client

        # Convert ORM models to dictionary
        doc_dict = {
            "title": doc.title,
            "document_number": doc.document_number,
            "document_type": doc.document_type,
            "document_date": str(doc.document_date) if doc.document_date else "",
            "payment_status": doc.payment_status,
            "subtotal": float(doc.subtotal),
            "discount_amount": float(doc.discount_amount),
            "tax_amount": float(doc.tax_amount),
            "total_amount": float(doc.total_amount),
            "paid_amount": float(doc.paid_amount),
            "balance_amount": float(doc.balance_amount),
            "notes": doc.notes,
            "tables": [
                {
                    "name": t.name,
                    "columns": [{"name": c.name, "alignment": c.alignment, "width": c.width} for c in t.columns],
                    "rows": [{"cell_data": r.cell_data} for r in t.rows]
                }
                for t in doc.tables
            ]
        }

        biz_dict = {
            "business_name": biz.business_name,
            "address": biz.address,
            "phone": biz.phone,
            "email": biz.email,
            "gst_number": biz.gst_number,
            "logo_url": biz.logo_url,
            "currency": biz.currency
        }

        client_dict = {
            "name": client.name,
            "address": client.address,
            "phone": client.phone,
            "email": client.email,
            "gst_number": client.gst_number
        } if client else None

        html = PDFGenerator.render_html(doc_dict, biz_dict, client_dict)
        return PDFGenerator.generate_pdf_bytes(html)
