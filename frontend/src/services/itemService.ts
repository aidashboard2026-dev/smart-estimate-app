import { api } from './api';
import { Item } from '../types/item';

export const itemService = {
  async listItems(search?: string, category_id?: string): Promise<Item[]> {
    const res = await api.get('/items', { params: { search, category_id } });
    return res.data;
  },

//   async createItem(data: Partial<Item>): Promise<Item> {
//   const res = await api.post('/items', data);
//   return res.data;
// },

//   async getItem(id: string): Promise<Item> {
//     const res = await api.get(`/items/${id}`);
//     return res.data;
//   },

async uploadImage(file: File): Promise<string> {
  const formData = new FormData();
  formData.append('file', file);

  const res = await api.post('/items/upload-image', formData, {
    headers: {
      'Content-Type': 'multipart/form-data',
    },
  });

  return res.data.image_url;
},
async createItem(data: Partial<Item>): Promise<Item> {
  console.log('CREATE ITEM PAYLOAD:', data);

  try {
    const res = await api.post('/items', data);

    console.log('CREATE ITEM RESPONSE:', res.data);

    return res.data;
  } catch (error: any) {
    console.error('CREATE ITEM FAILED');
    console.error('Status:', error?.response?.status);
    console.error('Data:', error?.response?.data);
    console.error('Request:', error?.config?.data);

    throw error;
  }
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
