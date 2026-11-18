from typing import Annotated, List, Optional

from fastapi import APIRouter, Depends, HTTPException, Query, status

from src.dependencies import (
    BusinessContext,
    DBSessionDep,
    require_permission,
)
from src.modules.clients.schemas import ClientCreate, ClientResponse, ClientUpdate
from src.modules.clients.service import ClientService

router = APIRouter(prefix="/clients", tags=["Clients"])


@router.get("", response_model=List[ClientResponse])
async def list_clients(
    context: Annotated[
        BusinessContext,
        Depends(require_permission("clients", "view")),
    ],
    session: DBSessionDep,
    search: Optional[str] = Query(None),
    skip: int = Query(0, ge=0),
    limit: int = Query(50, ge=1, le=100),
):
    service = ClientService(session)
    return await service.list_clients(
        context.owner_user_id,
        search=search,
        skip=skip,
        limit=limit,
    )


@router.get("/search", response_model=List[ClientResponse])
async def search_clients(
    context: Annotated[
        BusinessContext,
        Depends(require_permission("clients", "view")),
    ],
    session: DBSessionDep,
    q: str = Query(..., min_length=1),
    limit: int = Query(10, ge=1, le=50),
):
    service = ClientService(session)
    return await service.list_clients(
        context.owner_user_id,
        search=q,
        limit=limit,
    )


@router.post("", response_model=ClientResponse, status_code=status.HTTP_201_CREATED)
async def create_client(
    data: ClientCreate,
    context: Annotated[
        BusinessContext,
        Depends(require_permission("clients", "create")),
    ],
    session: DBSessionDep,
):
    service = ClientService(session)
    return await service.create_client(context.owner_user_id, data)


@router.get("/{client_id}", response_model=ClientResponse)
async def get_client(
    client_id: str,
    context: Annotated[
        BusinessContext,
        Depends(require_permission("clients", "view")),
    ],
    session: DBSessionDep,
):
    service = ClientService(session)
    client = await service.get_client(context.owner_user_id, client_id)

    if not client:
        raise HTTPException(status_code=404, detail="Client not found")

    return client


@router.put("/{client_id}", response_model=ClientResponse)
async def update_client(
    client_id: str,
    data: ClientUpdate,
    context: Annotated[
        BusinessContext,
        Depends(require_permission("clients", "edit")),
    ],
    session: DBSessionDep,
):
    service = ClientService(session)
    updated = await service.update_client(
        context.owner_user_id,
        client_id,
        data,
    )

    if not updated:
        raise HTTPException(status_code=404, detail="Client not found")

    return updated


@router.delete("/{client_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_client(
    client_id: str,
    context: Annotated[
        BusinessContext,
        Depends(require_permission("clients", "delete")),
    ],
    session: DBSessionDep,
):
    # if context.role != "owner":
    #     raise HTTPException(
    #         status_code=status.HTTP_403_FORBIDDEN,
    #         detail="Only business owners can delete clients.",
    #     )

    service = ClientService(session)
    success = await service.delete_client(
        context.owner_user_id,
        client_id,
    )

    if not success:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Client not found",
        )

    return None
