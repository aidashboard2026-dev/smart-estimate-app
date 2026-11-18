import { api } from './api';

export interface AuditLog {
  id: string;
  user_id: string;
  action: string;
  entity_type: string;
  entity_id: string | null;
  changes: Record<string, unknown> | null;
  ip_address: string | null;
  created_at: string;
}

export interface AuditLogResponse {
  total: number;
  limit: number;
  offset: number;
  items: AuditLog[];
}

export interface AuditLogParams {
  limit?: number;
  offset?: number;
  action?: string;
}

export const auditService = {
  async listAuditLogs(
    params: AuditLogParams = {}
  ): Promise<AuditLogResponse> {
    const res = await api.get('/audit-logs/', { params });
    return res.data;
  },
};
