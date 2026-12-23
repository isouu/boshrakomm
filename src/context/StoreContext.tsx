import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import {
  initialCategories,
  initialProducts,
  initialSiteContent,
} from '../data/mockData';
import { apiClient, buildApiUrl } from '../services/apiClient';
import { storageService } from '../services/storageService';
import {
  getEffectiveImage,
  getEffectiveStock,
  getEffectiveUnitPrice,
  getFirstAvailableVariantName,
  hasRichVariants,
  isVariantAvailable,
} from '../utils/variants';
import { formatPiecesArabic } from '../utils/format';
import type {
  AppRoute,
  CartItem,
  Category,
  CustomerInfo,
  CustomerMessage,
  MessageStatus,
  Order,
  OrderStatus,
  Product,
  SiteContent,
  ToastMessage,
  ToastTone,
} from '../types/store';

interface ShowToastOptions {
  tone?: ToastTone;
  actionLabel?: string;
  onAction?: () => void;
}

export type ActivePanel = 'none' | 'search' | 'menu' | 'cart';

interface StoreContextValue {
  route: AppRoute;
  navigate: (next: AppRoute) => void;
  isHydrating: boolean;
  products: Product[];
  categories: Category[];
  orders: Order[];
  messages: CustomerMessage[];
  siteContent: SiteContent;
  cart: CartItem[];
  cartCount: number;
  cartSubtotal: number;
  wishlist: string[];
  wishlistCount: number;
  activePanel: ActivePanel;
  setActivePanel: (panel: ActivePanel) => void;
  closeAllPanels: () => void;
  isCartOpen: boolean;
  setIsCartOpen: (open: boolean) => void;
  searchQuery: string;
  setSearchQuery: (q: string) => void;
  toast: ToastMessage | null;
  showToast: (text: string, toneOrOptions?: ToastTone | ShowToastOptions) => void;
  dismissToast: () => void;
  // Cart actions
  addToCart: (product: Product, variant?: string, quantity?: number, openDrawer?: boolean) => void;
  addMultipleToCart: (
    entries: { product: Product; variant: string; quantity: number }[],
    openDrawer?: boolean
  ) => void;
  orderNow: (product: Product, variant?: string, quantity?: number) => void;
  orderMultipleNow: (entries: { product: Product; variant: string; quantity: number }[]) => void;
  updateCartQuantity: (productId: string, variant: string, quantity: number) => void;
  removeFromCart: (productId: string, variant: string) => void;
  clearCart: () => void;
  // Wishlist actions
  toggleWishlist: (productId: string) => void;
  isInWishlist: (productId: string) => boolean;
  // Order & Message actions
  placeOrder: (customer: CustomerInfo, clientRequestId?: string) => Promise<Order>;
  updateOrderStatus: (orderId: string, status: OrderStatus) => Promise<boolean>;
  updateMessageStatus: (messageId: string, status: MessageStatus) => Promise<boolean>;
  // Admin Product CRUD
  addProduct: (product: Omit<Product, 'id' | 'createdAt'>) => Promise<Product | null>;
  updateProduct: (id: string, updates: Partial<Omit<Product, 'id'>>) => Promise<boolean>;
  deleteProduct: (id: string) => Promise<boolean>;
  // Admin Category CRUD
  addCategory: (category: Omit<Category, 'id'>) => Promise<Category | null>;
  updateCategory: (id: string, updates: Partial<Omit<Category, 'id'>>) => Promise<boolean>;
  deleteCategory: (id: string) => Promise<boolean>;
  // Admin Site Content
  updateSiteContent: (updates: Partial<SiteContent>) => Promise<boolean>;
  resetDemoData: () => Promise<boolean>;
  // Admin Auth (Password-only HttpOnly cookie session)
  isAdminAuthenticated: boolean;
  adminNeedsSetup: boolean;
  adminSetupLockedByEnv: boolean;
  adminDbUnavailable: boolean;
  adminStatusMessage: string;
  authChecking: boolean;
  authLoading: boolean;
  authError: string;
  setupAdminAccount: (password: string, confirmPassword: string) => Promise<boolean>;
  loginAdminWithPassword: (password: string) => Promise<boolean>;
  changeAdminPassword: (
    currentPassword: string,
    newPassword: string,
    confirmNewPassword: string
  ) => Promise<{ ok: boolean; message: string }>;
  logoutAdminDemo: () => Promise<void>;
  refreshAdminAuthStatus: () => Promise<void>;
  // Helpers
  getCategoryById: (id: string) => Category | undefined;
  getProductById: (id: string) => Product | undefined;
  availableBrands: string[];
}

const StoreContext = createContext<StoreContextValue | null>(null);

function parsePathToRoute(rawPath: string, rawSearch: string): AppRoute {
  const cleanPath = rawPath || '/';
  const params = new URLSearchParams(rawSearch || '');
  const segments = cleanPath.split('/').filter(Boolean);

  if (segments.length === 0) return { name: 'home' };
  if (segments[0] === 'products') {
    const filterParam = params.get('filter');
    const validFilter =
      filterParam === 'bestsellers' || filterParam === 'new' || filterParam === 'offers'
        ? filterParam
        : 'all';
    return {
      name: 'products',
      categorySlug: params.get('category') || undefined,
      brand: params.get('brand') || undefined,
      filter: validFilter,
    };
  }
  if (segments[0] === 'product' && segments[1]) {
    let decodedSlug = segments[1];
    try {
      decodedSlug = decodeURIComponent(segments[1]);
    } catch {
      return { name: 'not-found' };
    }
    return { name: 'product', slug: decodedSlug };
  }
  if (segments[0] === 'categories') return { name: 'categories' };
  if (segments[0] === 'wishlist') return { name: 'wishlist' };
  if (segments[0] === 'cart') return { name: 'cart' };
  if (segments[0] === 'checkout') return { name: 'checkout' };
  if (segments[0] === 'about') return { name: 'about' };
  if (segments[0] === 'contact') return { name: 'contact' };
  if (segments[0] === 'terms') return { name: 'terms' };
  if (segments[0] === 'faq') return { name: 'faq' };
  if (segments[0] === 'admin') return { name: 'admin' };
  return { name: 'not-found' };
}

