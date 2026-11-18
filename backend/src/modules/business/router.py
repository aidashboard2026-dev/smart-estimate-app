
from fastapi import APIRouter, UploadFile, File, HTTPException
from pathlib import Path
import uuid

from src.config import settings
from src.dependencies import BusinessContextDep, DBSessionDep
from src.modules.business.schemas import (
    BusinessProfileResponse,
    BusinessProfileUpdate,
)
from src.modules.business.service import BusinessService

router = APIRouter(prefix="/business", tags=["Business Profile"])


def ensure_owner(context):
    if context.role != "owner":
        raise HTTPException(
            status_code=403,
            detail="Only the business owner can manage business settings.",
        )


@router.get("", response_model=BusinessProfileResponse)
async def get_business_profile(
    context: BusinessContextDep,
    session: DBSessionDep,
):
    ensure_owner(context)
    service = BusinessService(session)
    return await service.get_by_user(context.owner_user_id)


@router.put("", response_model=BusinessProfileResponse)
async def update_business_profile(
    data: BusinessProfileUpdate,
    context: BusinessContextDep,
    session: DBSessionDep,
):
    ensure_owner(context)
    service = BusinessService(session)
    return await service.update_profile(context.owner_user_id, data)


@router.post("/upload")
async def upload_business_file(
    context: BusinessContextDep,
    file: UploadFile = File(...),
):
    ensure_owner(context)

    if not file.filename:
        raise HTTPException(
            status_code=400,
            detail="No file selected",
        )

    allowed_types = {
        "image/png",
        "image/jpeg",
        "image/jpg",
        "image/webp",
    }

    if file.content_type not in allowed_types:
        raise HTTPException(
            status_code=400,
            detail="Only PNG, JPG, JPEG and WEBP images are allowed",
        )

    content = await file.read()
    max_size = 5 * 1024 * 1024

    if len(content) > max_size:
        raise HTTPException(
            status_code=400,
            detail="File size must be less than 5 MB",
        )

    # Validate actual image signature
    valid_signatures = (
        content.startswith(b"\x89PNG\r\n\x1a\n"),
        content.startswith(b"\xff\xd8\xff"),
        content.startswith(b"RIFF") and content[8:12] == b"WEBP",
    )

    if not any(valid_signatures):
        raise HTTPException(
            status_code=400,
            detail="Invalid image file.",
        )

    extension_map = {
        "image/png": ".png",
        "image/jpeg": ".jpg",
        "image/jpg": ".jpg",
        "image/webp": ".webp",
    }

    upload_dir = Path(settings.STORAGE_LOCAL_DIR)
    upload_dir.mkdir(parents=True, exist_ok=True)

    filename = f"{uuid.uuid4().hex}{extension_map[file.content_type]}"
    file_path = upload_dir / filename
    file_path.write_bytes(content)

    return {
        "url": f"/uploads/{filename}",
        "filename": filename,
        "content_type": file.content_type,
    }
