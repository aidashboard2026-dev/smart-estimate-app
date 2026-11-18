import type { DocumentType } from '../types/document';

export type DocumentFieldType =
  | 'text'
  | 'number'
  | 'currency'
  | 'percentage'
  | 'date'
  | 'textarea'
  | 'customer'
  | 'items'
  | 'signature'
  | 'checkbox';

export interface DocumentFieldConfig {
  key: string;
  label: string;
  type: DocumentFieldType;
  enabled: boolean;
  required?: boolean;
  description?: string;
}

export interface DocumentTemplateConfig {
  type: DocumentType;
  label: string;
  description: string;
  fields: DocumentFieldConfig[];
  financialDocument: boolean;
}

/**
 * Common fields controlled from Settings.
 *
 * These fields can later be enabled/disabled
 * for each document type by the user.
 */
export const COMMON_DOCUMENT_FIELDS: DocumentFieldConfig[] = [
  {
    key: 'company_logo',
    label: 'Company Logo',
    type: 'checkbox',
    enabled: true,
  },
  {
    key: 'company_name',
    label: 'Company Name',
    type: 'text',
    enabled: true,
    required: true,
  },
  {
    key: 'company_details',
    label: 'Company Details',
    type: 'textarea',
    enabled: true,
  },
  {
    key: 'bank_details',
    label: 'Bank Account Details',
    type: 'textarea',
    enabled: false,
  },
  {
    key: 'cgst',
    label: 'CGST',
    type: 'percentage',
    enabled: true,
  },
  {
    key: 'sgst',
    label: 'SGST',
    type: 'percentage',
    enabled: true,
  },
  {
    key: 'terms_conditions',
    label: 'Terms & Conditions',
    type: 'textarea',
    enabled: true,
  },
  {
    key: 'authorized_signature',
    label: 'Authorized Signature',
    type: 'signature',
    enabled: true,
  },
  {
    key: 'customer_signature',
    label: 'Customer Signature',
    type: 'signature',
    enabled: false,
  },
];

/**
 * Default fields for each document type.
 *
 * DocumentWorkspace remains unchanged.
 * This configuration decides what information
 * the selected document type should contain.
 */
export const DOCUMENT_TEMPLATE_CONFIGS: Record<
  DocumentType,
  DocumentTemplateConfig
