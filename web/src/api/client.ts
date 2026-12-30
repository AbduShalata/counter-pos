import type {
  CreateOrderRequest,
  DashboardSummary,
  Order,
  Product,
  ProductFormValues,
} from '../types/pos';

const API_BASE_URL = (
  import.meta.env.VITE_API_BASE_URL || 'http://localhost:5150/api'
).replace(/\/+$/, '');

export class ApiError extends Error {
  statusCode: number;
  fieldErrors?: Record<string, string[]>;

  constructor(
    message: string,
    statusCode: number,
    fieldErrors?: Record<string, string[]>
  ) {
    super(message);
    this.name = 'ApiError';
    this.statusCode = statusCode;
    this.fieldErrors = fieldErrors;
  }
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...init,
    headers: {
      'Content-Type': 'application/json',
      ...(init?.headers ?? {}),
    },
  });

  if (response.status === 204) {
    return undefined as T;
  }

  const text = await response.text();
  const data = text ? JSON.parse(text) : null;

  if (!response.ok) {
    const message =
      data?.message ||
      data?.title ||
      `Request failed with status ${response.status}`;
    throw new ApiError(message, response.status, data?.errors);
  }

  return data as T;
}

export const productsApi = {
  getAll: (params?: { search?: string; category?: string; stockStatus?: string }) => {
    const query = new URLSearchParams();
    if (params?.search) query.set('search', params.search);
    if (params?.category && params.category !== 'All') {
      query.set('category', params.category);
    }
    if (params?.stockStatus && params.stockStatus !== 'all') {
      query.set('stockStatus', params.stockStatus);
    }
    const qs = query.toString();
    return request<Product[]>(`/products${qs ? `?${qs}` : ''}`);
  },

  create: (payload: ProductFormValues) =>
    request<Product>('/products', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  update: (id: number, payload: ProductFormValues) =>
    request<Product>(`/products/${id}`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    }),

  remove: (id: number) =>
    request<void>(`/products/${id}`, {
      method: 'DELETE',
    }),
};

export const ordersApi = {
  getAll: () => request<Order[]>('/orders'),

  getById: (id: number) => request<Order>(`/orders/${id}`),

  create: (payload: CreateOrderRequest) =>
    request<Order>('/orders', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
};

export const dashboardApi = {
  getSummary: () => {
    const utcOffsetMinutes = new Date().getTimezoneOffset();
    return request<DashboardSummary>(
      `/dashboard/summary?utcOffsetMinutes=${utcOffsetMinutes}`
    );
  },
};
