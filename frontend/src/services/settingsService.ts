import { api } from './api';
import { BusinessProfile } from '../types/settings';

export const settingsService = {
  async getBusinessProfile(): Promise<BusinessProfile> {
    const res = await api.get('/settings/business-profile');
    return res.data;
  },

  async updateBusinessProfile(
    data: Partial<BusinessProfile>
  ): Promise<BusinessProfile> {
    const res = await api.put('/settings/business-profile', data);
    return res.data;
  },
};