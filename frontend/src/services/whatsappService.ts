
import { api } from './api';

export interface WhatsAppConnection {
  id: string;
  business_name: string | null;
  display_phone_number: string | null;
  status: string;
  is_active: boolean;
}

export interface WhatsAppSendMessageResponse {
  status: string;
  message_id: string;
  recipient_wa_id: string | null;
}

export const whatsappService = {
  async listConnections(): Promise<WhatsAppConnection[]> {
    const response = await api.get<WhatsAppConnection[]>(
      '/whatsapp/connections'
    );

    return response.data;
  },

  async sendTextMessage(
    connectionId: string,
    recipientPhone: string,
    message: string
  ): Promise<WhatsAppSendMessageResponse> {
    const response = await api.post<WhatsAppSendMessageResponse>(
      `/whatsapp/connections/${encodeURIComponent(connectionId)}/messages`,
      {
        recipient_phone: recipientPhone,
        message,
      }
    );

    return response.data;
  },

  async sendImageMessage(
    connectionId: string,
    recipientPhone: string,
    imageFile: File,
    caption: string
  ): Promise<WhatsAppSendMessageResponse> {
    const formData = new FormData();

    formData.append('recipient_phone', recipientPhone.trim());
    formData.append('caption', caption);
    formData.append('image', imageFile, imageFile.name);

    const response = await api.post<WhatsAppSendMessageResponse>(
      `/whatsapp/connections/${encodeURIComponent(connectionId)}/image`,
      formData
    );

    return response.data;
  },
};
