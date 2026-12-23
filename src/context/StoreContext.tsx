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
  initialOrders,
  initialProducts,
  initialSiteContent,
} from '../data/mockData';
import { apiClient } from '../services/apiClient';
import { storageService } from '../services/storageService';
import {
  getEffectiveImage,
  getEffectiveStock,
  getEffectiveUnitPrice,
  getFirstAvailableVariantName,
  hasRichVariants,
  isVariantAvailable,
} from '../utils/variants';
import type {
  AppRoute,
  CartItem,
  Category,
  CustomerInfo,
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
  orderNow: (product: Product, variant?: string, quantity?: number) => void;
  updateCartQuantity: (productId: string, variant: string, quantity: number) => void;
  removeFromCart: (productId: string, variant: string) => void;
  clearCart: () => void;
  // Wishlist actions
  toggleWishlist: (productId: string) => void;
  isInWishlist: (productId: string) => boolean;
  // Order actions
  placeOrder: (customer: CustomerInfo) => Order;
  updateOrderStatus: (orderId: string, status: OrderStatus) => void;
  // Admin Product CRUD
  addProduct: (product: Omit<Product, 'id' | 'createdAt'>) => Product;
  updateProduct: (id: string, updates: Partial<Omit<Product, 'id'>>) => void;
  deleteProduct: (id: string) => void;
  // Admin Category CRUD
  addCategory: (category: Omit<Category, 'id'>) => Category;
  updateCategory: (id: string, updates: Partial<Omit<Category, 'id'>>) => void;
  deleteCategory: (id: string) => void;
  // Admin Site Content
  updateSiteContent: (updates: Partial<SiteContent>) => void;
  resetDemoData: () => void;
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

function parseHashToRoute(): AppRoute {
  if (typeof window === 'undefined') return { name: 'home' };
  const raw = window.location.hash.replace(/^#/, '') || '/';
  const [pathPart, queryPart] = raw.split('?');
  const params = new URLSearchParams(queryPart || '');
  const segments = pathPart.split('/').filter(Boolean);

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

function routeToHash(route: AppRoute): string {
  switch (route.name) {
    case 'home':
      return '#/';
    case 'products': {
      const params = new URLSearchParams();
      if (route.categorySlug) params.set('category', route.categorySlug);
      if (route.brand) params.set('brand', route.brand);
      if (route.filter && route.filter !== 'all') params.set('filter', route.filter);
      const qs = params.toString();
      return qs ? `#/products?${qs}` : '#/products';
    }
    case 'product':
      return `#/product/${encodeURIComponent(route.slug)}`;
    case 'categories':
      return '#/categories';
    case 'wishlist':
      return '#/wishlist';
    case 'cart':
      return '#/cart';
    case 'checkout':
      return '#/checkout';
    case 'about':
      return '#/about';
    case 'contact':
      return '#/contact';
    case 'terms':
      return '#/terms';
    case 'faq':
      return '#/faq';
    case 'admin':
      return '#/admin';
    case 'not-found':
      return '#/404';
  }
}

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [route, setRoute] = useState<AppRoute>(() => parseHashToRoute());
  const [isHydrating, setIsHydrating] = useState<boolean>(true);
  const [products, setProducts] = useState<Product[]>(initialProducts);
  const [categories, setCategories] = useState<Category[]>(initialCategories);
  const [orders, setOrders] = useState<Order[]>([]);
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
        if (Array.isArray(data.products) && data.products.length > 0) {
          setProducts(data.products);
        }
        if (Array.isArray(data.categories) && data.categories.length > 0) {
          setCategories(data.categories);
        }
        if (data.siteContent) {
          setSiteContent(data.siteContent);
        }
      })
      .catch((err) => {
        console.error('[BOSHRAKOM API Storefront Fallback]', err);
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
        try {
          const dbOrders = await apiClient.fetchOrders();
          setOrders(dbOrders);
        } catch (err) {
          console.error('[BOSHRAKOM FetchOrders]', err);
        }
      } else {
        setIsAdminAuthenticated(false);
        setOrders([]);
      }
    } catch {
      setIsAdminAuthenticated(false);
      setOrders([]);
      setAdminDbUnavailable(true);
      setAdminStatusMessage('تعذّر التحقق من حالة حساب المدير حالياً.');
    } finally {
      setAuthChecking(false);
    }
  }, []);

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
    const onHashChange = () => {
      setRoute(parseHashToRoute());
      scrollToTopSmooth();
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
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
    handleSaveResult(storageService.saveOrders(orders));
  }, [orders, handleSaveResult]);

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
        setActivePanel('none');
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activePanel]);

  const navigate = useCallback(
    (next: AppRoute) => {
      const targetHash = routeToHash(next);
      setRoute(next);
      setActivePanel('none');
      if (window.location.hash !== targetHash) {
        window.location.hash = targetHash;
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
      let blockedByStock = false;
      setCart((prev) => {
        const idx = prev.findIndex(
          (item) => item.productId === product.id && item.variant === chosenVariant
        );
        if (idx >= 0) {
          const desired = prev[idx].quantity + quantity;
          const clamped = maxStock !== null ? Math.min(desired, maxStock) : desired;
          if (maxStock !== null && desired > maxStock) {
            blockedByStock = true;
          }
          if (clamped === prev[idx].quantity) return prev;
          const next = [...prev];
          next[idx] = { ...next[idx], quantity: clamped };
          return next;
        }
        const initialQty = maxStock !== null ? Math.min(quantity, maxStock) : quantity;
        if (maxStock !== null && quantity > maxStock) {
          blockedByStock = true;
        }
        return [...prev, { productId: product.id, variant: chosenVariant, quantity: initialQty }];
      });
      if (blockedByStock && maxStock !== null) {
        showToast(`الحد الأقصى المتوفر لـ «${chosenVariant}» هو ${maxStock} قطعة`, 'rose');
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
      const initialQty = maxStock !== null ? Math.min(quantity, maxStock) : quantity;
      setCart((prev) => {
        const exists = prev.some(
          (item) => item.productId === product.id && item.variant === chosenVariant
        );
        if (exists) return prev;
        return [...prev, { productId: product.id, variant: chosenVariant, quantity: initialQty }];
      });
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
        showToast(`الكمية المتوفرة لـ «${variant}» هي ${maxStock} قطعة فقط`, 'rose');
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

  const clearCart = useCallback(() => setCart([]), []);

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

  const placeOrder = useCallback(
    (customer: CustomerInfo): Order => {
      const orderItems = cart
        .map((item) => {
          const prod = products.find((p) => p.id === item.productId);
          if (!prod) return null;
          return {
            productId: prod.id,
            productName: prod.name,
            variant: item.variant,
            price: getEffectiveUnitPrice(prod, item.variant),
            quantity: item.quantity,
            image: getEffectiveImage(prod, item.variant),
          };
        })
        .filter((x): x is NonNullable<typeof x> => x !== null);

      const total = orderItems.reduce((sum, it) => sum + it.price * it.quantity, 0);
      const nextNum = 1043 + orders.length;
      const newOrder: Order = {
        id: `ord-${Date.now()}`,
        orderNumber: `BR-${nextNum}`,
        customer,
        items: orderItems,
        total,
        status: 'new',
        createdAt: new Date().toISOString(),
      };
      setOrders((prev) => [newOrder, ...prev]);
      showToast(`تم تجهيز الطلب رقم ${newOrder.orderNumber}`, 'gold');

      // Persist customer & order to PostgreSQL backend (atomically checks & decrements variant stock)
      const checkoutItems = cart.map((it) => ({
        productId: it.productId,
        variant: it.variant,
        quantity: it.quantity,
      }));
      apiClient
        .createOrder(customer, checkoutItems)
        .then((savedOrder) => {
          setOrders((prev) => [savedOrder, ...prev.filter((o) => o.id !== newOrder.id)]);
          // Refresh storefront products so updated per-variant stock reflects immediately
          apiClient
            .fetchStorefront()
            .then((fresh) => {
              if (Array.isArray(fresh.products) && fresh.products.length > 0) {
                setProducts(fresh.products);
              }
            })
            .catch(() => undefined);
        })
        .catch((err) => {
          console.error('[BOSHRAKOM Order Persist]', err);
          if (err instanceof Error && err.message) {
            showToast(err.message, 'rose');
          }
        });

      return newOrder;
    },
    [cart, orders.length, products, showToast]
  );

  const updateOrderStatus = useCallback(
    (orderId: string, status: OrderStatus) => {
      setOrders((prev) => prev.map((ord) => (ord.id === orderId ? { ...ord, status } : ord)));
      showToast('تم تحديث حالة الطلب', 'plum');
      if (isAdminAuthenticated) {
        apiClient.updateOrderStatus(orderId, status).catch((err) => {
          console.error('[BOSHRAKOM UpdateOrderStatus]', err);
          showToast('تعذّر حفظ حالة الطلب في قاعدة البيانات', 'rose');
        });
      }
    },
    [isAdminAuthenticated, showToast]
  );

  const addProduct = useCallback(
    (product: Omit<Product, 'id' | 'createdAt'>): Product => {
      const tempId = `prod-${Date.now()}`;
      const created: Product = {
        ...product,
        id: tempId,
        createdAt: new Date().toISOString().slice(0, 10),
      };
      setProducts((prev) => [created, ...prev]);
      showToast(`تمت إضافة المنتج «${created.name}»`, 'gold');
      if (isAdminAuthenticated) {
        apiClient
          .createProduct(product)
          .then((saved) => {
            setProducts((prev) => prev.map((p) => (p.id === tempId ? saved : p)));
          })
          .catch((err) => {
            console.error('[BOSHRAKOM CreateProduct]', err);
            setProducts((prev) => prev.filter((p) => p.id !== tempId));
            showToast('تعذّر حفظ المنتج في قاعدة البيانات', 'rose');
          });
      }
      return created;
    },
    [isAdminAuthenticated, showToast]
  );

  const updateProduct = useCallback(
    (id: string, updates: Partial<Omit<Product, 'id'>>) => {
      setProducts((prev) => prev.map((p) => (p.id === id ? { ...p, ...updates } : p)));
      showToast('تم حفظ تعديلات المنتج', 'plum');
      if (isAdminAuthenticated) {
        apiClient
          .updateProduct(id, updates)
          .then((saved) => {
            setProducts((prev) => prev.map((p) => (p.id === id ? saved : p)));
          })
          .catch((err) => {
            console.error('[BOSHRAKOM UpdateProduct]', err);
            showToast('تعذّر تحديث المنتج في قاعدة البيانات', 'rose');
          });
      }
    },
    [isAdminAuthenticated, showToast]
  );

  const deleteProduct = useCallback(
    (id: string) => {
      const backup = products.find((p) => p.id === id);
      setProducts((prev) => prev.filter((p) => p.id !== id));
      setCart((prev) => prev.filter((c) => c.productId !== id));
      setWishlist((prev) => prev.filter((w) => w !== id));
      showToast('تم حذف المنتج', 'rose');
      if (isAdminAuthenticated) {
        apiClient.deleteProduct(id).catch((err) => {
          console.error('[BOSHRAKOM DeleteProduct]', err);
          if (backup) setProducts((prev) => [backup, ...prev]);
          showToast('تعذّر حذف المنتج من قاعدة البيانات', 'rose');
        });
      }
    },
    [isAdminAuthenticated, products, showToast]
  );

  const addCategory = useCallback(
    (category: Omit<Category, 'id'>): Category => {
      const tempId = `cat-${Date.now()}`;
      const created: Category = { ...category, id: tempId };
      setCategories((prev) => [...prev, created]);
      showToast(`تمت إضافة تصنيف «${created.name}»`, 'gold');
      if (isAdminAuthenticated) {
        apiClient
          .createCategory(category)
          .then((saved) => {
            setCategories((prev) => prev.map((c) => (c.id === tempId ? saved : c)));
          })
          .catch((err) => {
            console.error('[BOSHRAKOM CreateCategory]', err);
            setCategories((prev) => prev.filter((c) => c.id !== tempId));
            showToast('تعذّر حفظ التصنيف في قاعدة البيانات', 'rose');
          });
      }
      return created;
    },
    [isAdminAuthenticated, showToast]
  );

  const updateCategory = useCallback(
    (id: string, updates: Partial<Omit<Category, 'id'>>) => {
      setCategories((prev) => prev.map((c) => (c.id === id ? { ...c, ...updates } : c)));
      showToast('تم تحديث التصنيف', 'plum');
      if (isAdminAuthenticated) {
        apiClient
          .updateCategory(id, updates)
          .then((saved) => {
            setCategories((prev) => prev.map((c) => (c.id === id ? saved : c)));
          })
          .catch((err) => {
            console.error('[BOSHRAKOM UpdateCategory]', err);
            showToast('تعذّر تحديث التصنيف في قاعدة البيانات', 'rose');
          });
      }
    },
    [isAdminAuthenticated, showToast]
  );

  const deleteCategory = useCallback(
    (id: string) => {
      const backup = categories.find((c) => c.id === id);
      setCategories((prev) => prev.filter((c) => c.id !== id));
      showToast('تم حذف التصنيف', 'rose');
      if (isAdminAuthenticated) {
        apiClient.deleteCategory(id).catch((err) => {
          console.error('[BOSHRAKOM DeleteCategory]', err);
          if (backup) setCategories((prev) => [...prev, backup]);
          showToast('تعذّر حذف التصنيف من قاعدة البيانات', 'rose');
        });
      }
    },
    [categories, isAdminAuthenticated, showToast]
  );

  const updateSiteContent = useCallback(
    (updates: Partial<SiteContent>) => {
      setSiteContent((prev) => ({ ...prev, ...updates }));
      showToast('تم حفظ محتوى الموقع', 'gold');
      if (isAdminAuthenticated) {
        apiClient
          .updateSiteContent(updates)
          .then((saved) => setSiteContent(saved))
          .catch((err) => {
            console.error('[BOSHRAKOM UpdateSiteContent]', err);
            showToast('تعذّر حفظ محتوى الموقع في قاعدة البيانات', 'rose');
          });
      }
    },
    [isAdminAuthenticated, showToast]
  );

  const resetDemoData = useCallback(() => {
    storageService.clearAllDemoData();
    setCart([]);
    setWishlist([]);
    if (isAdminAuthenticated) {
      apiClient
        .resetDatabase()
        .then((data) => {
          setProducts(data.products);
          setCategories(data.categories);
          setOrders(data.orders);
          setSiteContent(data.siteContent);
          showToast('تمت استعادة البيانات الافتراضية في قاعدة البيانات', 'plum');
        })
        .catch((err) => {
          console.error('[BOSHRAKOM ResetDatabase]', err);
          showToast('تعذّر استعادة البيانات في قاعدة البيانات', 'rose');
        });
      return;
    }
    setProducts(initialProducts);
    setCategories(initialCategories);
    setOrders(initialOrders);
    setSiteContent(initialSiteContent);
    showToast('تمت استعادة البيانات الافتراضية', 'plum');
  }, [isAdminAuthenticated, showToast]);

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
        const dbOrders = await apiClient.fetchOrders();
        setOrders(dbOrders);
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
    [showToast]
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
        const dbOrders = await apiClient.fetchOrders();
        setOrders(dbOrders);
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
    [showToast]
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
    setIsAdminAuthenticated(false);
    setAuthError('');
    setOrders([]);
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
      orderNow,
      updateCartQuantity,
      removeFromCart,
      clearCart,
      toggleWishlist,
      isInWishlist,
      placeOrder,
      updateOrderStatus,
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
      orderNow,
      updateCartQuantity,
      removeFromCart,
      clearCart,
      toggleWishlist,
      isInWishlist,
      placeOrder,
      updateOrderStatus,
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
