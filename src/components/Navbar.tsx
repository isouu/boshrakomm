import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Heart, Menu, Search, ShoppingBag, X } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import type { AppRoute } from '../types/store';
import { matchesArabicQuery } from '../utils/arabicSearch';
import { formatPrice } from '../utils/format';
import { BrandLogo } from './BrandLogo';
import { OrderNowMarquee } from './OrderNowMarquee';
import { SafeImage } from './SafeImage';

const NAV_LINKS: { label: string; route: AppRoute; match: AppRoute['name'] }[] = [
  { label: 'الرئيسية', route: { name: 'home' }, match: 'home' },
  { label: 'المنتجات', route: { name: 'products', filter: 'all' }, match: 'products' },
  { label: 'التصنيفات', route: { name: 'categories' }, match: 'categories' },
  { label: 'تواصل معنا', route: { name: 'contact' }, match: 'contact' },
];

export function Navbar() {
  const {
    route,
    navigate,
    products,
    getCategoryById,
    siteContent,
    cartCount,
    wishlistCount,
    activePanel,
    setActivePanel,
    closeAllPanels,
    searchQuery,
    setSearchQuery,
  } = useStore();

  const [badgePop, setBadgePop] = useState(false);

  const headerRef = useRef<HTMLElement | null>(null);
  const searchPanelRef = useRef<HTMLDivElement | null>(null);
  const desktopSearchInputRef = useRef<HTMLInputElement | null>(null);
  const mobileSearchInputRef = useRef<HTMLInputElement | null>(null);
  const prevCartCountRef = useRef(cartCount);
  const popTimerRef = useRef<number | null>(null);

  const searchOpen = activePanel === 'search';
  const menuOpen = activePanel === 'menu';
  const cartOpen = activePanel === 'cart';

  // Keep --navbar-height CSS variable synced for sliding panels beneath the bar
  useEffect(() => {
    const el = headerRef.current;
    if (!el) return;
    let rafId = 0;
    const syncHeight = () => {
      rafId = 0;
      const bottom = Math.round(el.getBoundingClientRect().bottom);
      if (bottom > 0) {
        document.documentElement.style.setProperty('--navbar-height', `${bottom}px`);
      }
    };
    const onScroll = () => {
      if (!rafId) rafId = window.requestAnimationFrame(syncHeight);
    };
    syncHeight();
    window.addEventListener('scroll', onScroll, { passive: true });
    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(syncHeight) : null;
    ro?.observe(el);
    return () => {
      window.removeEventListener('scroll', onScroll);
      ro?.disconnect();
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, []);

  // Gentle jump/pop on cart count badge when items are added
  useEffect(() => {
    if (cartCount > prevCartCountRef.current) {
      setBadgePop(false);
      // Force re-trigger on next frame for rapid consecutive clicks
      const raf = window.requestAnimationFrame(() => {
        setBadgePop(true);
        if (popTimerRef.current) window.clearTimeout(popTimerRef.current);
        popTimerRef.current = window.setTimeout(() => setBadgePop(false), 280);
      });
      prevCartCountRef.current = cartCount;
      return () => window.cancelAnimationFrame(raf);
    }
    prevCartCountRef.current = cartCount;
  }, [cartCount]);

  useEffect(() => {
    return () => {
      if (popTimerRef.current) window.clearTimeout(popTimerRef.current);
    };
  }, []);

  // Close search panel on outside click
  useEffect(() => {
    if (!searchOpen) return;
    const onOutside = (e: MouseEvent) => {
      const target = e.target as Node;
      if (headerRef.current && headerRef.current.contains(target)) return;
      closeAllPanels();
    };
    document.addEventListener('mousedown', onOutside);
    return () => document.removeEventListener('mousedown', onOutside);
  }, [searchOpen, closeAllPanels]);

  const liveResults = useMemo(() => {
    const q = searchQuery.trim();
    if (!q) return [];
    return products
      .filter((p) => {
        const cat = getCategoryById(p.categoryId);
        const variantNames = p.variantOptions?.map((v) => v.name) ?? p.variants ?? [];
        const notes = p.notes ?? [];
        return matchesArabicQuery(
          [p.name, p.shortDescription, p.brand, cat?.name || '', ...variantNames, ...notes],
          q
        );
      })
      .slice(0, 6);
  }, [getCategoryById, products, searchQuery]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    closeAllPanels();
    navigate({ name: 'products', filter: 'all' });
  };

  const handleClearSearch = () => {
    setSearchQuery('');
    closeAllPanels();
    desktopSearchInputRef.current?.blur();
    mobileSearchInputRef.current?.blur();
  };

  const handleShowAll = () => {
    setSearchQuery('');
    closeAllPanels();
    navigate({ name: 'products', filter: 'all' });
  };

  const toggleMenu = () => {
    setActivePanel(menuOpen ? 'none' : 'menu');
  };

  const toggleCart = () => {
    setActivePanel(cartOpen ? 'none' : 'cart');
  };

  const openSearch = () => {
    if (!searchOpen) setActivePanel('search');
  };

  return (
    <>
      <OrderNowMarquee />
      <header
        ref={headerRef}
        className="sticky top-0 z-40 border-b border-[#EAEAEA] bg-white"
      >
        <div className="mx-auto max-w-7xl px-3 sm:px-6 lg:px-8">
          {/* Main Row */}
          <div className="flex h-16 min-w-0 items-center justify-between gap-2 sm:gap-3 lg:h-[74px] lg:gap-6">
            {/* Logo + Mobile Menu */}
            <div className="flex min-w-0 items-center gap-1.5 sm:gap-2 shrink-0">
              <button
                type="button"
                onClick={toggleMenu}
                aria-expanded={menuOpen}
                aria-controls="mobile-menu-panel"
                aria-label={menuOpen ? 'إغلاق القائمة' : 'فتح القائمة'}
                className="inline-flex h-11 w-11 items-center justify-center rounded-lg text-[#29182B] hover:bg-[#F7F4F6] lg:hidden"
              >
                {menuOpen ? (
                  <X className="h-5 w-5" strokeWidth={1.8} />
                ) : (
                  <Menu className="h-5 w-5" strokeWidth={1.8} />
                )}
              </button>
              <button
                type="button"
                onClick={() => {
                  closeAllPanels();
                  navigate({ name: 'home' });
                }}
                className="py-1 hover:opacity-85 whitespace-nowrap shrink-0"
                aria-label="بُشْرَاكُمْ BOSHRAKOM"
              >
                <BrandLogo brandName={siteContent.brandName} size="md" align="center" />
              </button>
            </div>

            {/* Always-Visible Desktop Search */}
            <div className="relative hidden flex-1 max-w-xl lg:block">
              <form onSubmit={handleSearchSubmit} className="relative">
                <Search
                  className="pointer-events-none absolute right-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#595456]"
                  strokeWidth={1.8}
                />
                <input
                  ref={desktopSearchInputRef}
                  type="search"
                  value={searchQuery}
                  onFocus={openSearch}
                  onChange={(e) => {
                    setSearchQuery(e.target.value);
                    openSearch();
                  }}
                  placeholder="ابحث عن عطر أو مستحضر تجميل..."
                  aria-label="البحث عن منتج"
                  aria-expanded={searchOpen}
                  className="h-11 w-full rounded-xl border border-[#E5E5E5] bg-white pr-10 pl-16 text-sm text-[#1E1B1C] placeholder:text-[#595456] transition-colors duration-150 focus:border-[#29182B] focus:outline-none"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={handleClearSearch}
                    aria-label="مسح البحث"
                    className="absolute left-2.5 top-1/2 -translate-y-1/2 rounded-lg px-2 py-1 text-xs font-semibold text-[#595456] hover:bg-[#F7F4F6] hover:text-[#29182B]"
                  >
                    مسح
                  </button>
                )}
              </form>
            </div>

            {/* Right Quick Icons: Wishlist + Cart */}
            <div className="flex items-center gap-1 sm:gap-2 shrink-0">
              <button
                type="button"
                onClick={() => {
                  closeAllPanels();
                  navigate({ name: 'wishlist' });
                }}
                aria-label={`المفضلة (${wishlistCount})`}
                className="relative inline-flex h-11 w-11 items-center justify-center rounded-xl text-[#29182B] hover:bg-[#F7F4F6]"
              >
                <Heart
                  className={`h-[20px] w-[20px] sm:h-[21px] sm:w-[21px] ${wishlistCount > 0 ? 'fill-[#29182B] text-[#29182B]' : ''}`}
                  strokeWidth={1.75}
                />
                {wishlistCount > 0 && (
                  <span className="absolute top-1 left-1 inline-flex h-4 min-w-[16px] items-center justify-center rounded-full bg-[#29182B] px-1 text-[10px] font-semibold leading-none text-white tabular-nums">
                    {wishlistCount}
                  </span>
                )}
              </button>

              <button
                type="button"
                onClick={toggleCart}
                aria-expanded={cartOpen}
                aria-controls="mini-cart-panel"
                aria-label={`سلة التسوق (${cartCount})`}
                className={`relative inline-flex h-11 shrink-0 items-center justify-center gap-1.5 rounded-xl border bg-white px-2.5 text-[#29182B] hover:border-[#C5A059] sm:gap-2 sm:px-3.5 ${
                  cartOpen ? 'border-[#29182B]' : 'border-[#E5E5E5]'
                }`}
              >
                <ShoppingBag
                  className="h-[18px] w-[18px] shrink-0 text-[#29182B] sm:h-[19px] sm:w-[19px]"
                  strokeWidth={1.6}
                />
                <span className="text-[13px] font-semibold leading-none whitespace-nowrap sm:text-sm">
                  السلة
                </span>
                <span
                  className={`inline-flex h-5 min-w-[20px] items-center justify-center rounded-full bg-[#29182B] px-1.5 text-[11px] font-semibold leading-none text-white tabular-nums ${
                    badgePop ? 'animate-badge-pop' : ''
                  }`}
                >
                  {cartCount}
                </span>
              </button>
            </div>
          </div>

          {/* Always-Visible Mobile Search Bar */}
          <div className="pb-3 lg:hidden">
            <form onSubmit={handleSearchSubmit} className="relative">
              <Search
                className="pointer-events-none absolute right-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#595456]"
                strokeWidth={1.8}
              />
              <input
                ref={mobileSearchInputRef}
                type="search"
                value={searchQuery}
                onFocus={openSearch}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  openSearch();
                }}
                placeholder="ابحث عن منتج..."
                aria-label="البحث عن منتج"
                aria-expanded={searchOpen}
                className="h-11 w-full rounded-xl border border-[#E5E5E5] bg-white pr-10 pl-16 text-[15px] text-[#1E1B1C] placeholder:text-[#595456] transition-colors duration-150 focus:border-[#29182B] focus:outline-none"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={handleClearSearch}
                  aria-label="مسح البحث"
                  className="absolute left-2.5 top-1/2 -translate-y-1/2 rounded-lg px-2 py-1 text-xs font-semibold text-[#595456] hover:bg-[#F7F4F6] hover:text-[#29182B]"
                >
                  مسح
                </button>
              )}
            </form>
          </div>
        </div>

        {/* Desktop Sub Navigation Row (ultra-clean single line) */}
        <nav
          aria-label="التنقل الرئيسي"
          className="hidden border-t border-[#EAEAEA] bg-white lg:block"
        >
          <div className="mx-auto flex h-11 max-w-7xl items-center justify-center gap-8 px-8">
            {NAV_LINKS.map((item) => {
              const active = route.name === item.match;
              return (
                <button
                  key={item.label}
                  type="button"
                  onClick={() => {
                    if (item.match === 'home' || item.match === 'products' || item.match === 'categories') {
                      setSearchQuery('');
                    }
                    navigate(item.route);
                  }}
                  className={`relative py-2 text-sm font-medium whitespace-nowrap ${
                    active ? 'text-[#29182B]' : 'text-[#595456] hover:text-[#29182B]'
                  }`}
                >
                  {item.label}
                  <span
                    className={`absolute inset-x-0 bottom-0 h-[1.5px] bg-[#C5A059] transition-opacity duration-150 ${
                      active ? 'opacity-100' : 'opacity-0'
                    }`}
                  />
                </button>
              );
            })}
            <button
              type="button"
              onClick={() => navigate({ name: 'terms' })}
              className={`relative py-2 text-sm font-medium whitespace-nowrap ${
                route.name === 'terms' ? 'text-[#29182B]' : 'text-[#595456] hover:text-[#29182B]'
              }`}
            >
              الشروط
            </button>
          </div>
        </nav>

        {/* Sliding Search Panel (beneath header, 300ms ease-out open / ease-in close) */}
        <div
          ref={searchPanelRef}
          id="search-panel"
          aria-hidden={!searchOpen}
          className={`panel-motion absolute inset-x-0 top-full z-30 border-b border-[#EAEAEA] bg-white shadow-xl ${
            searchOpen ? 'panel-open' : 'panel-closed'
          }`}
        >
          <div className="mx-auto max-w-3xl px-4 py-4 sm:px-6 sm:py-5">
            <div className="flex items-center justify-between gap-2 pb-3 border-b border-[#F0ECEE]">
              <span className="text-xs font-semibold text-[#595456]">
                {searchQuery.trim()
                  ? `نتائج البحث عن «${searchQuery}»`
                  : 'اكتب اسم عطر أو مستحضر تجميل'}
              </span>
              <div className="flex items-center gap-1.5">
                {searchQuery && (
                  <button
                    type="button"
                    onClick={handleClearSearch}
                    className="inline-flex h-9 items-center justify-center rounded-lg border border-[#E5E5E5] bg-white px-3 text-xs font-semibold text-[#29182B] hover:border-[#C5A059]"
                  >
                    مسح
                  </button>
                )}
                <button
                  type="button"
                  onClick={closeAllPanels}
                  aria-label="إغلاق لوحة البحث"
                  className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-[#595456] hover:bg-[#F7F4F6] hover:text-[#29182B]"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            {searchQuery.trim() === '' ? (
              <div className="flex flex-wrap items-center justify-between gap-3 pt-4">
                <p className="text-sm text-[#595456]">
                  جرّب البحث بكلمات مثل: عود، مسك، فانيليا، عطر، كريم...
                </p>
                <button
                  type="button"
                  onClick={handleShowAll}
                  className="inline-flex h-10 items-center justify-center rounded-lg bg-[#29182B] px-4 text-xs font-semibold text-white hover:bg-[#3C253F]"
                >
                  تصفح كل المنتجات
                </button>
              </div>
            ) : liveResults.length === 0 ? (
              <div className="py-6 text-center">
                <p className="text-sm font-medium text-[#29182B]">
                  لا توجد نتائج مطابقة لـ «{searchQuery}»
                </p>
                <button
                  type="button"
                  onClick={handleShowAll}
                  className="mt-3 inline-flex h-10 items-center justify-center rounded-lg bg-[#29182B] px-5 text-xs font-semibold text-white hover:bg-[#3C253F]"
                >
                  عرض كل المنتجات
                </button>
              </div>
            ) : (
              <div className="pt-2">
                <ul className="max-h-[55vh] divide-y divide-[#F0ECEE] overflow-y-auto smooth-scroll scroll-contain-y">
                  {liveResults.map((p) => (
                    <li key={p.id}>
                      <button
                        type="button"
                        onClick={() => {
                          closeAllPanels();
                          navigate({ name: 'product', slug: p.slug });
                        }}
                        className="flex w-full items-center gap-3.5 rounded-lg px-2 py-2.5 text-right hover:bg-[#FAF8F9]"
                      >
                        <div className="h-12 w-14 shrink-0 overflow-hidden rounded-lg bg-[#FAF8F9]">
                          <SafeImage
                            src={p.image}
                            alt={p.name}
                            className="h-full w-full object-cover"
                          />
                        </div>
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-sm font-semibold text-[#1E1B1C]">
                            {p.name}
                          </p>
                          <p className="text-xs font-semibold text-[#29182B] tabular-nums">
                            {formatPrice(p.price, siteContent.currency)}
                          </p>
                        </div>
                      </button>
                    </li>
                  ))}
                </ul>
                <button
                  type="button"
                  onClick={() => {
                    closeAllPanels();
                    navigate({ name: 'products', filter: 'all' });
                  }}
                  className="mt-2 w-full rounded-xl border border-[#EAEAEA] bg-white py-2.5 text-center text-xs font-semibold text-[#29182B] hover:border-[#C5A059]"
                >
                  عرض جميع نتائج البحث
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Sliding Mobile Navigation Panel (beneath header, 300ms ease-out open / ease-in close) */}
        <nav
          id="mobile-menu-panel"
          aria-label="قائمة الجوال"
          aria-hidden={!menuOpen}
          className={`panel-motion absolute inset-x-0 top-full z-30 border-b border-[#EAEAEA] bg-white px-4 py-3 shadow-xl lg:hidden ${
            menuOpen ? 'panel-open' : 'panel-closed'
          }`}
        >
          <div className="mb-2 flex items-center justify-between border-b border-[#F0ECEE] pb-2">
            <span className="text-xs font-semibold text-[#595456]">القائمة</span>
            <button
              type="button"
              onClick={closeAllPanels}
              aria-label="إغلاق القائمة"
              className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-[#595456] hover:bg-[#F7F4F6] hover:text-[#29182B]"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
          <div className="flex flex-col gap-1">
            {NAV_LINKS.map((item) => {
              const active = route.name === item.match;
              return (
                <button
                  key={item.label}
                  type="button"
                  onClick={() => {
                    if (item.match === 'home' || item.match === 'products' || item.match === 'categories') {
                      setSearchQuery('');
                    }
                    navigate(item.route);
                  }}
                  className={`flex min-h-[44px] items-center justify-between rounded-xl px-4 text-right text-[15px] font-medium ${
                    active ? 'bg-[#FAF8F9] text-[#29182B]' : 'text-[#1E1B1C] hover:bg-[#FAF8F9]'
                  }`}
                >
                  <span>{item.label}</span>
                  {active && <span className="h-[2px] w-5 bg-[#C5A059]" />}
                </button>
              );
            })}
            <button
              type="button"
              onClick={() => navigate({ name: 'about' })}
              className={`flex min-h-[44px] items-center justify-between rounded-xl px-4 text-right text-[15px] ${
                route.name === 'about'
                  ? 'bg-[#FAF8F9] font-medium text-[#29182B]'
                  : 'text-[#595456] hover:bg-[#FAF8F9] hover:text-[#29182B]'
              }`}
            >
              <span>قصتنا</span>
            </button>
            <button
              type="button"
              onClick={() => navigate({ name: 'faq' })}
              className={`flex min-h-[44px] items-center justify-between rounded-xl px-4 text-right text-[15px] ${
                route.name === 'faq'
                  ? 'bg-[#FAF8F9] font-medium text-[#29182B]'
                  : 'text-[#595456] hover:bg-[#FAF8F9] hover:text-[#29182B]'
              }`}
            >
              <span>الأسئلة الشائعة</span>
            </button>
            <button
              type="button"
              onClick={() => navigate({ name: 'terms' })}
              className="flex min-h-[44px] items-center rounded-xl px-4 text-right text-[15px] text-[#595456] hover:bg-[#FAF8F9] hover:text-[#29182B]"
            >
              الشروط والأحكام
            </button>
          </div>
        </nav>
      </header>

      {/* Dimmed backdrop for Search & Menu panels (click outside to close smoothly upward) */}
      <div
        aria-hidden="true"
        onClick={closeAllPanels}
        className={`fixed inset-x-0 bottom-0 top-[var(--navbar-height)] z-30 bg-[#29182B]/25 ${
          searchOpen || menuOpen ? 'backdrop-open' : 'backdrop-closed'
        }`}
      />
    </>
  );
}
