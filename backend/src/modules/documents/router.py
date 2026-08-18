from typing import List, Optional
from fastapi import APIRouter, HTTPException, Query, status
from src.dependencies import CurrentUserDep, DBSessionDep
from src.modules.documents.schemas import DocumentCreate, DocumentResponse, DocumentUpdate
from src.modules.documents.service import DocumentService
from src.modules.users.service import UserService

router = APIRouter(prefix="/documents", tags=["Documents"])


@router.get("", response_model=List[DocumentResponse])
async def list_documents(
    current_user: CurrentUserDep,
    session: DBSessionDep,
    document_type: Optional[str] = Query(None),
    search: Optional[str] = Query(None),
    is_archived: bool = Query(False),
    skip: int = Query(0, ge=0),
    limit: int = Query(50, ge=1, le=100),
):
    user_service = UserService(session)
    user = await user_service.get_or_create_user(current_user)
    service = DocumentService(session)
    return await service.list_documents(
        user.id,
        document_type=document_type,
        search=search,
        is_archived=is_archived,
        skip=skip,
        limit=limit,
    )


@router.post("", response_model=DocumentResponse, status_code=status.HTTP_201_CREATED)
async def create_document(
    data: DocumentCreate,
    current_user: CurrentUserDep,
    session: DBSessionDep,
):
    user_service = UserService(session)
    user = await user_service.get_or_create_user(current_user)
    service = DocumentService(session)
    return await service.create_document(user.id, data)


@router.get("/{document_id}", response_model=DocumentResponse)
async def get_document(
    document_id: str,
    current_user: CurrentUserDep,
    session: DBSessionDep,
):
    user_service = UserService(session)
    user = await user_service.get_or_create_user(current_user)
    service = DocumentService(session)
    doc = await service.get_document(user.id, document_id)
    if not doc:
        raise HTTPException(status_code=404, detail="Document section not found")
    return doc


@router.put("/{document_id}", response_model=DocumentResponse)
async def update_document(
    document_id: str,
    data: DocumentUpdate,
    current_user: CurrentUserDep,
    session: DBSessionDep,
):
    user_service = UserService(session)
    user = await user_service.get_or_create_user(current_user)
    service = DocumentService(session)
    updated = await service.update_document(user.id, document_id, data)
    if not updated:
        raise HTTPException(status_code=404, detail="Document section not found")
    return updated


@router.post("/{document_id}/duplicate", response_model=DocumentResponse)
async def duplicate_document(
    document_id: str,
    current_user: CurrentUserDep,
    session: DBSessionDep,
):
    user_service = UserService(session)
    user = await user_service.get_or_create_user(current_user)
    service = DocumentService(session)
    new_doc = await service.duplicate_document(user.id, document_id)
    if not new_doc:
        raise HTTPException(status_code=404, detail="Original document not found")
    return new_doc


@router.put("/{document_id}/pin", response_model=DocumentResponse)
async def toggle_pin(
    document_id: str,
    current_user: CurrentUserDep,
    session: DBSessionDep,
):
    user_service = UserService(session)
    user = await user_service.get_or_create_user(current_user)
    service = DocumentService(session)
    updated = await service.toggle_pin(user.id, document_id)
    if not updated:
        raise HTTPException(status_code=404, detail="Document section not found")
    return updated


@router.put("/{document_id}/archive", response_model=DocumentResponse)
async def toggle_archive(
    document_id: str,
    current_user: CurrentUserDep,
    session: DBSessionDep,
):
    user_service = UserService(session)
    user = await user_service.get_or_create_user(current_user)
    service = DocumentService(session)
    updated = await service.toggle_archive(user.id, document_id)
    if not updated:
        raise HTTPException(status_code=404, detail="Document section not found")
    return updated


@router.delete("/{document_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_document(
    document_id: str,
    current_user: CurrentUserDep,
    session: DBSessionDep,
):
    user_service = UserService(session)
    user = await user_service.get_or_create_user(current_user)
    service = DocumentService(session)
    success = await service.delete_document(user.id, document_id)
    if not success:
        raise HTTPException(status_code=404, detail="Document section not found")
    return None