> = {
  Invoice: {
    type: 'Invoice',
    label: 'Invoice',
    description: 'Create a professional sales invoice.',
    financialDocument: true,
    fields: [
      {
        key: 'document_number',
        label: 'Invoice No',
        type: 'text',
        enabled: true,
        required: true,
      },
      {
        key: 'document_date',
        label: 'Invoice Date',
        type: 'date',
        enabled: true,
        required: true,
      },
      {
        key: 'customer',
        label: 'Customer Details',
        type: 'customer',
        enabled: true,
        required: true,
      },
      {
        key: 'due_date',
        label: 'Due Date',
        type: 'date',
        enabled: true,
      },
      {
        key: 'payment_terms',
        label: 'Payment Terms',
        type: 'textarea',
        enabled: true,
      },
      {
        key: 'items',
        label: 'Items',
        type: 'items',
        enabled: true,
        required: true,
      },
      {
        key: 'subtotal',
        label: 'Subtotal',
        type: 'currency',
        enabled: true,
      },
      {
        key: 'discount',
        label: 'Discount',
        type: 'currency',
        enabled: true,
      },
      {
        key: 'tax',
        label: 'Tax',
        type: 'currency',
        enabled: true,
      },
      {
        key: 'total',
        label: 'Total Amount',
        type: 'currency',
        enabled: true,
      },
      {
        key: 'amount_due',
        label: 'Amount Due',
        type: 'currency',
        enabled: true,
      },
    ],
  },

  Quotation: {
    type: 'Quotation',
    label: 'Quotation',
    description: 'Create a professional quotation for a customer.',
    financialDocument: true,
    fields: [
      {
        key: 'document_number',
        label: 'Quotation No',
        type: 'text',
        enabled: true,
        required: true,
      },
      {
        key: 'document_date',
        label: 'Quotation Date',
        type: 'date',
        enabled: true,
        required: true,
      },
      {
        key: 'valid_until',
        label: 'Valid Until',
        type: 'date',
        enabled: true,
      },
      {
        key: 'customer',
        label: 'Customer Details',
        type: 'customer',
        enabled: true,
        required: true,
      },
      {
        key: 'items',
        label: 'Items / Scope',
        type: 'items',
        enabled: true,
        required: true,
      },
      {
        key: 'subtotal',
        label: 'Subtotal',
        type: 'currency',
        enabled: true,
      },
      {
        key: 'discount',
        label: 'Discount',
        type: 'currency',
        enabled: true,
      },
      {
        key: 'tax',
        label: 'Tax',
        type: 'currency',
        enabled: true,
      },
      {
        key: 'total',
        label: 'Quotation Total',
        type: 'currency',
        enabled: true,
      },
    ],
  },

  Estimate: {
    type: 'Estimate',
    label: 'Estimate',
    description: 'Create an estimated cost for a project or job.',
    financialDocument: true,
    fields: [
      {
        key: 'document_number',
        label: 'Estimate No',
        type: 'text',
        enabled: true,
        required: true,
      },
      {
        key: 'document_date',
        label: 'Estimate Date',
        type: 'date',
        enabled: true,
        required: true,
      },
      {
        key: 'valid_until',
        label: 'Valid Until',
        type: 'date',
        enabled: true,
      },
      {
        key: 'customer',
        label: 'Customer Details',
        type: 'customer',
        enabled: true,
      },
      {
        key: 'project_details',
        label: 'Project / Job Details',
        type: 'textarea',
        enabled: true,
      },
      {
        key: 'items',
        label: 'Estimated Items',
        type: 'items',
        enabled: true,
        required: true,
      },
      {
        key: 'estimated_total',
        label: 'Estimated Total',
        type: 'currency',
        enabled: true,
      },
    ],
  },

  Receipt: {
    type: 'Receipt',
    label: 'Receipt',
    description: 'Create a payment receipt.',
    financialDocument: true,
    fields: [
      {
        key: 'document_number',
        label: 'Receipt No',
        type: 'text',
        enabled: true,
        required: true,
      },
      {
        key: 'payment_date',
        label: 'Payment Date',
        type: 'date',
        enabled: true,
        required: true,
      },
      {
        key: 'customer',
        label: 'Customer Details',
        type: 'customer',
        enabled: true,
        required: true,
      },
      {
        key: 'items',
        label: 'Item List',
        type: 'items',
        enabled: true,
      },
      {
        key: 'payment_method',
        label: 'Payment Method',
        type: 'text',
        enabled: true,
      },
      {
        key: 'amount_paid',
        label: 'Amount Paid',
        type: 'currency',
        enabled: true,
        required: true,
      },
      {
        key: 'payment_summary',
        label: 'Payment Summary',
        type: 'textarea',
        enabled: true,
      },
    ],
  },

  'Item List': {
    type: 'Item List',
    label: 'Item List',
    description: 'Create an item list without financial calculations.',
    financialDocument: false,
    fields: [
      {
        key: 'document_number',
        label: 'Item List No',
        type: 'text',
        enabled: true,
        required: true,
      },
      {
        key: 'document_date',
        label: 'Item List Date',
        type: 'date',
        enabled: true,
      },
      {
        key: 'customer',
        label: 'Customer Details',
        type: 'customer',
        enabled: true,
      },
      {
        key: 'items',
        label: 'Items List',
        type: 'items',
        enabled: true,
        required: true,
      },
      {
        key: 'product_count',
        label: 'Product Count',
        type: 'number',
        enabled: true,
      },
    ],
  },

  'Purchase Order': {
    type: 'Purchase Order',
    label: 'Purchase Order',
    description: 'Create a purchase order for a supplier.',
    financialDocument: true,
    fields: [
      {
        key: 'document_number',
        label: 'PO No',
        type: 'text',
        enabled: true,
        required: true,
      },
      {
        key: 'document_date',
        label: 'PO Date',
        type: 'date',
        enabled: true,
        required: true,
      },
      {
        key: 'supplier',
        label: 'Supplier Details',
        type: 'customer',
        enabled: true,
        required: true,
      },
      {
        key: 'delivery_date',
        label: 'Delivery Date',
        type: 'date',
        enabled: true,
      },
      {
        key: 'payment_terms',
        label: 'Payment Terms',
        type: 'textarea',
        enabled: true,
      },
      {
        key: 'items',
        label: 'Ordered Items',
        type: 'items',
        enabled: true,
        required: true,
      },
      {
        key: 'total',
        label: 'Order Total',
        type: 'currency',
        enabled: true,
      },
    ],
  },

  'Delivery Note': {
    type: 'Delivery Note',
    label: 'Delivery Note',
    description: 'Create a document for delivered items.',
    financialDocument: false,
    fields: [
      {
        key: 'document_number',
        label: 'Delivery No',
        type: 'text',
        enabled: true,
        required: true,
      },
      {
        key: 'delivery_date',
        label: 'Delivery Date',
        type: 'date',
        enabled: true,
        required: true,
      },
      {
        key: 'customer',
        label: 'Customer Details',
        type: 'customer',
        enabled: true,
        required: true,
      },
      {
        key: 'delivery_address',
        label: 'Delivery Address',
        type: 'textarea',
        enabled: true,
      },
      {
        key: 'items',
        label: 'Delivered Items',
        type: 'items',
        enabled: true,
        required: true,
      },
    ],
  },

  'Credit Note': {
    type: 'Credit Note',
    label: 'Credit Note',
    description: 'Create a credit note against an invoice.',
    financialDocument: true,
    fields: [
      {
        key: 'document_number',
        label: 'Credit Note No',
        type: 'text',
        enabled: true,
        required: true,
      },
      {
        key: 'document_date',
        label: 'Credit Note Date',
        type: 'date',
        enabled: true,
        required: true,
      },
      {
        key: 'customer',
        label: 'Customer Details',
        type: 'customer',
        enabled: true,
        required: true,
      },
      {
        key: 'original_invoice',
        label: 'Original Invoice No',
        type: 'text',
        enabled: true,
      },
      {
        key: 'reason',
        label: 'Reason',
        type: 'textarea',
        enabled: true,
      },
      {
        key: 'items',
        label: 'Credited Items',
        type: 'items',
        enabled: true,
      },
      {
        key: 'credit_amount',
        label: 'Credit Amount',
        type: 'currency',
        enabled: true,
      },
    ],
  },

  'Debit Note': {
    type: 'Debit Note',
    label: 'Debit Note',
    description: 'Create a debit note for additional charges.',
    financialDocument: true,
    fields: [
      {
        key: 'document_number',
        label: 'Debit Note No',
        type: 'text',
        enabled: true,
        required: true,
      },
      {
        key: 'document_date',
        label: 'Debit Note Date',
        type: 'date',
        enabled: true,
        required: true,
      },
      {
        key: 'customer',
        label: 'Customer Details',
        type: 'customer',
        enabled: true,
        required: true,
      },
      {
        key: 'original_invoice',
        label: 'Original Invoice No',
        type: 'text',
        enabled: true,
      },
      {
        key: 'reason',
        label: 'Reason',
        type: 'textarea',
        enabled: true,
      },
      {
        key: 'additional_charges',
        label: 'Additional Charges',
        type: 'currency',
        enabled: true,
      },
    ],
  },

  'Custom Document': {
    type: 'Custom Document',
    label: 'Custom Document',
    description: 'Create a document using your own custom fields.',
    financialDocument: false,
    fields: [
      {
        key: 'document_number',
        label: 'Document No',
        type: 'text',
        enabled: true,
        required: true,
      },
      {
        key: 'document_date',
        label: 'Document Date',
        type: 'date',
        enabled: true,
      },
      {
        key: 'customer',
        label: 'Customer Details',
        type: 'customer',
        enabled: true,
      },
      {
        key: 'custom_fields',
        label: 'Custom Fields',
        type: 'textarea',
        enabled: true,
      },
      {
        key: 'items',
        label: 'Items',
        type: 'items',
        enabled: false,
      },
    ],
  },
};

/**
 * Returns the configuration for a document type.
 */
export function getDocumentTemplateConfig(
  documentType: DocumentType,
): DocumentTemplateConfig {
  return DOCUMENT_TEMPLATE_CONFIGS[documentType];
}

/**
 * Returns only enabled fields for a document type.
 */
export function getEnabledDocumentFields(
  documentType: DocumentType,
): DocumentFieldConfig[] {
  const config = getDocumentTemplateConfig(documentType);

  return config.fields.filter((field) => field.enabled);
}