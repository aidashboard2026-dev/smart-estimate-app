
import React, { useCallback, useEffect, useState } from 'react';
import {
  Users,
  UserPlus,
  RefreshCw,
  Mail,
  ShieldCheck,
  Clock,
  XCircle,
  Loader2,
  Pencil,
  Save,
  X,
} from 'lucide-react';
import { toast } from 'sonner';
import { memberService } from '../../services/memberService';
import { useAuthStore } from '../../stores/authStore';
import type { BusinessMembership } from '../../types/membership';

type StaffPermissions = Record<string, Record<string, boolean>>;

const DEFAULT_PERMISSIONS: StaffPermissions = {
  dashboard: { view: false },
  documents: { view: false, create: false, edit: false, delete: false },
  clients: { view: false, create: false, edit: false, delete: false },
  items: { view: false, create: false, edit: false, delete: false },
  sections: { view: false, create: false, edit: false, delete: false },
  categories: { view: false, create: false, edit: false, delete: false },
  payments: { view: false, record: false },
  whatsapp: { view: false, send: false },
  ai: { use: false },
};

const MODULE_LABELS: Record<string, string> = {
  dashboard: 'Dashboard',
  documents: 'Documents',
  clients: 'Clients',
  items: 'Items',
  sections: 'Sections',
  categories: 'Categories',
  payments: 'Payments',
  whatsapp: 'WhatsApp',
  ai: 'AI Assistant',
};

const ACTION_LABELS: Record<string, string> = {
  view: 'View',
  create: 'Create',
  edit: 'Edit',
  delete: 'Delete',
  record: 'Record',
  send: 'Send',
  use: 'Use',
};

