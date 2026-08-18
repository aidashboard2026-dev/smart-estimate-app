export interface BusinessProfile {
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
  payment_info?: Record<string, any>;
  
  currency: string;
  tax_defaults: string;
  invoice_prefix: string;
  invoice_start_number: number;
  date_format: string;
  time_format: string;
  timezone: string;
  language: string;
  theme: string;
  
  created_at: string;
  updated_at: string;
}
