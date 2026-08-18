export interface Item {
  id: string;
  user_id: string;
  category_id?: string;
  name: string;
  image_url?: string;
  rate: number;
  quantity: number;
  description?: string;
  sku?: string;
  tax_rate: number;
  unit: string;
  is_active: boolean;
  stock: number;
  reserved: number;
  low_stock_threshold: number;
  created_at: string;
  updated_at: string;
}

export interface Client {
  id: string;
  user_id: string;
  name: string;
  address?: string;
  phone?: string;
  email?: string;
  gst_number?: string;
  notes?: string;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}
