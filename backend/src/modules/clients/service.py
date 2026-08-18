from typing import List, Optional
from sqlalchemy.ext.asyncio import AsyncSession
from src.modules.clients.models import Client
from src.modules.clients.repository import ClientRepository
from src.modules.clients.schemas import ClientCreate, ClientUpdate


class ClientService:
    def __init__(self, session: AsyncSession):
        self.repo = ClientRepository(session)

    async def list_clients(self, user_id: str, search: Optional[str] = None, skip: int = 0, limit: int = 50) -> List[Client]:
        if search:
            return await self.repo.search_clients(user_id, search, limit=limit)
        return await self.repo.list_all(user_id=user_id, skip=skip, limit=limit)

    async def get_client(self, user_id: str, client_id: str) -> Optional[Client]:
        return await self.repo.get_by_id(client_id, user_id=user_id)

    async def create_client(self, user_id: str, data: ClientCreate) -> Client:
        client = Client(user_id=user_id, **data.model_dump())
        return await self.repo.create(client)

    async def update_client(self, user_id: str, client_id: str, data: ClientUpdate) -> Optional[Client]:
        client = await self.get_client(user_id, client_id)
        if not client:
            return None
        for key, val in data.model_dump(exclude_unset=True).items():
            if val is not None:
                setattr(client, key, val)
        return await self.repo.update(client)

    async def delete_client(self, user_id: str, client_id: str) -> bool:
        return await self.repo.soft_delete(client_id, user_id=user_id)
