from typing import Annotated, List, Optional

from fastapi import APIRouter, Depends, HTTPException, Query, status

from src.dependencies import (
    BusinessContext,
    BusinessContextDep,
    DBSessionDep,
    require_permission,
)
from src.modules.documents.service import DocumentService
from src.modules.documents.schemas import (
    DocumentCreate,
    DocumentResponse,
    DocumentUpdate,
    DocumentItemsAdd,
    DocumentClientUpdate,
)

router = APIRouter(
    prefix="/documents",
    tags=["Documents"],
)


@router.get("", response_model=List[DocumentResponse])
async def list_documents(
    session: DBSessionDep,
    context: BusinessContext = Depends(require_permission("documents", "view")),
    document_type: Optional[str] = Query(None),
    search: Optional[str] = Query(None),
    is_archived: bool = Query(False),
    skip: int = Query(0, ge=0),
    limit: int = Query(50, ge=1, le=100),
):
    service = DocumentService(session)

    return await service.list_documents(
        context.owner_user_id,
        document_type=document_type,
        search=search,
        is_archived=is_archived,
        skip=skip,
        limit=limit,
    )


@router.get(
    "/recycle-bin",
    response_model=List[DocumentResponse],
)
async def list_deleted_documents(
    session: DBSessionDep,
    context: BusinessContext = Depends(require_permission("documents", "delete")),
    skip: int = Query(0, ge=0),
    limit: int = Query(50, ge=1, le=100),
):
    service = DocumentService(session)

    return await service.list_deleted_documents(
        user_id=context.owner_user_id,
        skip=skip,
        limit=limit,
    )


@router.post(
    "",
    response_model=DocumentResponse,
    status_code=status.HTTP_201_CREATED,
)
async def create_document(
    session: DBSessionDep,
    data: DocumentCreate,
    context: BusinessContext = Depends(require_permission("documents", "create")),
):
    service = DocumentService(session)

    try:
        return await service.create_document(
            context.owner_user_id,
            data,
        )
    except ValueError as exc:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=str(exc),
        )


@router.put(
    "/{document_id}/client",
    response_model=DocumentResponse,
)
async def update_document_client(
    session: DBSessionDep,
    document_id: str,
    data: DocumentClientUpdate,
    context: BusinessContext = Depends(require_permission("documents", "edit")),
):
    service = DocumentService(session)

    try:
        document = await service.update_document_client(
            user_id=context.owner_user_id,
            document_id=document_id,
            client_id=data.client_id,
            name=data.name,
            phone=data.phone,
            email=data.email,
            gst_number=data.gst_number,
            address=data.address,
        )
    except ValueError as exc:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=str(exc),
        )

    if not document:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Document or client not found",
        )

    return document


@router.post(
    "/{document_id}/items",
    response_model=DocumentResponse,
)
async def add_items_to_document(
    session: DBSessionDep,
    document_id: str,
    data: DocumentItemsAdd,
    context: BusinessContext = Depends(require_permission("documents", "edit")),
):
    service = DocumentService(session)

    try:
        document = await service.add_items_to_document(
            context.owner_user_id,
            document_id,
            data.item_ids,
        )
    except ValueError as exc:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=str(exc),
        )

    if not document:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Document not found",
        )

    return document


@router.post(
    "/{document_id}/restore",
    response_model=DocumentResponse,
)
async def restore_document(
    session: DBSessionDep,
    document_id: str,
    context: BusinessContext = Depends(require_permission("documents", "delete")),
):
    service = DocumentService(session)

    document = await service.restore_document(
        user_id=context.owner_user_id,
        document_id=document_id,
    )

    if not document:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Deleted document not found",
        )

    return document


@router.get(
    "/{document_id}",
    response_model=DocumentResponse,
)
async def get_document(
    session: DBSessionDep,
    document_id: str,
    context: BusinessContext = Depends(require_permission("documents", "view")),
):
    service = DocumentService(session)

    document = await service.get_document(
        context.owner_user_id,
        document_id,
    )

    if not document:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Document not found",
        )

    return document


@router.put(
    "/{document_id}",
    response_model=DocumentResponse,
)
async def update_document(
    session: DBSessionDep,
    document_id: str,
    data: DocumentUpdate,
    context: BusinessContext = Depends(require_permission("documents", "edit")),
):
    service = DocumentService(session)

    try:
        updated = await service.update_document(
            context.owner_user_id,
            document_id,
            data,
        )
    except ValueError as exc:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=str(exc),
        )

    if not updated:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Document not found",
        )

    return updated


@router.post(
    "/{document_id}/duplicate",
    response_model=DocumentResponse,
)
async def duplicate_document(
    session: DBSessionDep,
    document_id: str,
    context: BusinessContext = Depends(require_permission("documents", "create")),
):
    service = DocumentService(session)

    new_document = await service.duplicate_document(
        context.owner_user_id,
        document_id,
    )

    if not new_document:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Original document not found",
        )

    return new_document


@router.put(
    "/{document_id}/pin",
    response_model=DocumentResponse,
)
async def toggle_pin(
    session: DBSessionDep,
    document_id: str,
    context: BusinessContext = Depends(require_permission("documents", "edit")),
):
    service = DocumentService(session)

    updated = await service.toggle_pin(
        context.owner_user_id,
        document_id,
    )

    if not updated:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Document not found",
        )

    return updated


@router.put(
    "/{document_id}/archive",
    response_model=DocumentResponse,
)
async def toggle_archive(
    session: DBSessionDep,
    document_id: str,
    context: BusinessContext = Depends(require_permission("documents", "edit")),
):
    service = DocumentService(session)

    updated = await service.toggle_archive(
        context.owner_user_id,
        document_id,
    )

    if not updated:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Document not found",
        )

    return updated


@router.delete(
    "/{document_id}/permanent",
    status_code=status.HTTP_204_NO_CONTENT,
)
async def permanently_delete_document(
    session: DBSessionDep,
    document_id: str,
    context: BusinessContextDep,
):
    if context.role != "owner" or context.actor_user_id != context.owner_user_id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Only business owners can permanently delete documents.",
        )

    service = DocumentService(session)

    success = await service.permanently_delete_document(
        user_id=context.owner_user_id,
        document_id=document_id,
    )

    if not success:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Deleted document not found",
        )

    return None
