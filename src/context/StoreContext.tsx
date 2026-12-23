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
import { storageService } from '../services/storageService';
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
  // Demo Admin Auth
  isAdminAuthenticated: boolean;
  loginAdminDemo: (displayName?: string) => void;
  logoutAdminDemo: () => void;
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
  const [orders, setOrders] = useState<Order[]>(initialOrders);
  const [siteContent, setSiteContent] = useState<SiteContent>(initialSiteContent);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [wishlist, setWishlist] = useState<string[]>([]);
  const [isAdminAuthenticated, setIsAdminAuthenticated] = useState<boolean>(false);
  const [activePanel, setActivePanel] = useState<ActivePanel>('none');
  const isCartOpen = activePanel === 'cart';
  const setIsCartOpen = useCallback((open: boolean) => {
    setActivePanel((prev) => (open ? 'cart' : prev === 'cart' ? 'none' : prev));
  }, []);
  const closeAllPanels = useCallback(() => setActivePanel('none'), []);
  const [searchQuery, setSearchQuery] = useState('');
  const [toast, setToast] = useState<ToastMessage | null>(null);
  const hydratedRef = useRef(false);

  // Hydrate persisted state from localStorage after mount
  useEffect(() => {
    try {
      setProducts(storageService.loadProducts(initialProducts));
      setCategories(storageService.loadCategories(initialCategories));
      setOrders(storageService.loadOrders(initialOrders));
      setSiteContent(storageService.loadSiteContent(initialSiteContent));
      setCart(storageService.loadCart());
      setWishlist(storageService.loadWishlist());
      setIsAdminAuthenticated(storageService.loadAdminSession());
    } catch (err) {
      console.error('[BOSHRAKOM HydrationError]', err);
      setProducts(initialProducts);
      setCategories(initialCategories);
      setOrders(initialOrders);
      setSiteContent(initialSiteContent);
    } finally {
      hydratedRef.current = true;
      setIsHydrating(false);
    }
  }, []);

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

  useEffect(() => {
    if (!hydratedRef.current) return;
    storageService.saveAdminSession(isAdminAuthenticated);
  }, [isAdminAuthenticated]);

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
      if (!product.inStock) {
        showToast('هذا المنتج غير متوفر حالياً', 'rose');
        return;
      }
      const chosenVariant = variant || product.variants[0] || 'قياسي';
      setCart((prev) => {
        const idx = prev.findIndex(
          (item) => item.productId === product.id && item.variant === chosenVariant
        );
        if (idx >= 0) {
          const next = [...prev];
          next[idx] = { ...next[idx], quantity: next[idx].quantity + quantity };
          return next;
        }
        return [...prev, { productId: product.id, variant: chosenVariant, quantity }];
      });
      showToast(`تمت إضافة «${product.name}» للسلة`, 'plum');
      if (openDrawer) setActivePanel('cart');
    },
    [showToast]
  );

  const orderNow = useCallback(
    (product: Product, variant?: string, quantity = 1) => {
      if (!product.inStock) {
        showToast('هذا المنتج غير متوفر حالياً', 'rose');
        return;
      }
      const chosenVariant = variant || product.variants[0] || 'قياسي';
      setCart((prev) => {
        const exists = prev.some(
          (item) => item.productId === product.id && item.variant === chosenVariant
        );
        if (exists) return prev;
        return [...prev, { productId: product.id, variant: chosenVariant, quantity }];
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
      setCart((prev) =>
        prev.map((item) =>
          item.productId === productId && item.variant === variant ? { ...item, quantity } : item
        )
      );
    },
    [showToast]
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
        return sum + (prod ? prod.price * item.quantity : 0);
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
            price: prod.price,
            quantity: item.quantity,
            image: prod.image,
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
      return newOrder;
    },
    [cart, orders.length, products, showToast]
  );

  const updateOrderStatus = useCallback(
    (orderId: string, status: OrderStatus) => {
      setOrders((prev) => prev.map((ord) => (ord.id === orderId ? { ...ord, status } : ord)));
      showToast('تم تحديث حالة الطلب', 'plum');
    },
    [showToast]
  );

  const addProduct = useCallback(
    (product: Omit<Product, 'id' | 'createdAt'>): Product => {
      const created: Product = {
        ...product,
        id: `prod-${Date.now()}`,
        createdAt: new Date().toISOString().slice(0, 10),
      };
      setProducts((prev) => [created, ...prev]);
      showToast(`تمت إضافة المنتج «${created.name}»`, 'gold');
      return created;
    },
    [showToast]
  );

  const updateProduct = useCallback(
    (id: string, updates: Partial<Omit<Product, 'id'>>) => {
      setProducts((prev) => prev.map((p) => (p.id === id ? { ...p, ...updates } : p)));
      showToast('تم حفظ تعديلات المنتج', 'plum');
    },
    [showToast]
  );

  const deleteProduct = useCallback(
    (id: string) => {
      setProducts((prev) => prev.filter((p) => p.id !== id));
      setCart((prev) => prev.filter((c) => c.productId !== id));
      setWishlist((prev) => prev.filter((w) => w !== id));
      showToast('تم حذف المنتج', 'rose');
    },
    [showToast]
  );

  const addCategory = useCallback(
    (category: Omit<Category, 'id'>): Category => {
      const created: Category = { ...category, id: `cat-${Date.now()}` };
      setCategories((prev) => [...prev, created]);
      showToast(`تمت إضافة تصنيف «${created.name}»`, 'gold');
      return created;
    },
    [showToast]
  );

  const updateCategory = useCallback(
    (id: string, updates: Partial<Omit<Category, 'id'>>) => {
      setCategories((prev) => prev.map((c) => (c.id === id ? { ...c, ...updates } : c)));
      showToast('تم تحديث التصنيف', 'plum');
    },
    [showToast]
  );

  const deleteCategory = useCallback(
    (id: string) => {
      setCategories((prev) => prev.filter((c) => c.id !== id));
      showToast('تم حذف التصنيف', 'rose');
    },
    [showToast]
  );

  const updateSiteContent = useCallback(
    (updates: Partial<SiteContent>) => {
      setSiteContent((prev) => ({ ...prev, ...updates }));
      showToast('تم حفظ محتوى الموقع', 'gold');
    },
    [showToast]
  );

  const resetDemoData = useCallback(() => {
    storageService.clearAllDemoData();
    setProducts(initialProducts);
    setCategories(initialCategories);
    setOrders(initialOrders);
    setSiteContent(initialSiteContent);
    setCart([]);
    setWishlist([]);
    showToast('تمت استعادة البيانات الافتراضية', 'plum');
  }, [showToast]);

  const loginAdminDemo = useCallback(
    (displayName?: string) => {
      setIsAdminAuthenticated(true);
      showToast(
        displayName
          ? `مرحباً ${displayName} في لوحة الإدارة`
          : 'تم الدخول إلى لوحة الإدارة',
        'plum'
      );
    },
    [showToast]
  );

  const logoutAdminDemo = useCallback(() => {
    setIsAdminAuthenticated(false);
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
      loginAdminDemo,
      logoutAdminDemo,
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
      loginAdminDemo,
      logoutAdminDemo,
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
