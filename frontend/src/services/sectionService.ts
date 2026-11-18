import { api } from './api';

export interface SectionItem {
  id: string;
  item_id: string;
  sort_order: number;
  quantity: number;
}

export interface Section {
  id: string;
  user_id: string;
  name: string;
  description?: string | null;
  is_active: boolean;
  created_at: string;
  updated_at: string;
  items: SectionItem[];
}

export interface CreateSectionData {
  name: string;
  description?: string | null;
  item_ids: string[];
}

export interface UpdateSectionData {
  name?: string;
  description?: string | null;
  item_ids?: string[];
}

export const sectionService = {
  async listSections(): Promise<Section[]> {
    const response = await api.get<Section[]>('/sections');
    return response.data;
  },

  async getSection(sectionId: string): Promise<Section> {
    const response = await api.get<Section>(
      `/sections/${sectionId}`
    );

    return response.data;
  },

  async createSection(
    data: CreateSectionData
  ): Promise<Section> {
    const response = await api.post<Section>(
      '/sections',
      {
        name: data.name.trim(),
        description: data.description?.trim() || null,
        item_ids: data.item_ids,
      }
    );

    return response.data;
  },

  async updateSection(
    sectionId: string,
    data: UpdateSectionData
  ): Promise<Section> {
    const response = await api.put<Section>(
      `/sections/${sectionId}`,
      {
        ...(data.name !== undefined && {
          name: data.name.trim(),
        }),

        ...(data.description !== undefined && {
          description: data.description?.trim() || null,
        }),

        ...(data.item_ids !== undefined && {
          item_ids: data.item_ids,
        }),
      }
    );

    return response.data;
  },

  async deleteSection(
    sectionId: string
  ): Promise<void> {
    await api.delete(`/sections/${sectionId}`);
  },
};