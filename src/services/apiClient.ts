import type {
  Category,
  CustomerInfo,
  CustomerMessage,
  MessageStatus,
  Order,
  OrderStatus,
  Product,
  SiteContent,
} from '../types/store';

export interface StorefrontPayload {
  products: Product[];
  categories: Category[];
  siteContent: SiteContent;
  cloudinaryEnabled?: boolean;
}

export interface AdminAuthStatus {
  initialized: boolean;
  needsSetup: boolean;
  setupLockedByEnv: boolean;
  authenticated: boolean;
  role: string | null;
  cloudinaryEnabled?: boolean;
  databaseUnavailable?: boolean;
  error?: string;
}

const RAW_API_BASE = (import.meta.env.VITE_API_URL || '').trim().replace(/\/+$/, '');

export function buildApiUrl(path: string): string {
  const normalizedPath = path.startsWith('/') ? path : `/${path}`;
  return RAW_API_BASE ? `${RAW_API_BASE}${normalizedPath}` : normalizedPath;
}

async function adminFetch(input: string, init: RequestInit = {}): Promise<Response> {
  const headers = new Headers(init.headers);
  headers.set('X-Requested-With', 'XMLHttpRequest');
  if (init.body && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }
  return fetch(buildApiUrl(input), {
    ...init,
    credentials: 'include',
    headers,
  });
}

async function parseJsonOrThrow<T>(res: Response): Promise<T> {
  let payload: unknown = null;
  try {
    payload = await res.json();
  } catch {
    // Non-JSON response
  }
  if (!res.ok) {
    const errMsg =
      payload && typeof payload === 'object' && 'error' in payload && typeof payload.error === 'string'
        ? payload.error
        : `حدث خطأ أثناء الاتصال بالخادم (HTTP ${res.status}).`;
    const error = new Error(errMsg) as Error & { status?: number };
    error.status = res.status;
    throw error;
  }
  return payload as T;
}

