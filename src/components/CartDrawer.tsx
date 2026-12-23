import { useState } from 'react';
import { Minus, Plus, ShoppingBag, Trash2, X } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { formatPrice } from '../utils/format';
import { getEffectiveImage, getEffectiveUnitPrice } from '../utils/variants';
import { SafeImage } from './SafeImage';

export function CartDrawer() {
  const {
    isCartOpen,
    setIsCartOpen,
    cart,
    cartSubtotal,
    getProductById,
    updateCartQuantity,
    removeFromCart,
    navigate,
    siteContent,
  } = useStore();

  const [removingKeys, setRemovingKeys] = useState<Record<string, boolean>>({});

  const triggerRemove = (productId: string, variant: string) => {
    const key = `${productId}::${variant}`;
    if (removingKeys[key]) return;
    setRemovingKeys((prev) => ({ ...prev, [key]: true }));
    window.setTimeout(() => {
      removeFromCart(productId, variant);
      setRemovingKeys((prev) => {
        const next = { ...prev };
        delete next[key];
        return next;
      });
    }, 220);
  };

  return (
    <div
      className={`fixed inset-x-0 bottom-0 top-[var(--navbar-height)] z-30 ${
        isCartOpen ? 'pointer-events-auto' : 'pointer-events-none'
      }`}
      role="dialog"
      aria-modal={isCartOpen}
      aria-hidden={!isCartOpen}
      aria-label="سلة التسوق"
    >
      {/* Dimmed Backdrop (click outside to close upward) */}
      <div
        onClick={() => setIsCartOpen(false)}
        className={`fixed inset-x-0 bottom-0 top-[var(--navbar-height)] bg-[#29182B]/30 ${
          isCartOpen ? 'backdrop-open' : 'backdrop-closed'
        }`}
      />

      {/* Sliding Mini-Cart Panel beneath Navbar */}
      <aside
        id="mini-cart-panel"
        className={`panel-motion relative z-10 mx-auto max-w-7xl px-0 sm:px-6 lg:px-8 ${
          isCartOpen ? 'panel-open' : 'panel-closed'
        }`}
      >
        <div className="sm:mr-auto flex max-h-[calc(100vh-var(--navbar-height)-12px)] w-full flex-col overflow-hidden border-b border-[#EAEAEA] bg-white shadow-2xl sm:max-w-md sm:rounded-b-2xl sm:border-x">
          <div className="flex items-center justify-between border-b border-[#EAEAEA] px-4 py-3.5 sm:px-5 sm:py-4">
            <div className="flex items-center gap-2.5">
              <ShoppingBag className="h-5 w-5 text-[#29182B]" strokeWidth={1.6} />
              <h2 className="text-base font-semibold text-[#29182B] sm:text-lg">سلة التسوق</h2>
            </div>
            <button
              type="button"
              onClick={() => setIsCartOpen(false)}
              aria-label="إغلاق السلة"
              className="inline-flex h-10 w-10 items-center justify-center rounded-lg text-[#595456] hover:bg-[#F7F4F6] hover:text-[#29182B]"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          <div className="flex-1 overflow-y-auto px-4 py-4 smooth-scroll scroll-contain-y sm:px-5">
            {cart.length === 0 ? (
              <div className="flex flex-col items-center justify-center gap-4 py-10 text-center">
                <div className="flex h-14 w-14 items-center justify-center rounded-full border border-[#EAEAEA] bg-white text-[#C5A059]">
                  <ShoppingBag className="h-6 w-6" strokeWidth={1.4} />
                </div>
                <div>
                  <p className="text-base font-semibold text-[#29182B]">سلة التسوق فارغة</p>
                  <p className="mt-1 text-sm text-[#595456]">
                    تصفح منتجاتنا المختارة وأضف ما يناسبك بكل سهولة.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setIsCartOpen(false);
                    navigate({ name: 'products', filter: 'all' });
                  }}
                  className="h-11 rounded-xl bg-[#29182B] px-6 text-sm font-semibold text-white hover:bg-[#3C253F]"
                >
                  تصفح المنتجات
                </button>
              </div>
            ) : (
              <ul className="divide-y divide-[#EAEAEA]">
                {cart.map((item) => {
                  const product = getProductById(item.productId);
                  if (!product) return null;
                  const key = `${item.productId}::${item.variant}`;
                  const isRemoving = Boolean(removingKeys[key]);
                  const unitPrice = getEffectiveUnitPrice(product, item.variant);
                  const itemImage = getEffectiveImage(product, item.variant);
                  return (
                    <li
                      key={`${item.productId}-${item.variant}`}
                      className={`flex gap-3.5 py-3.5 first:pt-0 ${isRemoving ? 'item-removing' : ''}`}
                    >
                      <div className="h-16 w-16 shrink-0 overflow-hidden rounded-lg bg-[#FAF8F9]">
                        <SafeImage
                          src={itemImage}
                          alt={`${product.name} - ${item.variant}`}
                          className="h-full w-full object-cover"
                        />
                      </div>
                      <div className="flex min-w-0 flex-1 flex-col">
                        <div className="flex items-start justify-between gap-2">
                          <button
                            type="button"
                            onClick={() => {
                              setIsCartOpen(false);
                              navigate({ name: 'product', slug: product.slug });
                            }}
                            className="min-w-0 text-right text-sm font-semibold text-[#1E1B1C] hover:text-[#29182B]"
                          >
                            {product.name}
                          </button>
                          <button
                            type="button"
                            onClick={() => triggerRemove(item.productId, item.variant)}
                            aria-label={`حذف ${product.name}`}
                            className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-[#595456] hover:bg-[#F7F4F6] hover:text-[#9E4554]"
                          >
                            <Trash2 className="h-4 w-4" strokeWidth={1.6} />
                          </button>
                        </div>
                        <span className="mt-0.5 text-xs text-[#595456]">{item.variant}</span>

                        <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2">
                          <div className="inline-flex h-9 items-center rounded-lg border border-[#EAEAEA]">
                            <button
                              type="button"
                              onClick={() => {
                                if (item.quantity <= 1) {
                                  triggerRemove(item.productId, item.variant);
                                } else {
                                  updateCartQuantity(item.productId, item.variant, item.quantity - 1);
                                }
                              }}
                              aria-label="تقليل الكمية"
                              className="inline-flex h-9 w-9 items-center justify-center text-[#1E1B1C] hover:bg-[#F7F4F6]"
                            >
                              <Minus className="h-3.5 w-3.5" />
                            </button>
                            <span className="w-7 text-center text-xs font-semibold tabular-nums">
                              {item.quantity}
                            </span>
                            <button
                              type="button"
                              onClick={() =>
                                updateCartQuantity(item.productId, item.variant, item.quantity + 1)
                              }
                              aria-label="زيادة الكمية"
                              className="inline-flex h-9 w-9 items-center justify-center text-[#1E1B1C] hover:bg-[#F7F4F6]"
                            >
                              <Plus className="h-3.5 w-3.5" />
                            </button>
                          </div>
                          <span className="text-sm font-semibold text-[#29182B] tabular-nums whitespace-nowrap">
                            {formatPrice(unitPrice * item.quantity, siteContent.currency)}
                          </span>
                        </div>
                      </div>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>

          {cart.length > 0 && (
            <div className="border-t border-[#EAEAEA] bg-white px-4 py-4 sm:px-5">
              <div className="flex items-center justify-between gap-2 text-sm">
                <span className="text-[#595456]">المجموع الفرعي</span>
                <span className="text-lg font-semibold text-[#29182B] tabular-nums whitespace-nowrap">
                  {formatPrice(cartSubtotal, siteContent.currency)}
                </span>
              </div>
              <p className="mt-1 text-xs text-[#595456]">{siteContent.shippingNote}</p>
              <div className="mt-3.5 flex flex-col gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setIsCartOpen(false);
                    navigate({ name: 'checkout' });
                  }}
                  className="h-11 w-full rounded-lg bg-[#29182B] text-sm font-semibold text-white hover:bg-[#3C253F]"
                >
                  إتمام الطلب
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setIsCartOpen(false);
                    navigate({ name: 'cart' });
                  }}
                  className="h-10 w-full rounded-lg border border-[#EAEAEA] bg-white text-sm font-medium text-[#29182B] hover:border-[#C5A059]"
                >
                  عرض صفحة السلة كاملة
                </button>
              </div>
            </div>
          )}
        </div>
      </aside>
    </div>
  );
}
