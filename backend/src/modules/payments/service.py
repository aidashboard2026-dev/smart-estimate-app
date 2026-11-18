from typing import List
from sqlalchemy.ext.asyncio import AsyncSession
from src.modules.payments.models import Payment
from src.modules.payments.repository import PaymentRepository
from src.modules.payments.schemas import PaymentCreate
from src.modules.documents.repository import DocumentRepository


class PaymentService:
    def __init__(self, session: AsyncSession):
        self.repo = PaymentRepository(session)
        self.doc_repo = DocumentRepository(session)

    async def list_payments(self, user_id: str, document_id: str) -> List[Payment]:
        return await self.repo.list_by_document(document_id, user_id)

    async def record_payment(
        self,
        owner_user_id: str,
        actor_user_id: str,
        document_id: str,
        data: PaymentCreate,
    ) -> Payment:
    
        # Verify document belongs to the business owner
        doc = await self.doc_repo.get_by_id(
            document_id,
            user_id=owner_user_id,
        )
    
        if not doc:
            raise ValueError("Document not found")
    
        # Create payment with owner and actual actor IDs
        payment = Payment(
            document_id=document_id,
            user_id=owner_user_id,
            created_by_user_id=actor_user_id,
            **data.model_dump(),
        )
    
        payment = await self.repo.create(payment)
    
        # Update document payment totals
        all_payments = await self.repo.list_by_document(
            document_id,
            owner_user_id,
        )
    
        total_paid = sum(p.amount for p in all_payments)
    
        doc.paid_amount = total_paid
        doc.balance_amount = max(
            0,
            doc.total_amount - total_paid,
        )
    
        if doc.balance_amount <= 0 and total_paid > 0:
            doc.payment_status = "Paid"
        elif total_paid > 0:
            doc.payment_status = "Partially Paid"
        else:
            doc.payment_status = "Unpaid"
    
        await self.doc_repo.update(doc)
    
        return payment