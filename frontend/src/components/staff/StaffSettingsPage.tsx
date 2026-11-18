
import React, { useCallback, useEffect, useState } from 'react';
import { User, Mail, Save, RefreshCw, Loader2, ShieldCheck } from 'lucide-react';
import { toast } from 'sonner';
import { api } from '../../services/api';

interface UserProfile {
  id: string;
  email: string;
  display_name: string | null;
  avatar_url: string | null;
  firebase_uid: string;
  is_active: boolean;
  created_at: string;
}

export const StaffSettingsPage: React.FC = () => {
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [displayName, setDisplayName] = useState('');
  const [avatarUrl, setAvatarUrl] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const loadProfile = useCallback(async () => {
    try {
      setLoading(true);

      const response = await api.get<UserProfile>('/users/me');

      setProfile(response.data);
      setDisplayName(response.data.display_name || '');
      setAvatarUrl(response.data.avatar_url || '');
    } catch (error: any) {
      toast.error(
        error.response?.data?.detail || 'Failed to load profile'
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadProfile();
  }, [loadProfile]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!displayName.trim()) {
      toast.error('Display name is required');
      return;
    }

    try {
      setSaving(true);

      const response = await api.put<UserProfile>('/users/me', {
        display_name: displayName.trim(),
        avatar_url: avatarUrl.trim() || null,
      });

      setProfile(response.data);
      setDisplayName(response.data.display_name || '');
      setAvatarUrl(response.data.avatar_url || '');

      toast.success('Profile updated successfully');
    } catch (error: any) {
      toast.error(
        error.response?.data?.detail || 'Failed to update profile'
      );
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex-1 flex items-center justify-center bg-slate-950">
        <Loader2 className="w-7 h-7 animate-spin text-indigo-400" />
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="flex-1 flex items-center justify-center bg-slate-950 p-6">
        <div className="text-center">
          <p className="text-slate-300 mb-4">
            Unable to load your profile.
          </p>
          <button
            type="button"
            onClick={() => void loadProfile()}
            className="px-4 py-2 rounded-lg bg-indigo-600 text-white"
          >
            Try Again
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 overflow-y-auto bg-slate-950 p-4 md:p-8">
      <div className="max-w-3xl mx-auto space-y-6">

        <div>
          <div className="flex items-center gap-2">
            <User className="w-6 h-6 text-indigo-400" />
            <h1 className="text-2xl font-bold text-white">
              Staff Settings
            </h1>
          </div>
          <p className="text-sm text-slate-400 mt-1">
            Manage your personal account information.
          </p>
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-xl p-5">
          <div className="flex items-center gap-4">
            {avatarUrl ? (
              <img
                src={avatarUrl}
                alt="Profile"
                className="w-16 h-16 rounded-full object-cover border border-slate-700"
              />
            ) : (
              <div className="w-16 h-16 rounded-full bg-indigo-600/20 flex items-center justify-center">
                <User className="w-8 h-8 text-indigo-400" />
              </div>
            )}

            <div>
              <h2 className="text-lg font-semibold text-white">
                {displayName || 'Staff Member'}
              </h2>
              <p className="text-sm text-slate-400">
                Staff Account
              </p>
              <div className="flex items-center gap-1 mt-1 text-xs text-emerald-400">
                <ShieldCheck className="w-3.5 h-3.5" />
                Account Active
              </div>
            </div>
          </div>
        </div>

        <form
          onSubmit={(e) => void handleSave(e)}
          className="bg-slate-900 border border-slate-800 rounded-xl p-5 space-y-5"
        >
          <div>
            <h2 className="text-base font-semibold text-white">
              Personal Profile
            </h2>
            <p className="text-xs text-slate-400 mt-1">
              Update your personal profile information.
            </p>
          </div>

          <div>
            <label className="block text-sm text-slate-300 mb-2">
              Display Name
            </label>
            <input
              type="text"
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              placeholder="Enter your name"
              maxLength={100}
              required
              className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2.5 text-sm text-white outline-none focus:border-indigo-500"
            />
          </div>

          <div>
            <label className="block text-sm text-slate-300 mb-2">
              Email Address
            </label>
            <div className="relative">
              <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
              <input
                type="email"
                value={profile.email}
                readOnly
                className="w-full bg-slate-950/60 border border-slate-800 rounded-lg pl-10 pr-3 py-2.5 text-sm text-slate-400 cursor-not-allowed"
              />
            </div>
            <p className="text-xs text-slate-500 mt-1">
              Email is managed through your sign-in account.
            </p>
          </div>

          <div>
            <label className="block text-sm text-slate-300 mb-2">
              Profile Image URL
            </label>
            <input
              type="url"
              value={avatarUrl}
              onChange={(e) => setAvatarUrl(e.target.value)}
              placeholder="https://example.com/profile.jpg"
              className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2.5 text-sm text-white outline-none focus:border-indigo-500"
            />
          </div>

          <div className="flex justify-end pt-3 border-t border-slate-800">
            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-medium disabled:opacity-50"
            >
              {saving ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Save className="w-4 h-4" />
              )}
              {saving ? 'Saving...' : 'Save Profile'}
            </button>
          </div>
        </form>

        <div className="bg-slate-900 border border-slate-800 rounded-xl p-5">
          <h2 className="text-base font-semibold text-white">
            Account Information
          </h2>

          <div className="mt-4 space-y-3 text-sm">
            <div className="flex justify-between gap-3">
              <span className="text-slate-400">Account Status</span>
              <span className={profile.is_active ? 'text-emerald-400' : 'text-rose-400'}>
                {profile.is_active ? 'Active' : 'Inactive'}
              </span>
            </div>

            <div className="flex justify-between gap-3">
              <span className="text-slate-400">Created Date</span>
              <span className="text-slate-300">
                {new Date(profile.created_at).toLocaleDateString()}
              </span>
            </div>
          </div>
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-xl p-5">
          <h2 className="text-base font-semibold text-white">
            Security Features
          </h2>
          <p className="text-sm text-slate-400 mt-2">
            Password management, two-step verification and active session
            management are not yet connected to this page.
          </p>
        </div>

      </div>
    </div>
  );
};

export default StaffSettingsPage;
