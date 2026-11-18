import { api } from './api';
import {
  BusinessMembership,
  BusinessContext,
  InviteMemberRequest,
} from '../types/membership';

export const memberService = {
  async getMyBusinessContext(): Promise<BusinessContext> {
    const res = await api.get('/members/me');
    return res.data;
  },

  async listMembers(): Promise<BusinessMembership[]> {
    const res = await api.get('/members/');
    return res.data;
  },

  async inviteMember(
    data: InviteMemberRequest
  ): Promise<BusinessMembership> {
    const res = await api.post('/members/invite', data);
    return res.data;
  },

  async updateStaffPermissions(
    membershipId: string,
    permissions: Record<string, Record<string, boolean>>
  ): Promise<{
    message: string;
    membership_id: string;
    permissions: Record<string, Record<string, boolean>>;
  }> {
    const res = await api.put(
      `/members/${membershipId}/permissions`,
      { permissions }
    );
    return res.data;
  },

  async revokeMember(membershipId: string): Promise<void> {
    await api.delete(`/members/${membershipId}`);
  },
};