export const StaffManagementPage: React.FC = () => {
  const { businessContext } = useAuthStore();

  const [members, setMembers] = useState<BusinessMembership[]>([]);
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(true);
  const [inviting, setInviting] = useState(false);
  const [revokingId, setRevokingId] = useState<string | null>(null);
  const [revokeTarget, setRevokeTarget] =
    useState<BusinessMembership | null>(null);
  const [editingMember, setEditingMember] =
    useState<BusinessMembership | null>(null);

  const [editPermissions, setEditPermissions] =
    useState<StaffPermissions>(DEFAULT_PERMISSIONS);

  const [savingPermissions, setSavingPermissions] = useState(false);


  const loadMembers = useCallback(async () => {
    try {
      setLoading(true);
      const data = await memberService.listMembers();
      setMembers(Array.isArray(data) ? data : []);
    } catch (error: any) {
      toast.error(
        error.response?.data?.detail || 'Failed to load staff members'
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (businessContext?.role === 'owner') {
      void loadMembers();
    } else {
      setLoading(false);
    }
  }, [businessContext?.role, loadMembers]);

  const handleInvite = async (e: React.FormEvent) => {
    e.preventDefault();

    const normalizedEmail = email.trim().toLowerCase();

    if (!normalizedEmail) {
      toast.error('Please enter an email address');
      return;
    }

    try {
      setInviting(true);

      await memberService.inviteMember({
        email: normalizedEmail,
      });

      toast.success('Staff invitation sent successfully');
      setEmail('');
      await loadMembers();
    } catch (error: any) {
      toast.error(
        error.response?.data?.detail || 'Failed to send invitation'
      );
    } finally {
      setInviting(false);
    }
  };

  const handleRevoke = async () => {
    if (!revokeTarget) return;

    try {
      setRevokingId(revokeTarget.id);

      await memberService.revokeMember(revokeTarget.id);

      toast.success('Staff access revoked successfully');

      setRevokeTarget(null);
      await loadMembers();
    } catch (error: any) {
      toast.error(
        error.response?.data?.detail || 'Failed to revoke staff access'
      );
    } finally {
      setRevokingId(null);
    }
  };

  const openPermissionsEditor = (member: BusinessMembership) => {
    const current = member.permissions || {};
    const merged: StaffPermissions = {};

    Object.entries(DEFAULT_PERMISSIONS).forEach(([module, actions]) => {
      merged[module] = {};

      Object.entries(actions).forEach(([action, defaultValue]) => {
        merged[module][action] =
          current[module]?.[action] ?? defaultValue;
      });
    });

    setEditPermissions(merged);
    setEditingMember(member);
  };

  const togglePermission = (module: string, action: string) => {
    setEditPermissions((previous) => ({
      ...previous,
      [module]: {
        ...previous[module],
        [action]: !previous[module]?.[action],
      },
    }));
  };

  const handleSavePermissions = async () => {
    if (!editingMember) return;

    try {
      setSavingPermissions(true);

      await memberService.updateStaffPermissions(
        editingMember.id,
        editPermissions
      );

      toast.success('Staff permissions updated successfully');
      setEditingMember(null);
      await loadMembers();
    } catch (error: any) {
      toast.error(
        error.response?.data?.detail ||
        'Failed to update staff permissions'
      );
    } finally {
      setSavingPermissions(false);
    }
  };

  if (businessContext?.role !== 'owner') {
    return (
      <div className="flex-1 flex items-center justify-center p-6">
        <div className="text-center">
          <ShieldCheck className="w-12 h-12 text-rose-400 mx-auto mb-3" />
          <h2 className="text-lg font-semibold text-white">
            Access Restricted
          </h2>
          <p className="text-sm text-slate-400 mt-2">
            Only business owners can manage staff members.
          </p>
        </div>
      </div>
    );
  }

  const activeMembers = members.filter(
    (member) => member.status === 'active'
  );

  const pendingMembers = members.filter(
    (member) => member.status === 'pending'
  );

  return (
    <div className="flex-1 overflow-y-auto bg-slate-950 p-4 md:p-8">
      <div className="max-w-5xl mx-auto space-y-6">

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <Users className="w-6 h-6 text-indigo-400" />
              <h1 className="text-2xl font-bold text-white">
                Staff Management
              </h1>
            </div>
            <p className="text-sm text-slate-400 mt-1">
              Invite and manage your business staff members.
            </p>
          </div>

          <button
            type="button"
            onClick={() => void loadMembers()}
            disabled={loading}
            className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-lg border border-slate-700 text-slate-300 hover:bg-slate-800 disabled:opacity-50"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
            Refresh
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-5">
            <div className="flex items-center justify-between">
              <span className="text-sm text-slate-400">Active Staff</span>
              <ShieldCheck className="w-5 h-5 text-emerald-400" />
            </div>
            <p className="text-3xl font-bold text-white mt-3">
              {activeMembers.length}
            </p>
          </div>

          <div className="bg-slate-900 border border-slate-800 rounded-xl p-5">
            <div className="flex items-center justify-between">
              <span className="text-sm text-slate-400">Pending Invitations</span>
              <Clock className="w-5 h-5 text-amber-400" />
            </div>
            <p className="text-3xl font-bold text-white mt-3">
              {pendingMembers.length}
            </p>
          </div>
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-xl p-5">
          <h2 className="text-base font-semibold text-white flex items-center gap-2 mb-4">
            <UserPlus className="w-5 h-5 text-indigo-400" />
            Invite Staff Member
          </h2>

          <form
            onSubmit={(e) => void handleInvite(e)}
            className="flex flex-col sm:flex-row gap-3"
          >
            <div className="relative flex-1">
              <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Enter staff email address"
                className="w-full bg-slate-950 border border-slate-700 rounded-lg pl-10 pr-3 py-2.5 text-sm text-white outline-none focus:border-indigo-500"
              />
            </div>

            <button
              type="submit"
              disabled={inviting}
              className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-medium disabled:opacity-50"
            >
              {inviting ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <UserPlus className="w-4 h-4" />
              )}
              {inviting ? 'Sending...' : 'Send Invitation'}
            </button>
          </form>
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden">
          <div className="p-5 border-b border-slate-800">
            <h2 className="font-semibold text-white">
              Staff Members & Invitations
            </h2>
          </div>

          {loading ? (
            <div className="p-10 flex justify-center">
              <Loader2 className="w-6 h-6 text-indigo-400 animate-spin" />
            </div>
          ) : members.length === 0 ? (
            <div className="p-10 text-center text-sm text-slate-400">
              No staff members or invitations found.
            </div>
          ) : (
            <div className="divide-y divide-slate-800">
              {members.map((member) => (
                <div
                  key={member.id}
                  className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-white break-all">
                      {member.invited_email}
                    </p>
                    <p className="text-xs text-slate-500 mt-1">
                      Role: {member.role} · Created:{' '}
                      {new Date(member.created_at).toLocaleDateString()}
                    </p>
                  </div>

                  <div className="flex items-center gap-3">
                    <span
                      className={`text-xs px-2.5 py-1 rounded-full ${member.status === 'active'
                        ? 'bg-emerald-500/10 text-emerald-400'
                        : member.status === 'pending'
                          ? 'bg-amber-500/10 text-amber-400'
                          : 'bg-slate-700 text-slate-300'
                        }`}
                    >
                      {member.status}
                    </span>

                    {member.status === 'active' && member.role === 'staff' && (
                      <button
                        type="button"
                        onClick={() => openPermissionsEditor(member)}
                        className="inline-flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-medium text-indigo-300 border border-indigo-500/30 hover:bg-indigo-500/10"
                      >
                        <Pencil className="w-3.5 h-3.5" />
                        Edit Permissions
                      </button>
                    )}

                    {(member.status === 'active' ||
                      member.status === 'pending') && (
                        <button
                          type="button"
                          onClick={() => setRevokeTarget(member)}
                          disabled={revokingId === member.id}
                          title="Revoke access"
                          className="p-2 rounded-lg text-rose-400 hover:bg-rose-500/10 disabled:opacity-50"
                        >
                          {revokingId === member.id ? (
                            <Loader2 className="w-4 h-4 animate-spin" />
                          ) : (
                            <XCircle className="w-4 h-4" />
                          )}
                        </button>
                      )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
        {editingMember && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4">
            <div className="w-full max-w-2xl max-h-[90vh] overflow-y-auto bg-slate-900 border border-slate-700 rounded-2xl shadow-2xl">

              <div className="sticky top-0 z-10 flex items-center justify-between p-5 bg-slate-900 border-b border-slate-800">
                <div>
                  <h2 className="text-lg font-semibold text-white">
                    Edit Staff Permissions
                  </h2>
                  <p className="text-xs text-slate-400 mt-1">
                    {editingMember.invited_email}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => setEditingMember(null)}
                  disabled={savingPermissions}
                  className="p-2 rounded-lg text-slate-400 hover:bg-slate-800"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="p-5 space-y-4">
                <p className="text-sm text-slate-400">
                  Select the permissions this staff member is allowed to use.
                  Unchecked permissions are denied.
                </p>

                {Object.entries(editPermissions).map(([module, actions]) => (
                  <div
                    key={module}
                    className="border border-slate-800 rounded-xl p-4"
                  >
                    <h3 className="text-sm font-semibold text-white mb-3">
                      {MODULE_LABELS[module] || module}
                    </h3>

                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                      {Object.entries(actions).map(([action, enabled]) => (
                        <label
                          key={action}
                          className="flex items-center gap-2 text-sm text-slate-300 cursor-pointer"
                        >
                          <input
                            type="checkbox"
                            checked={enabled}
                            onChange={() => togglePermission(module, action)}
                            className="w-4 h-4 accent-indigo-500"
                          />
                          {ACTION_LABELS[action] || action}
                        </label>
                      ))}
                    </div>
                  </div>
                ))}
              </div>

              <div className="sticky bottom-0 flex flex-col-reverse sm:flex-row justify-end gap-3 p-5 bg-slate-900 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setEditingMember(null)}
                  disabled={savingPermissions}
                  className="px-4 py-2.5 rounded-lg border border-slate-700 text-slate-300 hover:bg-slate-800"
                >
                  Cancel
                </button>

                <button
                  type="button"
                  onClick={() => void handleSavePermissions()}
                  disabled={savingPermissions}
                  className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white font-medium disabled:opacity-50"
                >
                  {savingPermissions ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <Save className="w-4 h-4" />
                  )}
                  {savingPermissions ? 'Saving...' : 'Save Permissions'}
                </button>
              </div>

            </div>
          </div>
        )}


        {revokeTarget && (
          <div
            className="fixed inset-0 z-[60] flex items-center justify-center bg-black/70 backdrop-blur-sm p-4"
            onClick={() => {
              if (!revokingId) setRevokeTarget(null);
            }}
          >
            <div
              role="dialog"
              aria-modal="true"
              aria-labelledby="revoke-modal-title"
              className="w-full max-w-md bg-slate-900 border border-slate-700 rounded-2xl shadow-2xl overflow-hidden"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="p-6">
                <div className="flex items-start gap-4">
                  <div className="flex-shrink-0 w-12 h-12 rounded-full bg-rose-500/10 flex items-center justify-center">
                    <XCircle className="w-6 h-6 text-rose-400" />
                  </div>

                  <div className="flex-1">
                    <h2
                      id="revoke-modal-title"
                      className="text-lg font-semibold text-white"
                    >
                      Revoke Staff Access?
                    </h2>
                    <p className="text-sm text-slate-400 mt-2">
                      Are you sure you want to revoke access for this staff
                      member?
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => setRevokeTarget(null)}
                    disabled={!!revokingId}
                    className="p-1 rounded-lg text-slate-400 hover:bg-slate-800 disabled:opacity-50"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>

                <div className="mt-5 p-4 rounded-xl bg-slate-800/70 border border-slate-700">
                  <p className="text-sm font-medium text-white break-all">
                    {revokeTarget.invited_email}
                  </p>
                  <p className="text-xs text-slate-400 mt-1">
                    Staff · {revokeTarget.status}
                  </p>
                </div>

                <p className="text-xs text-rose-300 mt-4">
                  This staff member will lose access to your business
                  workspace.
                </p>
              </div>

              <div className="flex justify-end gap-3 p-5 border-t border-slate-800 bg-slate-950/40">
                <button
                  type="button"
                  onClick={() => setRevokeTarget(null)}
                  disabled={!!revokingId}
                  className="px-4 py-2.5 rounded-lg border border-slate-700 text-slate-300 hover:bg-slate-800 disabled:opacity-50"
                >
                  Cancel
                </button>

                <button
                  type="button"
                  onClick={() => void handleRevoke()}
                  disabled={revokingId === revokeTarget.id}
                  className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-rose-600 hover:bg-rose-700 text-white font-medium disabled:opacity-50"
                >
                  {revokingId === revokeTarget.id ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <XCircle className="w-4 h-4" />
                  )}
                  {revokingId === revokeTarget.id
                    ? 'Revoking...'
                    : 'Revoke Access'}
                </button>
              </div>
            </div>
          </div>
        )}

      </div>
    </div>
  );
};

export default StaffManagementPage;
