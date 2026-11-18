export interface BusinessProfile {
  // ============================================================
  // BUSINESS INFORMATION
  // ============================================================

  id: string;
  user_id: string;

  business_name: string;
  logo_url?: string;
  phone?: string;
  email?: string;
  address?: string;
  gst_number?: string;
  signature_url?: string;
  stamp_url?: string;
  description?: string;
  terms_and_conditions?: string;
  payment_info?: Record<string, any>;

  // ============================================================
  // BUSINESS PREFERENCES
  // ============================================================

  currency: string;
  tax_defaults: string;
  invoice_prefix: string;
  invoice_start_number: number;
  date_format: string;
  time_format: string;
  timezone: string;
  language: string;
  theme: string;

  // ============================================================
  // DISCOUNT SETTINGS
  // ============================================================

  default_discount_rate: number;

  // ============================================================
  // TAX COUNTRY
  // ============================================================

  tax_country: string;

  // ============================================================
  // TAX 1
  // ============================================================

  tax_1_enabled: boolean;
  tax_1_name: string;
  tax_1_rate: number;

  // ============================================================
  // TAX 2
  // ============================================================

  tax_2_enabled: boolean;
  tax_2_name: string;
  tax_2_rate: number;

  // ============================================================
  // TIMESTAMPS
  // ============================================================

  created_at: string;
  updated_at: string;
}