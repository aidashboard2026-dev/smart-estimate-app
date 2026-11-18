export type BusinessRole = 'owner' | 'staff';

export type MembershipStatus =
  | 'pending'
  | 'active'
  | 'revoked'
  | 'expired';

export interface BusinessContext {
  actor_user_id: string;
  owner_user_id: string;
  role: BusinessRole;
  membership_id: string | null;
}

export interface BusinessMembership {
  id: string;
  owner_user_id: string;
  member_user_id: string | null;
  invited_email: string;
  role: BusinessRole;
  status: MembershipStatus;
  expires_at: string | null;
  created_at: string;
  updated_at: string;
  permissions?: Record<string, Record<string, boolean>>;
}

export interface InviteMemberRequest {
  email: string;
}