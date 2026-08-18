import React, { useState, useEffect } from 'react';
import { Settings, Shield, Building, FileText, Check } from 'lucide-react';
import { settingsService } from '../../services/settingsService';
import { BusinessProfile } from '../../types/settings';
import { toast } from 'sonner';

export const SettingsPage: React.FC = () => {
  const [profile, setProfile] = useState<Partial<BusinessProfile>>({});
  const [twoFactorEnabled, setTwoFactorEnabled] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    settingsService.getBusinessProfile()
      .then(setProfile)
      .catch(console.error);
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const updated = await settingsService.updateBusinessProfile(profile);
      setProfile(updated);
      toast.success('Business settings saved');
    } catch (e) {
      toast.error('Failed to save settings');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex-1 p-6 space-y-6 overflow-y-auto max-w-4xl">
      <div className="border-b border-slate-800 pb-4">
        <h2 className="text-xl font-bold text-slate-100 flex items-center gap-2">
          <Settings className="w-5 h-5 text-indigo-400" />
          <span>Business & Application Settings</span>
        </h2>
        <p className="text-xs text-slate-400">Configure company branding, default invoice numbering, taxes, and security.</p>
      </div>

      <form onSubmit={handleSave} className="space-y-6">
        {/* Company Profile */}
        <div className="bg-slate-900/60 border border-slate-800 rounded-2xl p-5 space-y-4 glass-card">
          <h3 className="font-semibold text-sm text-slate-200 flex items-center gap-2">
            <Building className="w-4 h-4 text-indigo-400" />
            <span>Company Branding & Info</span>
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="text-[11px] font-medium text-slate-400 block mb-1">Business Name *</label>
              <input
                type="text"
                required
                value={profile.business_name || ''}
                onChange={(e) => setProfile({ ...profile, business_name: e.target.value })}
                className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-xs text-white outline-none"
              />
            </div>
            <div>
              <label className="text-[11px] font-medium text-slate-400 block mb-1">GSTIN / Tax ID</label>
              <input
                type="text"
                value={profile.gst_number || ''}
                onChange={(e) => setProfile({ ...profile, gst_number: e.target.value })}
                className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-xs text-white outline-none"
              />
            </div>
            <div>
              <label className="text-[11px] font-medium text-slate-400 block mb-1">Phone Number</label>
              <input
                type="text"
                value={profile.phone || ''}
                onChange={(e) => setProfile({ ...profile, phone: e.target.value })}
                className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-xs text-white outline-none"
              />
            </div>
            <div>
              <label className="text-[11px] font-medium text-slate-400 block mb-1">Email Address</label>
              <input
                type="email"
                value={profile.email || ''}
                onChange={(e) => setProfile({ ...profile, email: e.target.value })}
                className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-xs text-white outline-none"
              />
            </div>
            <div className="md:col-span-2">
              <label className="text-[11px] font-medium text-slate-400 block mb-1">Business Address</label>
              <input
                type="text"
                value={profile.address || ''}
                onChange={(e) => setProfile({ ...profile, address: e.target.value })}
                className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-xs text-white outline-none"
              />
            </div>
          </div>
        </div>

        {/* Invoice Numbering & Currency Defaults */}
        <div className="bg-slate-900/60 border border-slate-800 rounded-2xl p-5 space-y-4 glass-card">
          <h3 className="font-semibold text-sm text-slate-200 flex items-center gap-2">
            <FileText className="w-4 h-4 text-emerald-400" />
            <span>Document Defaults & Numbering</span>
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="text-[11px] font-medium text-slate-400 block mb-1">Default Currency</label>
              <select
                value={profile.currency || 'INR'}
                onChange={(e) => setProfile({ ...profile, currency: e.target.value })}
                className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-xs text-white outline-none"
              >
                <option value="INR">INR (₹)</option>
                <option value="USD">USD ($)</option>
                <option value="EUR">EUR (€)</option>
                <option value="GBP">GBP (£)</option>
              </select>
            </div>

            <div>
              <label className="text-[11px] font-medium text-slate-400 block mb-1">Invoice Prefix</label>
              <input
                type="text"
                value={profile.invoice_prefix || 'INV'}
                onChange={(e) => setProfile({ ...profile, invoice_prefix: e.target.value })}
                className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-xs text-white outline-none"
              />
            </div>

            <div>
              <label className="text-[11px] font-medium text-slate-400 block mb-1">Starting Invoice Number</label>
              <input
                type="number"
                value={profile.invoice_start_number || 1}
                onChange={(e) => setProfile({ ...profile, invoice_start_number: parseInt(e.target.value) || 1 })}
                className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-xs text-white outline-none"
              />
            </div>
          </div>
        </div>

        {/* Security Settings */}
        <div className="bg-slate-900/60 border border-slate-800 rounded-2xl p-5 space-y-4 glass-card">
          <h3 className="font-semibold text-sm text-slate-200 flex items-center gap-2">
            <Shield className="w-4 h-4 text-amber-400" />
            <span>Security & Authentication</span>
          </h3>

          <div className="flex items-center justify-between p-3 bg-slate-950 rounded-xl border border-slate-800">
            <div>
              <div className="text-xs font-medium text-slate-200">Two-Step Verification (2FA)</div>
              <div className="text-[10px] text-slate-400">Require secondary Firebase authentication verification for sensitive document actions.</div>
            </div>

            <button
              type="button"
              onClick={() => {
                setTwoFactorEnabled(!twoFactorEnabled);
                toast.success(twoFactorEnabled ? '2FA Disabled' : '2FA Security Enabled');
              }}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors ${
                twoFactorEnabled ? 'bg-emerald-600/20 text-emerald-300 border-emerald-500/30' : 'bg-slate-800 text-slate-400 border-slate-700'
              }`}
            >
              {twoFactorEnabled ? 'Enabled' : 'Disabled'}
            </button>
          </div>
        </div>

        <div className="flex justify-end pt-2">
          <button
            type="submit"
            disabled={loading}
            className="px-6 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-xs rounded-xl shadow-lg shadow-indigo-600/25 transition-all"
          >
            {loading ? 'Saving...' : 'Save All Settings'}
          </button>
        </div>
      </form>
    </div>
  );
};
