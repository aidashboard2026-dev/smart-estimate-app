import { api } from './api';
import { Client } from '../types/client';

export const clientService = {
  async listClients(search?: string): Promise<Client[]> {
    const res = await api.get('/clients', {
      params: search ? { search } : undefined,
    });

    return res.data;
  },

  async createClient(data: Partial<Client>): Promise<Client> {
    const res = await api.post('/clients', data);
    return res.data;
  },

  async updateClient(
    id: string,
    data: Partial<Client>
  ): Promise<Client> {
    const res = await api.put(`/clients/${id}`, data);
    return res.data;
  },

  async deleteClient(id: string): Promise<void> {
    await api.delete(`/clients/${id}`);
  },
};