function parseLocationToRoute(): AppRoute {
  if (typeof window === 'undefined') return { name: 'home' };
  const rawHash = window.location.hash;
  if (rawHash && rawHash.startsWith('#/')) {
    const withoutHash = rawHash.slice(1);
    const qIdx = withoutHash.indexOf('?');
    const pathPart = qIdx >= 0 ? withoutHash.slice(0, qIdx) : withoutHash;
    const queryPart = qIdx >= 0 ? withoutHash.slice(qIdx + 1) : '';
    return parsePathToRoute(pathPart, queryPart);
  }
  return parsePathToRoute(window.location.pathname, window.location.search);
}

function routeToPath(route: AppRoute): string {
  switch (route.name) {
    case 'home':
      return '/';
    case 'products': {
      const params = new URLSearchParams();
      if (route.categorySlug) params.set('category', route.categorySlug);
      if (route.brand) params.set('brand', route.brand);
      if (route.filter && route.filter !== 'all') params.set('filter', route.filter);
      const qs = params.toString();
      return qs ? `/products?${qs}` : '/products';
    }
    case 'product':
      return `/product/${encodeURIComponent(route.slug)}`;
    case 'categories':
      return '/categories';
    case 'wishlist':
      return '/wishlist';
    case 'cart':
      return '/cart';
    case 'checkout':
      return '/checkout';
    case 'about':
      return '/about';
    case 'contact':
      return '/contact';
    case 'terms':
      return '/terms';
    case 'faq':
      return '/faq';
    case 'admin':
      return '/admin';
    case 'not-found':
      return '/404';
  }
}

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [route, setRoute] = useState<AppRoute>(() => parseLocationToRoute());
  const [isHydrating, setIsHydrating] = useState<boolean>(true);
  const [products, setProducts] = useState<Product[]>(initialProducts);
  const [categories, setCategories] = useState<Category[]>(initialCategories);
  const [orders, setOrders] = useState<Order[]>([]);
  const [messages, setMessages] = useState<CustomerMessage[]>([]);
  const [siteContent, setSiteContent] = useState<SiteContent>(initialSiteContent);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [wishlist, setWishlist] = useState<string[]>([]);
  const [isAdminAuthenticated, setIsAdminAuthenticated] = useState<boolean>(false);
  const [adminNeedsSetup, setAdminNeedsSetup] = useState<boolean>(false);
  const [adminSetupLockedByEnv, setAdminSetupLockedByEnv] = useState<boolean>(false);
  const [adminDbUnavailable, setAdminDbUnavailable] = useState<boolean>(false);
  const [adminStatusMessage, setAdminStatusMessage] = useState<string>('');
  const [authChecking, setAuthChecking] = useState<boolean>(true);
  const [authLoading, setAuthLoading] = useState<boolean>(false);
  const [authError, setAuthError] = useState<string>('');
  const [activePanel, setActivePanel] = useState<ActivePanel>('none');
  const isCartOpen = activePanel === 'cart';
  const setIsCartOpen = useCallback((open: boolean) => {
    setActivePanel((prev) => (open ? 'cart' : prev === 'cart' ? 'none' : prev));
  }, []);
  const closeAllPanels = useCallback(() => setActivePanel('none'), []);
  const [searchQuery, setSearchQuery] = useState('');
  const [toast, setToast] = useState<ToastMessage | null>(null);
  const hydratedRef = useRef(false);

  // Hydrate storefront from PostgreSQL API (with graceful local fallback) and cart/wishlist from localStorage
  useEffect(() => {
    let active = true;
    try {
      setCart(storageService.loadCart());
      setWishlist(storageService.loadWishlist());
      setProducts(storageService.loadProducts(initialProducts));
      setCategories(storageService.loadCategories(initialCategories));
      setSiteContent(storageService.loadSiteContent(initialSiteContent));
    } catch (err) {
      console.error('[BOSHRAKOM HydrationError]', err);
    }

    apiClient
      .fetchStorefront()
      .then((data) => {
        if (!active) return;
        if (Array.isArray(data.products)) {
          setProducts(data.products);
        }
        if (Array.isArray(data.categories)) {
          setCategories(data.categories);
        }
        if (data.siteContent) {
          setSiteContent(data.siteContent);
        }
      })
      .catch((err) => {
        console.error('[BOSHRAKOM API /api/storefront Error]', err);
        if (active) {
          setToast({
            id: String(Date.now()),
            text:
              err instanceof Error && err.message
                ? `تعذّر تحميل بيانات المتجر: ${err.message}`
                : 'تعذّر الاتصال بخادم المتجر حالياً.',
            tone: 'rose',
          });
        }
      })
      .finally(() => {
        if (!active) return;
        hydratedRef.current = true;
        setIsHydrating(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const syncAdminRecords = useCallback(async () => {
    const [ordersRes, messagesRes] = await Promise.allSettled([
      apiClient.fetchOrders(),
      apiClient.fetchMessages(),
    ]);
    if (ordersRes.status === 'fulfilled') {
      setOrders(ordersRes.value);
    } else {
      console.error('[BOSHRAKOM FetchOrders]', ordersRes.reason);
    }
    if (messagesRes.status === 'fulfilled') {
      setMessages(messagesRes.value);
    } else {
      console.error('[BOSHRAKOM FetchMessages]', messagesRes.reason);
    }
  }, []);

  const refreshAdminAuthStatus = useCallback(async () => {
    setAuthChecking(true);
    try {
      const status = await apiClient.getAuthStatus();
      setAdminNeedsSetup(Boolean(status.needsSetup));
      setAdminSetupLockedByEnv(Boolean(status.setupLockedByEnv));
      setAdminDbUnavailable(Boolean(status.databaseUnavailable));
      setAdminStatusMessage(status.error || '');

      if (status.authenticated) {
        setIsAdminAuthenticated(true);
        setAuthError('');
        await syncAdminRecords();
      } else {
        setIsAdminAuthenticated(false);
        setOrders([]);
        setMessages([]);
      }
    } catch (err) {
      setIsAdminAuthenticated(false);
      setAdminDbUnavailable(true);
      setAdminStatusMessage(
        err instanceof Error && err.message
          ? `تعذّر التحقق من حالة الجلسة: ${err.message}`
          : 'تعذّر الاتصال بخادم المصادقة (/api/auth/status).'
      );
      setOrders([]);
      setMessages([]);
    } finally {
      setAuthChecking(false);
    }
  }, [syncAdminRecords]);

  // Verify HttpOnly session cookie with backend on boot
  useEffect(() => {
    void refreshAdminAuthStatus();
  }, [refreshAdminAuthStatus]);

  const scrollToTopSmooth = useCallback(() => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    window.scrollTo({ top: 0, behavior: prefersReduced ? 'auto' : 'smooth' });
  }, []);

  useEffect(() => {
    const syncRoute = () => {
      setRoute(parseLocationToRoute());
      setActivePanel('none');
      scrollToTopSmooth();
    };
    window.addEventListener('popstate', syncRoute);
    window.addEventListener('hashchange', syncRoute);
    return () => {
      window.removeEventListener('popstate', syncRoute);
      window.removeEventListener('hashchange', syncRoute);
    };
  }, [scrollToTopSmooth]);

  const storageWarnedRef = useRef(false);
  const handleSaveResult = useCallback((ok: boolean) => {
    if (!ok && !storageWarnedRef.current) {
      storageWarnedRef.current = true;
      setToast({
        id: String(Date.now()),
        text: 'تعذّر حفظ التغييرات محلياً، قد تكون ذاكرة المتصفح ممتلئة.',
        tone: 'rose',
      });
    }
  }, []);

  useEffect(() => {
    if (!hydratedRef.current) return;
    handleSaveResult(storageService.saveProducts(products));
  }, [products, handleSaveResult]);

  useEffect(() => {
    if (!hydratedRef.current) return;
    handleSaveResult(storageService.saveCategories(categories));
  }, [categories, handleSaveResult]);

  useEffect(() => {
    if (!hydratedRef.current) return;
    handleSaveResult(storageService.saveSiteContent(siteContent));
  }, [siteContent, handleSaveResult]);

  useEffect(() => {
    if (!hydratedRef.current) return;
    handleSaveResult(storageService.saveCart(cart));
  }, [cart, handleSaveResult]);

  useEffect(() => {
    if (!hydratedRef.current) return;
    handleSaveResult(storageService.saveWishlist(wishlist));
  }, [wishlist, handleSaveResult]);

  // Never persist admin auth flags in localStorage; sessions are verified strictly via HttpOnly cookie.

  const showToast = useCallback(
    (text: string, toneOrOptions: ToastTone | ShowToastOptions = 'plum') => {
      const id = String(Date.now());
      if (typeof toneOrOptions === 'string') {
        setToast({ id, text, tone: toneOrOptions });
      } else {
        setToast({
          id,
          text,
          tone: toneOrOptions.tone || 'plum',
          actionLabel: toneOrOptions.actionLabel,
          onAction: toneOrOptions.onAction,
        });
      }
    },
    []
  );

  const dismissToast = useCallback(() => setToast(null), []);

  useEffect(() => {
    if (!toast) return;
    const duration = toast.actionLabel ? 5500 : 3000;
    const timer = window.setTimeout(() => setToast(null), duration);
    return () => window.clearTimeout(timer);
  }, [toast]);

  useEffect(() => {
    if (activePanel === 'none') return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (document.querySelector('[role="alertdialog"]')) return;
        setActivePanel('none');
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activePanel]);

  const navigate = useCallback(
    (next: AppRoute) => {
      const targetPath = routeToPath(next);
      setRoute(next);
      setActivePanel('none');
      const currentUrl = `${window.location.pathname}${window.location.search}${window.location.hash}`;
      if (currentUrl !== targetPath) {
        window.history.pushState(null, '', targetPath);
      }
      scrollToTopSmooth();
    },
    [scrollToTopSmooth]
  );

  const getCategoryById = useCallback(
    (id: string) => categories.find((c) => c.id === id),
    [categories]
  );

  const getProductById = useCallback(
    (id: string) => products.find((p) => p.id === id),
    [products]
  );

  const cartRef = useRef<CartItem[]>(cart);
  useEffect(() => {
    cartRef.current = cart;
  }, [cart]);

  const addMultipleToCart = useCallback(
    (entries: { product: Product; variant: string; quantity: number }[], openDrawer = false) => {
      const validRequests = entries.filter((e) => e.quantity > 0);
      if (validRequests.length === 0) return;

      const nextCart = [...cartRef.current];
      let addedVariantLines = 0;
      let totalAddedQty = 0;
      let cappedCount = 0;
      let lastAddedLabel = '';
      let firstUnavailable = '';

      for (const entry of validRequests) {
        const chosenVariant = entry.variant || getFirstAvailableVariantName(entry.product);
        if (!isVariantAvailable(entry.product, chosenVariant)) {
          if (!firstUnavailable) firstUnavailable = chosenVariant;
          continue;
        }
        const maxStock = getEffectiveStock(entry.product, chosenVariant);
        const idx = nextCart.findIndex(
          (item) => item.productId === entry.product.id && item.variant === chosenVariant
        );
        if (idx >= 0) {
          const currentQty = nextCart[idx].quantity;
          const desired = currentQty + entry.quantity;
          const clamped = maxStock !== null ? Math.min(desired, maxStock) : desired;
          if (maxStock !== null && desired > maxStock) cappedCount += 1;
          const delta = clamped - currentQty;
          if (delta > 0) {
            nextCart[idx] = { ...nextCart[idx], quantity: clamped };
            addedVariantLines += 1;
            totalAddedQty += delta;
            lastAddedLabel = `${entry.product.name} — ${chosenVariant}`;
          }
        } else {
          const initialQty = maxStock !== null ? Math.min(entry.quantity, maxStock) : entry.quantity;
          if (maxStock !== null && entry.quantity > maxStock) cappedCount += 1;
          if (initialQty > 0) {
            nextCart.push({
              productId: entry.product.id,
              variant: chosenVariant,
              quantity: initialQty,
            });
            addedVariantLines += 1;
            totalAddedQty += initialQty;
            lastAddedLabel = `${entry.product.name} — ${chosenVariant}`;
          }
        }
      }

      if (addedVariantLines === 0) {
        showToast(
          firstUnavailable
            ? `الخيار «${firstUnavailable}» غير متوفر حالياً`
            : 'تم بلوغ الحد الأقصى المتوفر في المخزون للخيارات المختارة',
          'rose'
        );
        return;
      }

      cartRef.current = nextCart;
      setCart(nextCart);

      if (addedVariantLines === 1 && cappedCount === 0) {
        showToast(`تمت إضافة «${lastAddedLabel}» للسلة`, 'plum');
      } else if (cappedCount > 0) {
        showToast(
          `تمت إضافة ${formatPiecesArabic(totalAddedQty)} للسلة (تم تعديل بعض الكميات حسب المتوفر)`,
          'gold'
        );
      } else {
        const typesLabel =
          addedVariantLines === 2
            ? 'نوعين'
            : addedVariantLines <= 10
            ? `${addedVariantLines} أنواع`
            : `${addedVariantLines} نوعاً`;
        showToast(
          `تمت إضافة ${typesLabel} للسلة (${formatPiecesArabic(totalAddedQty)})`,
          'plum'
        );
      }

      if (openDrawer) setActivePanel('cart');
    },
    [showToast]
  );

  const addToCart = useCallback(
    (product: Product, variant?: string, quantity = 1, openDrawer = false) => {
      const chosenVariant = variant || getFirstAvailableVariantName(product);
      if (!isVariantAvailable(product, chosenVariant)) {
        showToast(
          hasRichVariants(product)
            ? `الخيار «${chosenVariant}» غير متوفر حالياً`
            : 'هذا المنتج غير متوفر حالياً',
          'rose'
        );
        return;
      }
      const maxStock = getEffectiveStock(product, chosenVariant);
      const nextCart = [...cartRef.current];
      const idx = nextCart.findIndex(
        (item) => item.productId === product.id && item.variant === chosenVariant
      );
      let blockedByStock = false;
      if (idx >= 0) {
        const desired = nextCart[idx].quantity + quantity;
        const clamped = maxStock !== null ? Math.min(desired, maxStock) : desired;
        if (maxStock !== null && desired > maxStock) blockedByStock = true;
        if (clamped !== nextCart[idx].quantity) {
          nextCart[idx] = { ...nextCart[idx], quantity: clamped };
        }
      } else {
        const initialQty = maxStock !== null ? Math.min(quantity, maxStock) : quantity;
        if (maxStock !== null && quantity > maxStock) blockedByStock = true;
        if (initialQty > 0) {
          nextCart.push({ productId: product.id, variant: chosenVariant, quantity: initialQty });
        }
      }
      cartRef.current = nextCart;
      setCart(nextCart);
      if (blockedByStock && maxStock !== null) {
        showToast(`الحد الأقصى المتوفر لـ «${chosenVariant}» هو ${formatPiecesArabic(maxStock)}`, 'rose');
      } else {
        showToast(
          hasRichVariants(product)
            ? `تمت إضافة «${product.name} — ${chosenVariant}» للسلة`
            : `تمت إضافة «${product.name}» للسلة`,
          'plum'
        );
      }
      if (openDrawer) setActivePanel('cart');
    },
    [showToast]
  );

  const orderMultipleNow = useCallback(
    (entries: { product: Product; variant: string; quantity: number }[]) => {
      const validRequests = entries.filter((e) => e.quantity > 0);
      if (validRequests.length === 0) return;

      const nextCart = [...cartRef.current];
      let addedCount = 0;
      let anyCapped = false;

      for (const entry of validRequests) {
        const chosenVariant = entry.variant || getFirstAvailableVariantName(entry.product);
        if (!isVariantAvailable(entry.product, chosenVariant)) continue;
        const maxStock = getEffectiveStock(entry.product, chosenVariant);
        const clampedQty = maxStock !== null ? Math.min(entry.quantity, maxStock) : entry.quantity;
        if (maxStock !== null && entry.quantity > maxStock) anyCapped = true;
        if (clampedQty <= 0) continue;

        const idx = nextCart.findIndex(
          (item) => item.productId === entry.product.id && item.variant === chosenVariant
        );
        if (idx >= 0) {
          nextCart[idx] = { ...nextCart[idx], quantity: clampedQty };
        } else {
          nextCart.push({
            productId: entry.product.id,
            variant: chosenVariant,
            quantity: clampedQty,
          });
        }
        addedCount += 1;
      }

      if (addedCount === 0) {
        showToast('الخيارات المختارة غير متوفرة حالياً', 'rose');
        return;
      }

      if (anyCapped) {
        showToast('تم ضبط بعض الكميات للحد الأقصى المتوفر في المخزون', 'gold');
      }
      cartRef.current = nextCart;
      setCart(nextCart);
      navigate({ name: 'checkout' });
    },
    [navigate, showToast]
  );

  const orderNow = useCallback(
    (product: Product, variant?: string, quantity = 1) => {
      const chosenVariant = variant || getFirstAvailableVariantName(product);
      if (!isVariantAvailable(product, chosenVariant)) {
        showToast(
          hasRichVariants(product)
            ? `الخيار «${chosenVariant}» غير متوفر حالياً`
            : 'هذا المنتج غير متوفر حالياً',
          'rose'
        );
        return;
      }
      const maxStock = getEffectiveStock(product, chosenVariant);
      const clampedQty = maxStock !== null ? Math.min(quantity, maxStock) : quantity;
      if (maxStock !== null && quantity > maxStock) {
        showToast(`الكمية المتوفرة لـ «${chosenVariant}» هي ${formatPiecesArabic(maxStock)} فقط`, 'rose');
      }
      const nextCart = [...cartRef.current];
      const idx = nextCart.findIndex(
        (item) => item.productId === product.id && item.variant === chosenVariant
      );
      if (idx >= 0) {
        nextCart[idx] = { ...nextCart[idx], quantity: clampedQty };
      } else {
        nextCart.push({ productId: product.id, variant: chosenVariant, quantity: clampedQty });
      }
      cartRef.current = nextCart;
      setCart(nextCart);
      navigate({ name: 'checkout' });
    },
    [navigate, showToast]
  );

  const updateCartQuantity = useCallback(
    (productId: string, variant: string, quantity: number) => {
      if (quantity <= 0) {
        setCart((prev) => {
          const removed = prev.find(
            (item) => item.productId === productId && item.variant === variant
          );
          if (removed) {
            showToast('تمت إزالة المنتج من السلة', {
              tone: 'plum',
              actionLabel: 'تراجع',
              onAction: () => {
                setCart((current) => {
                  const exists = current.some(
                    (c) => c.productId === removed.productId && c.variant === removed.variant
                  );
                  return exists ? current : [...current, removed];
                });
                setToast(null);
              },
            });
          }
          return prev.filter((item) => !(item.productId === productId && item.variant === variant));
        });
        return;
      }
      const prod = products.find((p) => p.id === productId);
      const maxStock = prod ? getEffectiveStock(prod, variant) : null;
      const clampedQty = maxStock !== null ? Math.min(quantity, maxStock) : quantity;
      if (maxStock !== null && quantity > maxStock) {
        showToast(`الكمية المتوفرة لـ «${variant}» هي ${formatPiecesArabic(maxStock)} فقط`, 'rose');
      }
      setCart((prev) =>
        prev.map((item) =>
          item.productId === productId && item.variant === variant
            ? { ...item, quantity: clampedQty }
            : item
        )
      );
    },
    [products, showToast]
  );

  const removeFromCart = useCallback(
    (productId: string, variant: string) => {
      setCart((prev) => {
        const removed = prev.find(
          (item) => item.productId === productId && item.variant === variant
        );
        if (removed) {
          showToast('تم حذف المنتج من السلة', {
            tone: 'plum',
            actionLabel: 'تراجع',
            onAction: () => {
              setCart((current) => {
                const exists = current.some(
                  (c) => c.productId === removed.productId && c.variant === removed.variant
                );
                return exists ? current : [...current, removed];
              });
              setToast(null);
            },
          });
        }
        return prev.filter((item) => !(item.productId === productId && item.variant === variant));
      });
    },
    [showToast]
  );

  const clearCart = useCallback(() => {
    cartRef.current = [];
    setCart([]);
  }, []);

  const toggleWishlist = useCallback(
    (productId: string) => {
      setWishlist((prev) => {
        const exists = prev.includes(productId);
        if (exists) {
          showToast('تمت إزالة المنتج من المفضلة', 'rose');
          return prev.filter((id) => id !== productId);
        }
        showToast('تم حفظ المنتج في المفضلة', 'gold');
        return [...prev, productId];
      });
    },
    [showToast]
  );

  const isInWishlist = useCallback((productId: string) => wishlist.includes(productId), [wishlist]);

  const cartCount = useMemo(() => cart.reduce((sum, item) => sum + item.quantity, 0), [cart]);

  const cartSubtotal = useMemo(
    () =>
      cart.reduce((sum, item) => {
        const prod = products.find((p) => p.id === item.productId);
        return sum + (prod ? getEffectiveUnitPrice(prod, item.variant) * item.quantity : 0);
      }, 0),
    [cart, products]
  );

  const wishlistCount = useMemo(
    () => wishlist.filter((id) => products.some((p) => p.id === id)).length,
    [wishlist, products]
  );

  const availableBrands = useMemo(() => {
    const set = new Set<string>();
    products.forEach((p) => {
      if (p.brand.trim()) set.add(p.brand.trim());
    });
    return Array.from(set);
  }, [products]);

  const handleAdminApiError = useCallback(
    (err: unknown, fallbackMessage: string) => {
      const status =
        err && typeof err === 'object' && 'status' in err
          ? (err as { status?: number }).status
          : undefined;
      if (status === 401) {
        setIsAdminAuthenticated(false);
        setOrders([]);
        setMessages([]);
        setAuthError('انتهت صلاحية الجلسة، يرجى تسجيل الدخول مجدداً.');
        showToast('انتهت صلاحية الجلسة، يرجى تسجيل الدخول مجدداً', 'rose');
        return;
      }
      const msg = err instanceof Error && err.message ? err.message : fallbackMessage;
      showToast(msg, 'rose');
    },
    [showToast]
  );

  // Real-Time Admin SSE Stream: active ONLY while authenticated inside Admin Dashboard
  const sseRef = useRef<EventSource | null>(null);
  useEffect(() => {
    if (!isAdminAuthenticated || route.name !== 'admin' || typeof EventSource === 'undefined') {
      if (sseRef.current) {
        sseRef.current.close();
        sseRef.current = null;
      }
      return;
    }

    let disposed = false;
    let reconnectAttempt = 0;
    let hadDisconnect = false;
    let reconnectTimer: number | null = null;
    let fallbackPollTimer: number | null = null;

    const clearTimers = () => {
      if (reconnectTimer !== null) {
        window.clearTimeout(reconnectTimer);
        reconnectTimer = null;
      }
      if (fallbackPollTimer !== null) {
        window.clearInterval(fallbackPollTimer);
        fallbackPollTimer = null;
      }
    };

    const startFallbackPolling = () => {
      if (fallbackPollTimer !== null) return;
      fallbackPollTimer = window.setInterval(() => {
        if (disposed || document.visibilityState !== 'visible') return;
        void syncAdminRecords();
      }, 25_000);
    };

    const connect = () => {
      if (disposed) return;

      // Prevent duplicate SSE connections
      if (sseRef.current) {
        sseRef.current.close();
        sseRef.current = null;
      }

      const es = new EventSource(buildApiUrl('/api/admin/events'), { withCredentials: true });
      sseRef.current = es;

      es.addEventListener('connected', () => {
        if (disposed) return;
        const wasDisconnected = hadDisconnect;
        reconnectAttempt = 0;
        hadDisconnect = false;
        if (fallbackPollTimer !== null) {
          window.clearInterval(fallbackPollTimer);
          fallbackPollTimer = null;
        }
        if (wasDisconnected) {
          void syncAdminRecords();
        }
      });

      es.addEventListener('order:created', (event) => {
        if (disposed) return;
        try {
          const incoming = JSON.parse((event as MessageEvent<string>).data) as Order;
          if (!incoming?.id) return;
          setOrders((prev) => (prev.some((o) => o.id === incoming.id) ? prev : [incoming, ...prev]));
          showToast(`وصل طلب جديد رقم ${incoming.orderNumber}`, 'gold');
        } catch {
          // Ignore malformed SSE payload
        }
      });

      es.addEventListener('order:updated', (event) => {
        if (disposed) return;
        try {
          const payload = JSON.parse((event as MessageEvent<string>).data) as {
            id?: string;
            status?: OrderStatus;
          };
          if (!payload?.id || !payload?.status) return;
          setOrders((prev) =>
            prev.map((ord) => (ord.id === payload.id ? { ...ord, status: payload.status! } : ord))
          );
        } catch {
          // Ignore malformed SSE payload
        }
      });

      es.addEventListener('message:created', (event) => {
        if (disposed) return;
        try {
          const incoming = JSON.parse((event as MessageEvent<string>).data) as CustomerMessage;
          if (!incoming?.id) return;
          setMessages((prev) => (prev.some((m) => m.id === incoming.id) ? prev : [incoming, ...prev]));
          showToast(`رسالة جديدة من ${incoming.customerName}`, 'plum');
        } catch {
          // Ignore malformed SSE payload
        }
      });

      es.addEventListener('message:updated', (event) => {
        if (disposed) return;
        try {
          const payload = JSON.parse((event as MessageEvent<string>).data) as {
            id?: string;
            status?: MessageStatus;
          };
          if (!payload?.id || !payload?.status) return;
          setMessages((prev) =>
            prev.map((m) => (m.id === payload.id ? { ...m, status: payload.status! } : m))
          );
        } catch {
          // Ignore malformed SSE payload
        }
      });

      es.addEventListener('catalog:updated', () => {
        if (disposed) return;
        apiClient
          .fetchStorefront()
          .then((fresh) => {
            if (disposed) return;
            if (Array.isArray(fresh.products)) setProducts(fresh.products);
            if (Array.isArray(fresh.categories)) setCategories(fresh.categories);
            if (fresh.siteContent) setSiteContent(fresh.siteContent);
          })
          .catch(() => undefined);
      });

      es.onerror = () => {
        if (disposed) return;
        hadDisconnect = true;
        es.close();
        if (sseRef.current === es) {
          sseRef.current = null;
        }
        startFallbackPolling();

        // Check session validity periodically on repeated reconnect failures
        if (reconnectAttempt >= 2) {
          apiClient
            .verifyAdmin()
            .catch((err) => {
              const status =
                err && typeof err === 'object' && 'status' in err
                  ? (err as { status?: number }).status
                  : undefined;
              if (status === 401 && !disposed) {
                setIsAdminAuthenticated(false);
                setOrders([]);
                setMessages([]);
                setAuthError('انتهت صلاحية الجلسة، يرجى تسجيل الدخول مجدداً.');
              }
            });
        }

        const baseDelay = Math.min(30_000, 2000 * 2 ** Math.min(reconnectAttempt, 4));
        const jitter = Math.floor(Math.random() * 800);
        reconnectAttempt += 1;
        reconnectTimer = window.setTimeout(() => {
          reconnectTimer = null;
          connect();
        }, baseDelay + jitter);
      };
    };

    connect();

    return () => {
      disposed = true;
      clearTimers();
      if (sseRef.current) {
        sseRef.current.close();
        sseRef.current = null;
      }
    };
  }, [isAdminAuthenticated, route.name, showToast, syncAdminRecords]);

  const placeOrder = useCallback(
    async (customer: CustomerInfo, clientRequestId?: string): Promise<Order> => {
      const checkoutItems = cart.map((it) => ({
        productId: it.productId,
        variant: it.variant,
        quantity: it.quantity,
      }));
      const savedOrder = await apiClient.createOrder(customer, checkoutItems, clientRequestId);
      if (isAdminAuthenticated) {
        setOrders((prev) => [savedOrder, ...prev.filter((o) => o.id !== savedOrder.id)]);
      }
      showToast(`تم تأكيد وحفظ الطلب رقم ${savedOrder.orderNumber}`, 'gold');

      // Refresh storefront products so updated per-variant stock reflects immediately
      apiClient
        .fetchStorefront()
        .then((fresh) => {
          if (Array.isArray(fresh.products) && fresh.products.length > 0) {
            setProducts(fresh.products);
          }
        })
        .catch(() => undefined);

      return savedOrder;
    },
    [cart, isAdminAuthenticated, showToast]
  );

  const updateOrderStatus = useCallback(
    async (orderId: string, status: OrderStatus): Promise<boolean> => {
      if (!isAdminAuthenticated) return false;
      const previous = orders.find((o) => o.id === orderId)?.status;
      setOrders((prev) => prev.map((ord) => (ord.id === orderId ? { ...ord, status } : ord)));
      try {
        await apiClient.updateOrderStatus(orderId, status);
        showToast('تم تحديث حالة الطلب', 'plum');
        return true;
      } catch (err) {
        console.error('[BOSHRAKOM UpdateOrderStatus]', err);
        if (previous) {
          setOrders((prev) => prev.map((ord) => (ord.id === orderId ? { ...ord, status: previous } : ord)));
        }
        handleAdminApiError(err, 'تعذّر حفظ حالة الطلب في قاعدة البيانات');
        return false;
      }
    },
    [handleAdminApiError, isAdminAuthenticated, orders, showToast]
  );

  const updateMessageStatus = useCallback(
    async (messageId: string, status: MessageStatus): Promise<boolean> => {
      if (!isAdminAuthenticated) return false;
      const previous = messages.find((m) => m.id === messageId)?.status;
      setMessages((prev) => prev.map((m) => (m.id === messageId ? { ...m, status } : m)));
      try {
        await apiClient.updateMessageStatus(messageId, status);
        showToast('تم تحديث حالة الرسالة', 'plum');
        return true;
      } catch (err) {
        console.error('[BOSHRAKOM UpdateMessageStatus]', err);
        if (previous) {
          setMessages((prev) => prev.map((m) => (m.id === messageId ? { ...m, status: previous } : m)));
        }
        handleAdminApiError(err, 'تعذّر تحديث حالة الرسالة');
        return false;
      }
    },
    [handleAdminApiError, isAdminAuthenticated, messages, showToast]
  );

  const addProduct = useCallback(
    async (product: Omit<Product, 'id' | 'createdAt'>): Promise<Product | null> => {
      if (!isAdminAuthenticated) return null;
      try {
        const saved = await apiClient.createProduct(product);
        setProducts((prev) => [saved, ...prev]);
        showToast(`تمت إضافة المنتج «${saved.name}»`, 'gold');
        return saved;
      } catch (err) {
        console.error('[BOSHRAKOM CreateProduct]', err);
        handleAdminApiError(err, 'تعذّر حفظ المنتج في قاعدة البيانات');
        return null;
      }
    },
    [handleAdminApiError, isAdminAuthenticated, showToast]
  );

  const updateProduct = useCallback(
    async (id: string, updates: Partial<Omit<Product, 'id'>>): Promise<boolean> => {
      if (!isAdminAuthenticated) return false;
      try {
        const saved = await apiClient.updateProduct(id, updates);
        setProducts((prev) => prev.map((p) => (p.id === id ? saved : p)));
        showToast('تم حفظ تعديلات المنتج', 'plum');
        return true;
      } catch (err) {
        console.error('[BOSHRAKOM UpdateProduct]', err);
        handleAdminApiError(err, 'تعذّر تحديث المنتج في قاعدة البيانات');
        return false;
      }
    },
    [handleAdminApiError, isAdminAuthenticated, showToast]
  );

  const deleteProduct = useCallback(
    async (id: string): Promise<boolean> => {
      if (!isAdminAuthenticated) return false;
      try {
        await apiClient.deleteProduct(id);
        setProducts((prev) => prev.filter((p) => p.id !== id));
        setCart((prev) => prev.filter((c) => c.productId !== id));
        setWishlist((prev) => prev.filter((w) => w !== id));
        showToast('تم حذف المنتج', 'rose');
        return true;
      } catch (err) {
        console.error('[BOSHRAKOM DeleteProduct]', err);
        handleAdminApiError(err, 'تعذّر حذف المنتج');
        return false;
      }
    },
    [handleAdminApiError, isAdminAuthenticated, showToast]
  );

  const addCategory = useCallback(
    async (category: Omit<Category, 'id'>): Promise<Category | null> => {
      if (!isAdminAuthenticated) return null;
      try {
        const saved = await apiClient.createCategory(category);
        setCategories((prev) => [...prev, saved]);
        showToast(`تمت إضافة تصنيف «${saved.name}»`, 'gold');
        return saved;
      } catch (err) {
        console.error('[BOSHRAKOM CreateCategory]', err);
        handleAdminApiError(err, 'تعذّر حفظ التصنيف في قاعدة البيانات');
        return null;
      }
    },
    [handleAdminApiError, isAdminAuthenticated, showToast]
  );

  const updateCategory = useCallback(
    async (id: string, updates: Partial<Omit<Category, 'id'>>): Promise<boolean> => {
      if (!isAdminAuthenticated) return false;
      try {
        const saved = await apiClient.updateCategory(id, updates);
        setCategories((prev) => prev.map((c) => (c.id === id ? saved : c)));
        showToast('تم تحديث التصنيف', 'plum');
        return true;
      } catch (err) {
        console.error('[BOSHRAKOM UpdateCategory]', err);
        handleAdminApiError(err, 'تعذّر تحديث التصنيف في قاعدة البيانات');
        return false;
      }
    },
    [handleAdminApiError, isAdminAuthenticated, showToast]
  );

  const deleteCategory = useCallback(
    async (id: string): Promise<boolean> => {
      if (!isAdminAuthenticated) return false;
      try {
        await apiClient.deleteCategory(id);
        setCategories((prev) => prev.filter((c) => c.id !== id));
        setProducts((prev) => prev.map((p) => (p.categoryId === id ? { ...p, categoryId: '' } : p)));
        showToast('تم حذف التصنيف', 'rose');
        return true;
      } catch (err) {
        console.error('[BOSHRAKOM DeleteCategory]', err);
        handleAdminApiError(err, 'تعذّر حذف التصنيف من قاعدة البيانات');
        return false;
      }
    },
    [handleAdminApiError, isAdminAuthenticated, showToast]
  );

  const updateSiteContent = useCallback(
    async (updates: Partial<SiteContent>): Promise<boolean> => {
      if (!isAdminAuthenticated) return false;
      try {
        const saved = await apiClient.updateSiteContent(updates);
        setSiteContent(saved);
        showToast('تم حفظ محتوى الموقع', 'gold');
        return true;
      } catch (err) {
        console.error('[BOSHRAKOM UpdateSiteContent]', err);
        handleAdminApiError(err, 'تعذّر حفظ محتوى الموقع في قاعدة البيانات');
        return false;
      }
    },
    [handleAdminApiError, isAdminAuthenticated, showToast]
  );

  const resetDemoData = useCallback(async (): Promise<boolean> => {
    if (!isAdminAuthenticated) return false;
    try {
      const data = await apiClient.resetDatabase();
      storageService.clearAllDemoData();
      setCart([]);
      setWishlist([]);
      setProducts(data.products);
      setCategories(data.categories);
      setOrders(data.orders);
      setSiteContent(data.siteContent);
      showToast('تمت استعادة البيانات الافتراضية في قاعدة البيانات', 'plum');
      return true;
    } catch (err) {
      console.error('[BOSHRAKOM ResetDatabase]', err);
      handleAdminApiError(err, 'تعذّر استعادة البيانات في قاعدة البيانات');
      return false;
    }
  }, [handleAdminApiError, isAdminAuthenticated, showToast]);

  const setupAdminAccount = useCallback(
    async (password: string, confirmPassword: string): Promise<boolean> => {
      setAuthLoading(true);
      setAuthError('');
      try {
        await apiClient.setupAdmin(password, confirmPassword);
        setIsAdminAuthenticated(true);
        setAdminNeedsSetup(false);
        setAdminDbUnavailable(false);
        setAdminStatusMessage('');
        await syncAdminRecords();
        showToast('تم إنشاء حساب المدير بنجاح', 'gold');
        return true;
      } catch (err) {
        const message =
          err instanceof Error ? err.message : 'تعذّر إكمال إعداد حساب المدير حالياً.';
        setAuthError(message);
        return false;
      } finally {
        setAuthLoading(false);
      }
    },
    [showToast, syncAdminRecords]
  );

  const loginAdminWithPassword = useCallback(
    async (password: string): Promise<boolean> => {
      setAuthLoading(true);
      setAuthError('');
      try {
        await apiClient.loginAdmin(password);
        setIsAdminAuthenticated(true);
        setAdminNeedsSetup(false);
        setAdminDbUnavailable(false);
        await syncAdminRecords();
        showToast('مرحباً بك في لوحة إدارة المتجر', 'plum');
        return true;
      } catch (err) {
        const message =
          err instanceof Error ? err.message : 'تعذّر تسجيل الدخول. حاول مرة أخرى.';
        setAuthError(message);
        setIsAdminAuthenticated(false);
        return false;
      } finally {
        setAuthLoading(false);
      }
    },
    [showToast, syncAdminRecords]
  );

  const changeAdminPassword = useCallback(
    async (
      currentPassword: string,
      newPassword: string,
      confirmNewPassword: string
    ): Promise<{ ok: boolean; message: string }> => {
      try {
        const res = await apiClient.changeAdminPassword(
          currentPassword,
          newPassword,
          confirmNewPassword
        );
        // Backend invalidated all sessions — require immediate re-login
        setIsAdminAuthenticated(false);
        setOrders([]);
        setMessages([]);
        setAuthError('');
        showToast(res.message, 'gold');
        return { ok: true, message: res.message };
      } catch (err) {
        const status = err && typeof err === 'object' && 'status' in err ? (err as { status?: number }).status : undefined;
        const message =
          err instanceof Error ? err.message : 'تعذّر تغيير كلمة المرور حالياً.';
        if (status === 401 && message.includes('انتهت الجلسة')) {
          setIsAdminAuthenticated(false);
          setOrders([]);
          setMessages([]);
        }
        return { ok: false, message };
      }
    },
    [showToast]
  );

  const logoutAdminDemo = useCallback(async () => {
    try {
      await apiClient.logoutAdmin();
    } catch {
      // Clear local UI state regardless of network failure
    }
    if (sseRef.current) {
      sseRef.current.close();
      sseRef.current = null;
    }
    setIsAdminAuthenticated(false);
    setAuthError('');
    setOrders([]);
    setMessages([]);
    showToast('تم تسجيل الخروج', 'plum');
  }, [showToast]);

  const value = useMemo<StoreContextValue>(
    () => ({
      route,
      navigate,
      isHydrating,
      products,
      categories,
      orders,
      messages,
      siteContent,
      cart,
      cartCount,
      cartSubtotal,
      wishlist,
      wishlistCount,
      activePanel,
      setActivePanel,
      closeAllPanels,
      isCartOpen,
      setIsCartOpen,
      searchQuery,
      setSearchQuery,
      toast,
      showToast,
      dismissToast,
      addToCart,
      addMultipleToCart,
      orderNow,
      orderMultipleNow,
      updateCartQuantity,
      removeFromCart,
      clearCart,
      toggleWishlist,
      isInWishlist,
      placeOrder,
      updateOrderStatus,
      updateMessageStatus,
      addProduct,
      updateProduct,
      deleteProduct,
      addCategory,
      updateCategory,
      deleteCategory,
      updateSiteContent,
      resetDemoData,
      isAdminAuthenticated,
      adminNeedsSetup,
      adminSetupLockedByEnv,
      adminDbUnavailable,
      adminStatusMessage,
      authChecking,
      authLoading,
      authError,
      setupAdminAccount,
      loginAdminWithPassword,
      changeAdminPassword,
      logoutAdminDemo,
      refreshAdminAuthStatus,
      getCategoryById,
      getProductById,
      availableBrands,
    }),
    [
      route,
      navigate,
      isHydrating,
      products,
      categories,
      orders,
      messages,
      siteContent,
      cart,
      cartCount,
      cartSubtotal,
      wishlist,
      wishlistCount,
      activePanel,
      closeAllPanels,
      isCartOpen,
      setIsCartOpen,
      searchQuery,
      toast,
      showToast,
      dismissToast,
      addToCart,
      addMultipleToCart,
      orderNow,
      orderMultipleNow,
      updateCartQuantity,
      removeFromCart,
      clearCart,
      toggleWishlist,
      isInWishlist,
      placeOrder,
      updateOrderStatus,
      updateMessageStatus,
      addProduct,
      updateProduct,
      deleteProduct,
      addCategory,
      updateCategory,
      deleteCategory,
      updateSiteContent,
      resetDemoData,
      isAdminAuthenticated,
      adminNeedsSetup,
      adminSetupLockedByEnv,
      adminDbUnavailable,
      adminStatusMessage,
      authChecking,
      authLoading,
      authError,
      setupAdminAccount,
      loginAdminWithPassword,
      changeAdminPassword,
      logoutAdminDemo,
      refreshAdminAuthStatus,
      getCategoryById,
      getProductById,
      availableBrands,
    ]
  );

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore(): StoreContextValue {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useStore must be used within StoreProvider');
  return ctx;
}
