from typing import Annotated, List, Optional
import os
import uuid

from fastapi import (
    APIRouter,
    Depends,
    HTTPException,
    Query,
    UploadFile,
    File,
    status,
)

from src.config import settings
from src.dependencies import (
    BusinessContext,
    DBSessionDep,
    require_permission,
)
from src.modules.items.schemas import (
    ItemCreate,
    ItemResponse,
    ItemUpdate,
    BulkDeleteItems,
)
from src.modules.items.service import ItemService

router = APIRouter(
    prefix="/items",
    tags=["Items"],
)


@router.post("/upload-image")
async def upload_item_image(
    context: Annotated[
        BusinessContext,
        Depends(require_permission("items", "edit")),
    ],
    file: UploadFile = File(...),
):
    allowed_types = {
        "image/jpeg": ".jpg",
        "image/png": ".png",
        "image/webp": ".webp",
        "image/gif": ".gif",
    }

    if file.content_type not in allowed_types:
        raise HTTPException(
            status_code=400,
            detail="Only JPG, PNG, WEBP and GIF images are allowed.",
        )

    max_size = 5 * 1024 * 1024

    # Read only 5MB + 1 byte to enforce the size limit
    contents = await file.read(max_size + 1)

    if len(contents) > max_size:
        raise HTTPException(
            status_code=400,
            detail="Image size must be 5MB or less.",
        )

    # Verify actual image file signature
    detected_type = None

    if contents.startswith(b"\xff\xd8\xff"):
        detected_type = "image/jpeg"
    elif contents.startswith(b"\x89PNG\r\n\x1a\n"):
        detected_type = "image/png"
    elif contents.startswith((b"GIF87a", b"GIF89a")):
        detected_type = "image/gif"
    elif (
        len(contents) >= 12
        and contents.startswith(b"RIFF")
        and contents[8:12] == b"WEBP"
    ):
        detected_type = "image/webp"

    if detected_type != file.content_type:
        raise HTTPException(
            status_code=400,
            detail="Invalid image file content.",
        )

    extension = allowed_types[detected_type]
    filename = f"{uuid.uuid4()}{extension}"

    upload_dir = settings.STORAGE_LOCAL_DIR
    os.makedirs(upload_dir, exist_ok=True)

    file_path = os.path.join(upload_dir, filename)

    with open(file_path, "wb") as buffer:
        buffer.write(contents)

    return {
        "image_url": f"/uploads/{filename}",
        "filename": filename,
    }


@router.get("", response_model=List[ItemResponse])
async def list_items(
    context: Annotated[
        BusinessContext,
        Depends(require_permission("items", "view")),
    ],
    session: DBSessionDep,
    search: Optional[str] = Query(None),
    category_id: Optional[str] = Query(None),
    skip: int = Query(0, ge=0),
    limit: int = Query(50, ge=1, le=100),
):
    service = ItemService(session)

    return await service.list_items(
        context.owner_user_id,
        search=search,
        category_id=category_id,
        skip=skip,
        limit=limit,
    )


@router.post(
    "",
    response_model=ItemResponse,
    status_code=status.HTTP_201_CREATED,
)
async def create_item(
    data: ItemCreate,
    context: Annotated[
        BusinessContext,
        Depends(require_permission("items", "create")),
    ],
    session: DBSessionDep,
):
    service = ItemService(session)

    try:
        return await service.create_item(
            context.owner_user_id,
            data,
        )
    except ValueError as exc:
        raise HTTPException(
            status_code=400,
            detail=str(exc),
        )


@router.get("/{item_id}", response_model=ItemResponse)
async def get_item(
    item_id: str,
    context: Annotated[
        BusinessContext,
        Depends(require_permission("items", "view")),
    ],
    session: DBSessionDep,
):
    service = ItemService(session)

    item = await service.get_item(
        context.owner_user_id,
        item_id,
    )

    if not item:
        raise HTTPException(
            status_code=404,
            detail="Item not found",
        )

    return item


@router.put("/{item_id}", response_model=ItemResponse)
async def update_item(
    item_id: str,
    data: ItemUpdate,
    context: Annotated[
        BusinessContext,
        Depends(require_permission("items", "edit")),
    ],
    session: DBSessionDep,
):
    service = ItemService(session)

    try:
        updated = await service.update_item(
            context.owner_user_id,
            item_id,
            data,
        )
    except ValueError as exc:
        raise HTTPException(
            status_code=400,
            detail=str(exc),
        )

    if not updated:
        raise HTTPException(
            status_code=404,
            detail="Item not found",
        )

    return updated


@router.delete(
    "/{item_id}",
    status_code=status.HTTP_204_NO_CONTENT,
)
async def delete_item(
    item_id: str,
    context: Annotated[
        BusinessContext,
        Depends(require_permission("items", "delete")),
    ],
    session: DBSessionDep,
):
    # if context.role != "owner":
    #     raise HTTPException(
    #         status_code=status.HTTP_403_FORBIDDEN,
    #         detail="Only business owners can delete items.",
    #     )

    service = ItemService(session)

    success = await service.delete_item(
        context.owner_user_id,
        item_id,
    )

    if not success:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Item not found",
        )

    return None


@router.post("/bulk-delete", status_code=status.HTTP_200_OK)
async def bulk_delete_items(
    body: BulkDeleteItems,
    context: Annotated[
        BusinessContext,
        Depends(require_permission("items", "delete")),
    ],
    session: DBSessionDep,
):
    # if context.role != "owner":
    #     raise HTTPException(
    #         status_code=status.HTTP_403_FORBIDDEN,
    #         detail="Only business owners can bulk delete items.",
    #     )

    item_ids = [str(item_id) for item_id in body.item_ids]

    service = ItemService(session)

    count = await service.bulk_delete_items(
        context.owner_user_id,
        item_ids,
    )

    return {"deleted_count": count}
