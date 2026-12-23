import type { CartItem, Category, Order, Product, SiteContent } from '../types/store';

const KEYS = {
  products: 'boshrakom_products_v2',
  categories: 'boshrakom_categories_v2',
  orders: 'boshrakom_orders_v2',
  content: 'boshrakom_content_v4',
  cart: 'boshrakom_cart_v2',
  wishlist: 'boshrakom_wishlist_v2',
  adminSession: 'boshrakom_admin_session_v1',
} as const;

function readJson<T>(key: string, fallback: T): T {
  if (typeof window === 'undefined') return fallback;
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    const parsed: unknown = JSON.parse(raw);
    if (parsed === null || parsed === undefined) return fallback;
    return parsed as T;
  } catch {
    return fallback;
  }
}

function writeJson<T>(key: string, value: T): boolean {
  if (typeof window === 'undefined') return true;
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}

function isObject(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function sanitizeProduct(item: unknown): Product | null {
  if (!isObject(item)) return null;
  if (typeof item.id !== 'string' || typeof item.name !== 'string' || !item.id || !item.name) {
    return null;
  }
  const price = typeof item.price === 'number' && Number.isFinite(item.price) ? item.price : 0;
  const originalPrice =
    typeof item.originalPrice === 'number' && Number.isFinite(item.originalPrice)
      ? item.originalPrice
      : undefined;
  const variants = Array.isArray(item.variants)
    ? item.variants.filter((v): v is string => typeof v === 'string' && v.trim().length > 0)
    : [];

  return {
    ...(item as unknown as Product),
    id: item.id,
    name: item.name,
    slug: typeof item.slug === 'string' && item.slug ? item.slug : item.id,
    categoryId: typeof item.categoryId === 'string' ? item.categoryId : '',
    brand: typeof item.brand === 'string' ? item.brand : '',
    price,
    originalPrice,
    shortDescription: typeof item.shortDescription === 'string' ? item.shortDescription : '',
    description: typeof item.description === 'string' ? item.description : '',
    image: typeof item.image === 'string' ? item.image : '',
    variants: variants.length > 0 ? variants : ['قياسي'],
    notes: Array.isArray(item.notes)
      ? item.notes.filter((n): n is string => typeof n === 'string')
      : undefined,
    inStock: typeof item.inStock === 'boolean' ? item.inStock : true,
    createdAt: typeof item.createdAt === 'string' ? item.createdAt : new Date().toISOString().slice(0, 10),
  };
}

function sanitizeCategory(item: unknown): Category | null {
  if (!isObject(item)) return null;
  if (typeof item.id !== 'string' || typeof item.name !== 'string' || !item.id || !item.name) {
    return null;
  }
  return {
    id: item.id,
    name: item.name,
    englishName: typeof item.englishName === 'string' ? item.englishName : item.name,
    slug: typeof item.slug === 'string' && item.slug ? item.slug : item.id,
    description: typeof item.description === 'string' ? item.description : '',
    image: typeof item.image === 'string' ? item.image : '',
  };
}

function sanitizeCartItem(item: unknown): CartItem | null {
  if (!isObject(item)) return null;
  if (typeof item.productId !== 'string' || !item.productId) return null;
  const quantity =
    typeof item.quantity === 'number' && Number.isFinite(item.quantity) && item.quantity > 0
      ? Math.floor(item.quantity)
      : 1;
  return {
    productId: item.productId,
    variant: typeof item.variant === 'string' && item.variant ? item.variant : 'قياسي',
    quantity,
  };
}

function sanitizeOrder(item: unknown): Order | null {
  if (!isObject(item)) return null;
  if (typeof item.id !== 'string' || typeof item.orderNumber !== 'string') return null;
  if (!isObject(item.customer) || !Array.isArray(item.items)) return null;
  return item as unknown as Order;
}

/**
 * Abstracted local persistence layer with strict runtime validation.
 * When connecting a real database or API later, replace these methods
 * without modifying storefront or dashboard UI components.
 */
export const storageService = {
  loadProducts: (fallback: Product[]): Product[] => {
    const raw = readJson<unknown>(KEYS.products, fallback);
    if (!Array.isArray(raw)) return fallback;
    const valid = raw.map(sanitizeProduct).filter((p): p is Product => p !== null);
    return valid.length > 0 ? valid : fallback;
  },
  saveProducts: (products: Product[]) => writeJson(KEYS.products, products),

  loadCategories: (fallback: Category[]): Category[] => {
    const raw = readJson<unknown>(KEYS.categories, fallback);
    if (!Array.isArray(raw)) return fallback;
    const valid = raw.map(sanitizeCategory).filter((c): c is Category => c !== null);
    return valid.length > 0 ? valid : fallback;
  },
  saveCategories: (categories: Category[]) => writeJson(KEYS.categories, categories),

  loadOrders: (fallback: Order[]): Order[] => {
    const raw = readJson<unknown>(KEYS.orders, fallback);
    if (!Array.isArray(raw)) return fallback;
    return raw.map(sanitizeOrder).filter((o): o is Order => o !== null);
  },
  saveOrders: (orders: Order[]) => writeJson(KEYS.orders, orders),

  loadSiteContent: (fallback: SiteContent): SiteContent => {
    const raw = readJson<unknown>(KEYS.content, fallback);
    if (!isObject(raw)) return fallback;
    return {
      ...fallback,
      ...(raw as Partial<SiteContent>),
    };
  },
  saveSiteContent: (content: SiteContent) => writeJson(KEYS.content, content),

  loadCart: (): CartItem[] => {
    const raw = readJson<unknown>(KEYS.cart, []);
    if (!Array.isArray(raw)) return [];
    return raw.map(sanitizeCartItem).filter((c): c is CartItem => c !== null);
  },
  saveCart: (cart: CartItem[]) => writeJson(KEYS.cart, cart),

  loadWishlist: (): string[] => {
    const raw = readJson<unknown>(KEYS.wishlist, []);
    if (!Array.isArray(raw)) return [];
    return raw.filter((id): id is string => typeof id === 'string' && id.length > 0);
  },
  saveWishlist: (wishlist: string[]) => writeJson(KEYS.wishlist, wishlist),

  loadAdminSession: (): boolean => {
    const raw = readJson<unknown>(KEYS.adminSession, false);
    return typeof raw === 'boolean' ? raw : false;
  },
  saveAdminSession: (active: boolean) => writeJson(KEYS.adminSession, active),

  clearAllDemoData: () => {
    if (typeof window === 'undefined') return;
    Object.values(KEYS).forEach((k) => {
      try {
        window.localStorage.removeItem(k);
      } catch {
        // Ignore
      }
    });
  },
};
