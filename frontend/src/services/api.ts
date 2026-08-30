import axios from 'axios';

const DECIMAL_FIELD_NAMES = new Set([
  'rate',
  'tax_rate',
  'quantity',
  'stock',
  'reserved',
  'low_stock_threshold',
  'total_sales',
  'paid_amount',
  'pending_amount',
  'total_amount',
  'subtotal',
  'tax_amount',
  'balance_amount',
  'discount_amount',
  'amount',
  'unit_price',
  'price',
  'discount',
  'grand_total',
]);

const normalizeApiValue = (key: string, value: any): any => {
  if (typeof value === 'string' && DECIMAL_FIELD_NAMES.has(key)) {
    const numericValue = Number(value);
    return Number.isFinite(numericValue) ? numericValue : value;
  }

  if (Array.isArray(value)) {
    return value.map((entry) => {
      if (entry && typeof entry === 'object') {
        return Object.fromEntries(
          Object.entries(entry).map(([childKey, childValue]) => [childKey, normalizeApiValue(childKey, childValue)])
        );
      }
      return entry;
    });
  }

  if (value && typeof value === 'object') {
    return Object.fromEntries(
      Object.entries(value).map(([childKey, childValue]) => [childKey, normalizeApiValue(childKey, childValue)])
    );
  }

  return value;
};

export const api = axios.create({
  baseURL: '/api/v1',
  headers: {
    'Content-Type': 'application/json',
  },
});

// Automatically inject Authorization header if logged in
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('auth_token') || (import.meta.env.DEV ? 'dev-token' : null);
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use((response) => {
  const normalizedData = normalizeApiValue('', response.data);
  return { ...response, data: normalizedData };
});
