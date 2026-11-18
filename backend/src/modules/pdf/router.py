import hashlib
import hmac
from typing import Any, Annotated
from fastapi import APIRouter, Depends, HTTPException, Response
from pydantic import BaseModel
from src.dependencies import (
    BusinessContext,
    BusinessContextDep,
    DBSessionDep,
    require_permission,
)
from src.modules.pdf.service import PDFService
from src.modules.users.service import UserService

router = APIRouter(prefix="/pdf", tags=["PDF Generation"])


class PDFGenerateRequest(BaseModel):
    document_id: str


@router.post("/generate")
async def generate_pdf(
    body: PDFGenerateRequest,
    context: Annotated[
        BusinessContext,
        Depends(require_permission("documents", "view")),
    ],
    session: DBSessionDep,
):
    service = PDFService(session)

    try:
        pdf_bytes = await service.generate_pdf(
            context.owner_user_id,
            body.document_id,
        )

        return Response(
            content=pdf_bytes,
            media_type="application/pdf",
            headers={
                "Content-Disposition": (
                    f"inline; filename=document_{body.document_id}.pdf"
                )
            },
        )

    except ValueError as e:
        raise HTTPException(status_code=404, detail=str(e))

    except RuntimeError as e:
        raise HTTPException(status_code=500, detail=str(e))