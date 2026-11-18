import { Client } from './client';

export type DocumentType =
  | 'Invoice'
  | 'Quotation'
  | 'Estimate'
  | 'Receipt'
  | 'Item List'
  | 'Purchase Order'
  | 'Delivery Note'
  | 'Credit Note'
  | 'Debit Note'
  | 'Custom Document';

export interface DocumentColumn {
  id?: string;
  name: string;
  col_type: 'text' | 'number' | 'currency' | 'percentage' | 'date';
  width: number;
  alignment: 'left' | 'right' | 'center';
  format_mask?: string;
  sort_order: number;
}

export interface DocumentRow {
  id?: string;
  item_id?: string;
  position: number;
  cell_data: Record<string, any>;
}

export interface DocumentTable {
  id?: string;
  name: string;
  sort_order: number;
  row_count: number;
  col_count: number;
  columns: DocumentColumn[];
  rows: DocumentRow[];
}

export interface Document {
  id: string;
  user_id: string;
  client_id?: string;
  document_type: DocumentType;
  document_number: string;
  title: string;
  status: 'Draft' | 'Sent' | 'Paid' | 'Overdue' | 'Archived';
  payment_status: 'Unpaid' | 'Partially Paid' | 'Paid' | 'Overdue';

  subtotal: number;
  discount_amount: number;
  discount_type: 'fixed' | 'percentage';
  tax_amount: number;
  total_amount: number;
  paid_amount: number;
  balance_amount: number;

  document_date?: string;
  document_time?: string;
  notes?: string;
  is_pinned: boolean;
  is_archived: boolean;
  metadata_json?: Record<string, any>;

  created_at: string;
  updated_at: string;
  client?: Client;
  client_snapshot?: Client | null;
  tables: DocumentTable[];
}

