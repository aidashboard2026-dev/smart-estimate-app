import { api } from './api';
import { BusinessProfile } from '../types/settings';

export const settingsService = {
  async getBusinessProfile(): Promise<BusinessProfile> {
    const res = await api.get('/business');
    return res.data;
  },

  async updateBusinessProfile(
    data: Partial<BusinessProfile>
  ): Promise<BusinessProfile> {
    const res = await api.put('/business', data);
    return res.data;
  },

  async uploadBusinessFile(file: File): Promise<{
    url: string;
    filename: string;
    content_type: string;
  }> {
    const formData = new FormData();
    formData.append('file', file);

    const res = await api.post('/business/upload', formData, {
      headers: {
        'Content-Type': undefined,
      },
    });

    return res.data;
  },
};

export const getBusinessFileUrl = (url?: string | null) => {
  if (!url) return '';

  if (url.startsWith('http://') || url.startsWith('https://')) {
    return url;
  }

  const apiBase = import.meta.env.VITE_API_URL || 'http://localhost:8000';

  return `${apiBase}${url}`;
};