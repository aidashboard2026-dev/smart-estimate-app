import { api } from './api';

export const pdfService = {
  async generatePdf(document_id: string): Promise<Blob> {
    const res = await api.post('/pdf/generate', { document_id }, { responseType: 'blob' });
    return res.data;
  }
};
