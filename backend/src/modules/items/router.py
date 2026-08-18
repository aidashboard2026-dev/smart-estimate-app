from typing import List, Optional
from fastapi import APIRouter, HTTPException, Query, status
from pydantic import BaseModel
from src.dependencies import CurrentUserDep, DBSessionDep
from src.modules.items.schemas import ItemCreate, ItemResponse, ItemUpdate
from src.modules.items.service import ItemService
from src.modules.users.service import UserService

router = APIRouter(prefix="/items", tags=["Items"])


class BulkDeleteRequest(BaseModel):
    item_ids: List[str]


@router.get("", response_model=List[ItemResponse])
async def list_items(
    current_user: CurrentUserDep,
    session: DBSessionDep,
    search: Optional[str] = Query(None),
    category_id: Optional[str] = Query(None),
    skip: int = Query(0, ge=0),
    limit: int = Query(50, ge=1, le=100),
):
    user_service = UserService(session)
    user = await user_service.get_or_create_user(current_user)
    service = ItemService(session)
    return await service.list_items(user.id, search=search, category_id=category_id, skip=skip, limit=limit)


@router.post("", response_model=ItemResponse, status_code=status.HTTP_201_CREATED)
async def create_item(
    data: ItemCreate,
    current_user: CurrentUserDep,
    session: DBSessionDep,
):
    user_service = UserService(session)
    user = await user_service.get_or_create_user(current_user)
    service = ItemService(session)
    return await service.create_item(user.id, data)


@router.get("/{item_id}", response_model=ItemResponse)
async def get_item(
    item_id: str,
    current_user: CurrentUserDep,
    session: DBSessionDep,
):
    user_service = UserService(session)
    user = await user_service.get_or_create_user(current_user)
    service = ItemService(session)
    item = await service.get_item(user.id, item_id)
    if not item:
        raise HTTPException(status_code=404, detail="Item not found")
    return item


@router.put("/{item_id}", response_model=ItemResponse)
async def update_item(
    item_id: str,
    data: ItemUpdate,
    current_user: CurrentUserDep,
    session: DBSessionDep,
):
    user_service = UserService(session)
    user = await user_service.get_or_create_user(current_user)
    service = ItemService(session)
    updated = await service.update_item(user.id, item_id, data)
    if not updated:
        raise HTTPException(status_code=404, detail="Item not found")
    return updated


@router.delete("/{item_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_item(
    item_id: str,
    current_user: CurrentUserDep,
    session: DBSessionDep,
):
    user_service = UserService(session)
    user = await user_service.get_or_create_user(current_user)
    service = ItemService(session)
    success = await service.delete_item(user.id, item_id)
    if not success:
        raise HTTPException(status_code=404, detail="Item not found")
    return None


@router.post("/bulk-delete", status_code=status.HTTP_200_OK)
async def bulk_delete_items(
    body: BulkDeleteRequest,
    current_user: CurrentUserDep,
    session: DBSessionDep,
):
    user_service = UserService(session)
    user = await user_service.get_or_create_user(current_user)
    service = ItemService(session)
    count = await service.bulk_delete_items(user.id, body.item_ids)
    return {"deleted_count": count}
