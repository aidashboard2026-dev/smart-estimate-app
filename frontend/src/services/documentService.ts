import { api } from './api';
import { Document } from '../types/document';

export const documentService = {
  async listDocuments(
    type?: string,
    search?: string,
    archived = false
  ): Promise<Document[]> {
    const res = await api.get('/documents', {
      params: {
        document_type: type,
        search,
        is_archived: archived,
      },
    });

    return res.data;
  },

  async getDocument(id: string): Promise<Document> {
    const res = await api.get(`/documents/${id}`);
    return res.data;
  },

  async createDocument(
    document_type: string,
    title?: string,
    client_id?: string
  ): Promise<Document> {
    const res = await api.post('/documents', {
      document_type,
      title,
      client_id,
    });

    return res.data;
  },
  async updateDocumentClient(
    documentId: string,
    data: {
      client_id?: string | null;
      name: string;
      phone?: string;
      email?: string;
      gst_number?: string;
      address?: string;
    }
  ): Promise<Document> {
    const response = await api.put<Document>(
      `/documents/${documentId}/client`,
      data
    );

    return response.data;
  },
  async addItemsToDocument(
    documentId: string,
    itemIds: string[]
  ): Promise<Document> {
    const res = await api.post(
      `/documents/${documentId}/items`,
      { item_ids: itemIds }
    );

    console.log(
      '🔥 RAW ADD ITEMS API RESPONSE:',
      JSON.stringify(res.data, null, 2)
    );

    const apiRow =
      res.data?.tables?.[0]?.rows?.[0];

    console.log(
      '🔥 RAW API QUANTITY:',
      apiRow?.cell_data?.Quantity
    );

    console.log(
      '🔥 RAW API RATE:',
      apiRow?.cell_data?.Rate
    );

    console.log(
      '🔥 RAW API AMOUNT:',
      apiRow?.cell_data?.Amount
    );

    return res.data;
  },

  async updateDocument(
    id: string,
    data: Partial<Document>
  ): Promise<Document> {
    const res = await api.put(
      `/documents/${id}`,
      data
    );

    return res.data;
  },

  async duplicateDocument(id: string): Promise<Document> {
    const res = await api.post(
      `/documents/${id}/duplicate`
    );

    return res.data;
  },

  async togglePin(id: string): Promise<Document> {
    const res = await api.put(
      `/documents/${id}/pin`
    );

    return res.data;
  },

  async toggleArchive(id: string): Promise<Document> {
    const res = await api.put(
      `/documents/${id}/archive`
    );

    return res.data;
  },

  async deleteDocument(id: string): Promise<void> {
    await api.delete(`/documents/${id}`);
  },
};