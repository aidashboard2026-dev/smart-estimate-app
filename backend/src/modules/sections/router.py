from typing import Annotated, List
from fastapi import (
    APIRouter,
    Depends,
    HTTPException,
    status,
)

from src.dependencies import (
    BusinessContext,
    DBSessionDep,
    require_permission,
)
from src.modules.sections.schemas import (
    SectionCreate,
    SectionUpdate,
    SectionResponse,
)
from src.modules.sections.service import SectionService

router = APIRouter(
    prefix="/sections",
    tags=["Sections"],
)


@router.get(
    "",
    response_model=List[SectionResponse],
)
async def list_sections(
    context: Annotated[
        BusinessContext,
        Depends(require_permission("sections", "view")),
    ],
    session: DBSessionDep,
):
    service = SectionService(session)

    return await service.list_sections(context.owner_user_id)


@router.get(
    "/{section_id}",
    response_model=SectionResponse,
)
async def get_section(
    section_id: str,
    context: Annotated[
        BusinessContext,
        Depends(require_permission("sections", "view")),
    ],
    session: DBSessionDep,
):
    service = SectionService(session)

    section = await service.get_section(
        context.owner_user_id,
        section_id,
    )

    if not section:
        raise HTTPException(
            status_code=404,
            detail="Section not found.",
        )

    return section


@router.post(
    "",
    response_model=SectionResponse,
    status_code=status.HTTP_201_CREATED,
)
async def create_section(
    data: SectionCreate,
    context: Annotated[
        BusinessContext,
        Depends(require_permission("sections", "create")),
    ],
    session: DBSessionDep,
):
    service = SectionService(session)

    try:
        return await service.create_section(
            context.owner_user_id,
            data,
        )
    except ValueError as exc:
        raise HTTPException(
            status_code=400,
            detail=str(exc),
        )


@router.put(
    "/{section_id}",
    response_model=SectionResponse,
)
async def update_section(
    section_id: str,
    data: SectionUpdate,
    context: Annotated[
        BusinessContext,
        Depends(require_permission("sections", "edit")),
    ],
    session: DBSessionDep,
):
    service = SectionService(session)

    try:
        section = await service.update_section(
            context.owner_user_id,
            section_id,
            data,
        )
    except ValueError as exc:
        raise HTTPException(
            status_code=400,
            detail=str(exc),
        )

    if not section:
        raise HTTPException(
            status_code=404,
            detail="Section not found.",
        )

    return section


@router.delete(
    "/{section_id}",
    status_code=status.HTTP_204_NO_CONTENT,
)
async def delete_section(
    section_id: str,
    context: Annotated[
        BusinessContext,
        Depends(require_permission("sections", "delete")),
    ],
    session: DBSessionDep,
):
    service = SectionService(session)

    deleted = await service.delete_section(
        context.owner_user_id,
        section_id,
    )

    if not deleted:
        raise HTTPException(
            status_code=404,
            detail="Section not found.",
        )

    return None
