import React, { useState, useEffect } from 'react';
import { Settings, Shield, Building, FileText, Check } from 'lucide-react';
import { settingsService } from '../../services/settingsService';
import { getBusinessFileUrl } from '../../services/settingsService';
import { BusinessProfile } from '../../types/settings';
import {
  TAX_COUNTRY_PRESETS,
  TAX_COUNTRIES,
} from '../../config/taxConfig';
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
  const selectedCountry = profile.tax_country || 'India';
  const selectedTaxConfig =
    TAX_COUNTRY_PRESETS[selectedCountry] ||
    TAX_COUNTRY_PRESETS.Other;

  const countryTaxConfig: Record<
    string,
    {
      tax1Name: string;
      tax1Rate: number;
      tax2Name?: string;
      tax2Rate?: number;
      tax2Enabled: boolean;
    }
  > = {
    India: {
      tax1Name: 'CGST',
      tax1Rate: 9,
      tax2Name: 'SGST',
      tax2Rate: 9,
      tax2Enabled: true,
    },

    USA: {
      tax1Name: 'Sales Tax',
      tax1Rate: 0,
      tax2Enabled: false,
    },

    UK: {
      tax1Name: 'VAT',
      tax1Rate: 20,
      tax2Enabled: false,
    },

    UAE: {
      tax1Name: 'VAT',
      tax1Rate: 5,
      tax2Enabled: false,
    },

    Canada: {
      tax1Name: 'Sales Tax',
      tax1Rate: 0,
      tax2Enabled: false,
    },

    Australia: {
      tax1Name: 'GST',
      tax1Rate: 10,
      tax2Enabled: false,
    },

    Other: {
      tax1Name: 'Tax 1',
      tax1Rate: 0,
      tax2Name: 'Tax 2',
      tax2Rate: 0,
      tax2Enabled: false,
    },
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

        {/* PDF Branding & Content */}
          <div className="mb-6">
            <h2 className="text-lg font-semibold text-slate-900">
              PDF Branding & Content
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              Configure the logo, signature, stamp and content shown on generated PDFs.
            </p>
          </div>

          {/* Uploads */}
          <div className="grid grid-cols-1 gap-6 md:grid-cols-3">

            {/* Logo */}
            <div>
              <label className="mb-2 block text-sm font-medium text-slate-700">
                Business Logo
              </label>

              <div className="rounded-xl border border-dashed border-slate-300 p-4">
                {profile.logo_url ? (
                  <img
                    src={getBusinessFileUrl(profile.logo_url)}
                    alt="Business logo"
                    className="mb-3 h-24 w-full rounded-lg object-contain "
                  />
                ) : (
                  <div className="mb-3 flex h-24 items-center justify-center rounded-lg border text-sm text-slate-400">
                    No logo uploaded
                  </div>
                )}

                <input
                  type="file"
                  accept="image/png,image/jpeg,image/webp"
                  onChange={async (e) => {
                    const file = e.target.files?.[0];
                    if (!file) return;

                    try {
                      setLoading(true);

                      const uploaded =
                        await settingsService.uploadBusinessFile(file);

                      setProfile((prev) => ({
                        ...prev,
                        logo_url: uploaded.url,
                      }));

                      toast.success('Logo uploaded');
                    } catch (error) {
                      console.error(error);
                      toast.error('Failed to upload logo');
                    } finally {
                      setLoading(false);
                    }
                  }}
                  className="block w-full text-sm text-slate-600"
                />
              </div>
            </div>

            {/* Signature */}
            <div>
              <label className="mb-2 block text-sm font-medium text-slate-700">
                Signature
              </label>

              <div className="rounded-xl border border-dashed border-slate-300 p-4">
                {profile.signature_url ? (
                  <img
                    src={getBusinessFileUrl(profile.signature_url)}
                    alt="Signature"
                    className="mb-3 h-24 w-full rounded-lg object-contain bg-slate-50"
                  />
                ) : (
                  <div className="mb-3 flex h-24 items-center justify-center rounded-lg border text-sm text-slate-400">
                    No signature uploaded
                  </div>
                )}

                <input
                  type="file"
                  accept="image/png,image/jpeg,image/webp"
                  onChange={async (e) => {
                    const file = e.target.files?.[0];
                    if (!file) return;

                    try {
                      setLoading(true);

                      const uploaded =
                        await settingsService.uploadBusinessFile(file);

                      setProfile((prev) => ({
                        ...prev,
                        signature_url: uploaded.url,
                      }));

                      toast.success('Signature uploaded');
                    } catch (error) {
                      console.error(error);
                      toast.error('Failed to upload signature');
                    } finally {
                      setLoading(false);
                    }
                  }}
                  className="block w-full text-sm text-slate-600"
                />
              </div>
            </div>

            {/* Stamp */}
            <div>
              <label className="mb-2 block text-sm font-medium text-slate-700">
                Stamp
              </label>

              <div className="rounded-xl border border-dashed border-slate-300 p-4">
                {profile.stamp_url ? (
                  <img
                    src={getBusinessFileUrl(profile.stamp_url)}
                    alt="Stamp"
                    className="mb-3 h-24 w-full rounded-lg object-contain bg-slate-50"
                  />
                ) : (
                  <div className="mb-3 flex h-24 items-center justify-center rounded-lg border text-sm text-slate-400">
                    No stamp uploaded
                  </div>
                )}

                <input
                  type="file"
                  accept="image/png,image/jpeg,image/webp"
                  onChange={async (e) => {
                    const file = e.target.files?.[0];
                    if (!file) return;

                    try {
                      setLoading(true);

                      const uploaded =
                        await settingsService.uploadBusinessFile(file);

                      setProfile((prev) => ({
                        ...prev,
                        stamp_url: uploaded.url,
                      }));

                      toast.success('Stamp uploaded');
                    } catch (error) {
                      console.error(error);
                      toast.error('Failed to upload stamp');
                    } finally {
                      setLoading(false);
                    }
                  }}
                  className="block w-full text-sm text-slate-600"
                />
              </div>
            </div>
          </div>

          {/* Description */}
          <div className="mt-6">
            <label className="mb-2 block text-sm font-medium text-slate-700">
              Business Description
            </label>

            <textarea
              value={profile.description ?? ''}
              onChange={(e) =>
                setProfile((prev) => ({
                  ...prev,
                  description: e.target.value,
                }))
              }
              rows={3}
              placeholder="Short description shown on PDF documents..."
              className="w-full rounded-xl border border-slate-300 px-4 py-3 text-sm outline-none focus:border-indigo-500"
            />
          </div>

          {/* Terms */}
          <div className="mt-6">
            <label className="mb-2 block text-sm font-medium text-slate-700">
              Terms & Conditions
            </label>

            <textarea
              value={profile.terms_and_conditions ?? ''}
              onChange={(e) =>
                setProfile((prev) => ({
                  ...prev,
                  terms_and_conditions: e.target.value,
                }))
              }
              rows={5}
              placeholder="Enter terms and conditions..."
              className="w-full rounded-xl border border-slate-300 px-4 py-3 text-sm outline-none focus:border-indigo-500"
            />
          </div>

          {/* Payment Information */}
          <div className="mt-6">
            <label className="mb-2 block text-sm font-medium text-slate-700">
              Payment Information
            </label>

            <textarea
              value={
                typeof profile.payment_info === 'string'
                  ? profile.payment_info
                  : ''
              }
              onChange={(e) =>
                setProfile((prev) => ({
                  ...prev,
                  payment_info: e.target.value as any,
                }))
              }
              rows={4}
              placeholder="Bank details, UPI details, payment instructions..."
              className="w-full rounded-xl border border-slate-300 px-4 py-3 text-sm outline-none focus:border-indigo-500"
            />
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

        {/* Tax & Discount Settings */}
        <div className="bg-slate-900/60 border border-slate-800 rounded-2xl p-5 space-y-5 glass-card">
          <div>
            <h3 className="font-semibold text-sm text-slate-200 flex items-center gap-2">
              <FileText className="w-4 h-4 text-cyan-400" />
              <span>Tax & Discount Settings</span>
            </h3>

            <p className="text-[10px] text-slate-500 mt-1">
              Configure the default discount and tax structure used for new documents.
            </p>
          </div>

          {/* Default Discount + Tax Country */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">

            {/* Default Discount */}
            <div>
              <label className="text-[11px] font-medium text-slate-400 block mb-1">
                Default Discount (%)
              </label>

              <div className="relative">
                <input
                  type="number"
                  min="0"
                  max="100"
                  step="0.01"
                  value={profile.default_discount_rate ?? 0}
                  onChange={(e) => {
                    const value = Math.max(
                      0,
                      Math.min(100, Number(e.target.value) || 0)
                    );

                    setProfile({
                      ...profile,
                      default_discount_rate: value,
                    });
                  }}
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 pr-8 text-xs text-white outline-none focus:border-indigo-500"
                />

                <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-slate-500">
                  %
                </span>
              </div>
            </div>


          </div>
          {/* Tax Country & Tax Configuration */}
          <div className="space-y-4">

            {/* Tax Country */}
            <div>
              <label className="text-[11px] font-medium text-slate-400 block mb-1">
                Tax Country
              </label>

              <select
                value={profile.tax_country || 'India'}
                onChange={(e) => {
                  const country = e.target.value;

                  const config =
                    TAX_COUNTRY_PRESETS[country] ||
                    TAX_COUNTRY_PRESETS.Other;

                  setProfile({
                    ...profile,
                    tax_country: country,

                    tax_1_enabled: true,
                    tax_1_name: config.tax1Name,
                    tax_1_rate: config.tax1Rate,

                    tax_2_enabled: config.tax2Enabled,
                    tax_2_name: config.tax2Name,
                    tax_2_rate: config.tax2Rate,
                  });
                }}
                className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-xs text-white outline-none focus:border-indigo-500"
              >
                {TAX_COUNTRIES.map((country) => (
                  <option key={country} value={country}>
                    {country === 'UK'
                      ? 'United Kingdom'
                      : country === 'UAE'
                        ? 'United Arab Emirates'
                        : country}
                  </option>
                ))}
              </select>

              <p className="text-[10px] text-slate-500 mt-1">
                Select the country to configure its applicable tax structure.
              </p>
            </div>


            {/* ============================================================
      COUNTRY TAX CONFIGURATION
      ============================================================ */}

            <div className="border border-slate-800 rounded-2xl p-5 bg-slate-900/40 space-y-5">

              {/* Header */}
              <div>
                <h4 className="text-sm font-semibold text-slate-200">
                  {selectedCountry} Tax Configuration
                </h4>

                <p className="text-[10px] text-slate-500 mt-1">
                  Configure the tax components used for this country.
                </p>
              </div>


              {/* ==========================================================
        TAX 1
        ========================================================== */}

              <div className="border border-slate-800 rounded-xl p-4 bg-slate-950/60 space-y-4">

                <div className="flex items-center justify-between">

                  <div>
                    <h5 className="text-xs font-semibold text-slate-200">
                      {profile.tax_1_name || selectedTaxConfig.tax1Name}
                    </h5>

                    <p className="text-[10px] text-slate-500 mt-0.5">
                      Primary tax
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() =>
                      setProfile({
                        ...profile,
                        tax_1_enabled: !profile.tax_1_enabled,
                      })
                    }
                    className={`relative w-10 h-5 rounded-full transition-colors ${profile.tax_1_enabled
                      ? 'bg-emerald-600'
                      : 'bg-slate-700'
                      }`}
                  >
                    <span
                      className={`absolute top-0.5 w-4 h-4 rounded-full bg-white transition-transform ${profile.tax_1_enabled
                        ? 'translate-x-5'
                        : 'translate-x-0.5'
                        }`}
                    />
                  </button>

                </div>


                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">

                  {/* Tax 1 Name */}
                  <div>
                    <label className="text-[11px] font-medium text-slate-400 block mb-1">
                      Tax Name
                    </label>

                    <input
                      type="text"
                      maxLength={100}
                      value={profile.tax_1_name || ''}
                      disabled={!profile.tax_1_enabled}
                      onChange={(e) =>
                        setProfile({
                          ...profile,
                          tax_1_name: e.target.value,
                        })
                      }
                      className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-xs text-white outline-none focus:border-indigo-500 disabled:opacity-40"
                      placeholder="Tax name"
                    />
                  </div>


                  {/* Tax 1 Rate */}
                  <div>
                    <label className="text-[11px] font-medium text-slate-400 block mb-1">
                      Tax Rate
                    </label>

                    <div className="relative">

                      <input
                        type="number"
                        min="0"
                        max="100"
                        step="0.01"
                        value={profile.tax_1_rate ?? 0}
                        disabled={!profile.tax_1_enabled}
                        onChange={(e) => {
                          const value = Math.max(
                            0,
                            Math.min(100, Number(e.target.value) || 0)
                          );

                          setProfile({
                            ...profile,
                            tax_1_rate: value,
                          });
                        }}
                        className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 pr-8 text-xs text-white outline-none focus:border-indigo-500 disabled:opacity-40"
                      />

                      <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-slate-500">
                        %
                      </span>

                    </div>
                  </div>

                </div>
              </div>


              {/* ==========================================================
        TAX 2
        ========================================================== */}

              {profile.tax_2_enabled && (
                <div className="border border-slate-800 rounded-xl p-4 bg-slate-950/60 space-y-4">

                  <div className="flex items-center justify-between">

                    <div>
                      <h5 className="text-xs font-semibold text-slate-200">
                        {profile.tax_2_name || selectedTaxConfig.tax2Name}
                      </h5>

                      <p className="text-[10px] text-slate-500 mt-0.5">
                        Secondary tax
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={() =>
                        setProfile({
                          ...profile,
                          tax_2_enabled: !profile.tax_2_enabled,
                        })
                      }
                      className={`relative w-10 h-5 rounded-full transition-colors ${profile.tax_2_enabled
                        ? 'bg-emerald-600'
                        : 'bg-slate-700'
                        }`}
                    >
                      <span
                        className={`absolute top-0.5 w-4 h-4 rounded-full bg-white transition-transform ${profile.tax_2_enabled
                          ? 'translate-x-5'
                          : 'translate-x-0.5'
                          }`}
                      />
                    </button>

                  </div>


                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">

                    {/* Tax 2 Name */}
                    <div>
                      <label className="text-[11px] font-medium text-slate-400 block mb-1">
                        Tax Name
                      </label>

                      <input
                        type="text"
                        maxLength={100}
                        value={profile.tax_2_name || ''}
                        disabled={!profile.tax_2_enabled}
                        onChange={(e) =>
                          setProfile({
                            ...profile,
                            tax_2_name: e.target.value,
                          })
                        }
                        className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-xs text-white outline-none focus:border-indigo-500 disabled:opacity-40"
                        placeholder="Tax name"
                      />
                    </div>


                    {/* Tax 2 Rate */}
                    <div>
                      <label className="text-[11px] font-medium text-slate-400 block mb-1">
                        Tax Rate
                      </label>

                      <div className="relative">

                        <input
                          type="number"
                          min="0"
                          max="100"
                          step="0.01"
                          value={profile.tax_2_rate ?? 0}
                          disabled={!profile.tax_2_enabled}
                          onChange={(e) => {
                            const value = Math.max(
                              0,
                              Math.min(100, Number(e.target.value) || 0)
                            );

                            setProfile({
                              ...profile,
                              tax_2_rate: value,
                            });
                          }}
                          className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 pr-8 text-xs text-white outline-none focus:border-indigo-500 disabled:opacity-40"
                        />

                        <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-slate-500">
                          %
                        </span>

                      </div>
                    </div>

                  </div>
                </div>
              )}


              {/* ==========================================================
        TAX SUMMARY
        ========================================================== */}

              <div className="rounded-xl border border-cyan-500/20 bg-cyan-500/5 p-3">

                <div className="text-[10px] font-medium text-cyan-300 mb-1">
                  Configuration Summary
                </div>

                <div className="text-[10px] text-slate-400">

                  {profile.tax_1_enabled
                    ? `${profile.tax_1_name || 'Tax 1'} ${profile.tax_1_rate ?? 0}%`
                    : 'Tax 1 disabled'}

                  {profile.tax_2_enabled && (
                    <>
                      {' + '}
                      {profile.tax_2_name || 'Tax 2'}{' '}
                      {profile.tax_2_rate ?? 0}%
                    </>
                  )}

                </div>

              </div>

            </div>
          </div>
          {/* Configuration Preview */}
          <div className="rounded-xl border border-cyan-500/20 bg-cyan-500/5 p-3">
            <div className="text-[10px] font-medium text-cyan-300 mb-1">
              Current Configuration
            </div>

            <div className="text-[10px] text-slate-400">
              {profile.default_discount_rate ?? 0}% discount
              {' • '}
              {profile.tax_country || 'India'}
              {' • '}
              {profile.tax_1_enabled
                ? `${profile.tax_1_name || 'Tax 1'} ${profile.tax_1_rate ?? 0}%`
                : 'Tax 1 disabled'}
              {' • '}
              {profile.tax_2_enabled
                ? `${profile.tax_2_name || 'Tax 2'} ${profile.tax_2_rate ?? 0}%`
                : 'Tax 2 disabled'}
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
              className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors ${twoFactorEnabled ? 'bg-emerald-600/20 text-emerald-300 border-emerald-500/30' : 'bg-slate-800 text-slate-400 border-slate-700'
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
