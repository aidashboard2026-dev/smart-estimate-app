import { api } from './api';

export const aiService = {
  async chat(messages: { role: string; content: string }[], document_id?: string) {
    const res = await api.post('/ai/chat', { messages, document_id });
    return res.data;
  },

  async reviewDocument(document_id: string) {
    const res = await api.post('/ai/review', { document_id });
    return res.data;
  }
};