export const apiClient = {
  async fetchStorefront(): Promise<StorefrontPayload> {
    const res = await fetch(buildApiUrl('/api/storefront'), { credentials: 'include' });
    return parseJsonOrThrow<StorefrontPayload>(res);
  },

  async createOrder(
    customer: CustomerInfo,
    items: { productId: string; variant: string; quantity: number }[],
    clientRequestId?: string
  ): Promise<Order> {
    const headers: Record<string, string> = { 'Content-Type': 'application/json' };
    if (clientRequestId) {
      headers['Idempotency-Key'] = clientRequestId;
    }
    const res = await fetch(buildApiUrl('/api/orders'), {
      method: 'POST',
      credentials: 'include',
      headers,
      body: JSON.stringify({ customer, items, ...(clientRequestId ? { clientRequestId } : {}) }),
    });
    const data = await parseJsonOrThrow<{ order: Order }>(res);
    return data.order;
  },

  async sendContactMessage(
    payload: { customerName: string; phone: string; subject: string; message: string },
    clientRequestId?: string
  ): Promise<CustomerMessage> {
    const headers: Record<string, string> = { 'Content-Type': 'application/json' };
    if (clientRequestId) {
      headers['Idempotency-Key'] = clientRequestId;
    }
    const res = await fetch(buildApiUrl('/api/messages'), {
      method: 'POST',
      credentials: 'include',
      headers,
      body: JSON.stringify({ ...payload, ...(clientRequestId ? { clientRequestId } : {}) }),
    });
    const data = await parseJsonOrThrow<{ message: CustomerMessage }>(res);
    return data.message;
  },

  async getAuthStatus(): Promise<AdminAuthStatus> {
    const res = await adminFetch('/api/auth/status');
    return parseJsonOrThrow<AdminAuthStatus>(res);
  },

  async setupAdmin(
    password: string,
    confirmPassword: string
  ): Promise<{ authenticated: boolean; role: string; cloudinaryEnabled: boolean }> {
    const res = await adminFetch('/api/auth/setup', {
      method: 'POST',
      body: JSON.stringify({ password, confirmPassword }),
    });
    return parseJsonOrThrow(res);
  },

  async loginAdmin(
    password: string
  ): Promise<{ authenticated: boolean; role: string; cloudinaryEnabled: boolean }> {
    const res = await adminFetch('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify({ password }),
    });
    return parseJsonOrThrow(res);
  },

  async logoutAdmin(): Promise<void> {
    const res = await adminFetch('/api/auth/logout', { method: 'POST' });
    await parseJsonOrThrow(res);
  },

  async verifyAdmin(): Promise<{ authenticated: boolean; role: string; cloudinaryEnabled: boolean }> {
    const res = await adminFetch('/api/auth/me');
    return parseJsonOrThrow(res);
  },

  async changeAdminPassword(
    currentPassword: string,
    newPassword: string,
    confirmNewPassword: string
  ): Promise<{ ok: boolean; reauthRequired: boolean; message: string }> {
    const res = await adminFetch('/api/auth/change-password', {
      method: 'POST',
      body: JSON.stringify({ currentPassword, newPassword, confirmNewPassword }),
    });
    return parseJsonOrThrow(res);
  },

  async fetchOrders(): Promise<Order[]> {
    const res = await adminFetch('/api/orders');
    const data = await parseJsonOrThrow<{ orders: Order[] }>(res);
    return data.orders;
  },

  async updateOrderStatus(id: string, status: OrderStatus): Promise<void> {
    const res = await adminFetch(`/api/orders/${encodeURIComponent(id)}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ status }),
    });
    await parseJsonOrThrow(res);
  },

  async fetchMessages(): Promise<CustomerMessage[]> {
    const res = await adminFetch('/api/messages');
    const data = await parseJsonOrThrow<{ messages: CustomerMessage[] }>(res);
    return data.messages;
  },

  async updateMessageStatus(id: string, status: MessageStatus): Promise<void> {
    const res = await adminFetch(`/api/messages/${encodeURIComponent(id)}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ status }),
    });
    await parseJsonOrThrow(res);
  },

  async createProduct(product: Omit<Product, 'id' | 'createdAt'>): Promise<Product> {
    const res = await adminFetch('/api/products', {
      method: 'POST',
      body: JSON.stringify(product),
    });
    const data = await parseJsonOrThrow<{ product: Product }>(res);
    return data.product;
  },

  async updateProduct(id: string, updates: Partial<Omit<Product, 'id'>>): Promise<Product> {
    const res = await adminFetch(`/api/products/${encodeURIComponent(id)}`, {
      method: 'PATCH',
      body: JSON.stringify(updates),
    });
    const data = await parseJsonOrThrow<{ product: Product }>(res);
    return data.product;
  },

  async deleteProduct(id: string): Promise<{ ok: boolean; deletedImagesCount?: number }> {
    const res = await adminFetch(`/api/products/${encodeURIComponent(id)}`, {
      method: 'DELETE',
    });
    return parseJsonOrThrow<{ ok: boolean; deletedImagesCount?: number }>(res);
  },

  async createCategory(category: Omit<Category, 'id'>): Promise<Category> {
    const res = await adminFetch('/api/categories', {
      method: 'POST',
      body: JSON.stringify(category),
    });
    const data = await parseJsonOrThrow<{ category: Category }>(res);
    return data.category;
  },

  async updateCategory(id: string, updates: Partial<Omit<Category, 'id'>>): Promise<Category> {
    const res = await adminFetch(`/api/categories/${encodeURIComponent(id)}`, {
      method: 'PATCH',
      body: JSON.stringify(updates),
    });
    const data = await parseJsonOrThrow<{ category: Category }>(res);
    return data.category;
  },

  async deleteCategory(id: string): Promise<void> {
    const res = await adminFetch(`/api/categories/${encodeURIComponent(id)}`, {
      method: 'DELETE',
    });
    await parseJsonOrThrow(res);
  },

  async updateSiteContent(updates: Partial<SiteContent>): Promise<SiteContent> {
    const res = await adminFetch('/api/site-content', {
      method: 'PUT',
      body: JSON.stringify(updates),
    });
    const data = await parseJsonOrThrow<{ siteContent: SiteContent }>(res);
    return data.siteContent;
  },

  async resetDatabase(): Promise<{
    products: Product[];
    categories: Category[];
    orders: Order[];
    siteContent: SiteContent;
  }> {
    const res = await adminFetch('/api/admin/reset', {
      method: 'POST',
    });
    return parseJsonOrThrow(res);
  },

  async checkCloudinaryStatus(): Promise<{
    configured: boolean;
    reachable: boolean;
    missingVars: string[];
    error?: string;
  }> {
    const res = await adminFetch('/api/uploads/cloudinary/status');
    return parseJsonOrThrow(res);
  },

  async uploadImage(
    dataUrl: string,
    folder: 'boshrakom/products' | 'boshrakom/categories' | 'boshrakom/hero'
  ): Promise<{
    url: string;
    publicId: string;
    filename?: string;
    format?: string;
    width?: number;
    height?: number;
    sizeBytes?: number;
    originalFormat?: string;
    originalBytes?: number;
    storage?: 'cloudinary';
  }> {
    const res = await adminFetch('/api/uploads/image', {
      method: 'POST',
      body: JSON.stringify({ dataUrl, folder }),
    });
    const data = await parseJsonOrThrow<{
      url?: string;
      publicId?: string;
      filename?: string;
      format?: string;
      width?: number;
      height?: number;
      sizeBytes?: number;
      originalFormat?: string;
      originalBytes?: number;
      storage?: 'cloudinary';
    }>(res);
    if (!data.url || !data.url.startsWith('https://') || !data.publicId) {
      throw new Error('لم يُرجِع خادم الصور رابطاً صالحاً (secure URL) أو معرف الصورة.');
    }
    return {
      url: data.url,
      publicId: data.publicId,
      filename: data.filename,
      format: data.format,
      width: data.width,
      height: data.height,
      sizeBytes: data.sizeBytes,
      originalFormat: data.originalFormat,
      originalBytes: data.originalBytes,
      storage: data.storage,
    };
  },
};
