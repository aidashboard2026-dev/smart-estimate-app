from typing import Annotated, List
from fastapi import APIRouter, Depends, HTTPException, status
from src.dependencies import (
    BusinessContext,
    BusinessContextDep,
    DBSessionDep,
    require_permission,
)
from src.modules.categories.schemas import (
    CategoryCreate,
    CategoryResponse,
    CategoryUpdate,
)
from src.modules.categories.service import CategoryService


router = APIRouter(prefix="/categories", tags=["Categories"])


@router.get("", response_model=List[CategoryResponse])
async def list_categories(
    context: Annotated[
        BusinessContext,
        Depends(require_permission("categories", "view")),
    ],
    session: DBSessionDep,
):
    service = CategoryService(session)

    return await service.list_categories(
        context.owner_user_id,
    )


@router.post(
    "",
    response_model=CategoryResponse,
    status_code=status.HTTP_201_CREATED,
)
async def create_category(
    data: CategoryCreate,
    context: Annotated[
        BusinessContext,
        Depends(require_permission("categories", "create")),
    ],
    session: DBSessionDep,
):
    service = CategoryService(session)

    return await service.create_category(
        context.owner_user_id,
        data,
    )


@router.get("/{category_id}", response_model=CategoryResponse)
async def get_category(
    category_id: str,
    context: Annotated[
        BusinessContext,
        Depends(require_permission("categories", "view")),
    ],
    session: DBSessionDep,
):
    service = CategoryService(session)

    category = await service.get_category(
        context.owner_user_id,
        category_id,
    )

    if not category:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Category not found",
        )

    return category


@router.put("/{category_id}", response_model=CategoryResponse)
async def update_category(
    category_id: str,
    data: CategoryUpdate,
    context: Annotated[
        BusinessContext,
        Depends(require_permission("categories", "edit")),
    ],
    session: DBSessionDep,
):
    service = CategoryService(session)

    category = await service.update_category(
        context.owner_user_id,
        category_id,
        data,
    )

    if not category:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Category not found",
        )

    return category


@router.delete(
    "/{category_id}",
    status_code=status.HTTP_204_NO_CONTENT,
)
async def delete_category(
    category_id: str,
    context: Annotated[
        BusinessContext,
        Depends(require_permission("categories", "delete")),
    ],
    session: DBSessionDep,
):
    if context.role != "owner":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Only business owners can delete categories.",
        )

    service = CategoryService(session)

    success = await service.delete_category(
        context.owner_user_id,
        category_id,
    )

    if not success:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Category not found",
        )

    return None
