import { api } from './api';
import { Item } from '../types/item';

export const itemService = {
  async listItems(search?: string, category_id?: string): Promise<Item[]> {
    const res = await api.get('/items', { params: { search, category_id } });
    return res.data;
  },

  async createItem(data: Partial<Item>): Promise<Item> {
    const res = await api.post('/items', data);
    return res.data;
  },

  async updateItem(id: string, data: Partial<Item>): Promise<Item> {
    const res = await api.put(`/items/${id}`, data);
    return res.data;
  },

  async deleteItem(id: string): Promise<void> {
    await api.delete(`/items/${id}`);
  },

  async bulkDeleteItems(item_ids: string[]): Promise<number> {
    const res = await api.post('/items/bulk-delete', { item_ids });
    return res.data.deleted_count;
  }
};
