import { useState } from 'react';
import { ArrowLeft, MessageCircle, Minus, Plus, ShoppingBag, Trash2 } from 'lucide-react';
import { ConfirmDialog } from '../components/ConfirmDialog';
import { SafeImage } from '../components/SafeImage';
import { isValidWhatsAppNumber } from '../config/store';
import { useStore } from '../context/StoreContext';
import { buildWhatsAppUrl, formatPiecesArabic, formatPrice } from '../utils/format';
import { getEffectiveImage, getEffectiveStock, getEffectiveUnitPrice } from '../utils/variants';

export function CartPage() {
  const {
    cart,
    cartCount,
    cartSubtotal,
    getProductById,
    updateCartQuantity,
    removeFromCart,
    clearCart,
    navigate,
    siteContent,
    showToast,
  } = useStore();
  const [removingKeys, setRemovingKeys] = useState<Record<string, boolean>>({});
  const [confirmClearOpen, setConfirmClearOpen] = useState(false);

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

  const cartSummaryMessage = cart
    .map((item) => {
      const p = getProductById(item.productId);
      if (!p) return null;
      const unitPrice = getEffectiveUnitPrice(p, item.variant);
      return `- ${p.name} (${item.variant}) × ${item.quantity} = ${formatPrice(unitPrice * item.quantity, siteContent.currency)}`;
    })
    .filter(Boolean)
    .join('\n');

  const whatsappUrl = buildWhatsAppUrl(
    isValidWhatsAppNumber(siteContent.whatsapp) ? siteContent.whatsapp : '',
    `مرحباً ${siteContent.brandName}، أود الاستفسار عن سلة التسوق التالية:\n${cartSummaryMessage}\nالمجموع: ${formatPrice(cartSubtotal, siteContent.currency)}`
  );

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#EAEAEA] pb-8">
        <div>
          <p className="text-xs font-semibold text-[#C5A059]">مراجعة الطلب</p>
          <h1 className="mt-2 text-3xl font-semibold text-[#29182B]">سلة التسوق</h1>
        </div>
        {cart.length > 0 && (
          <button
            type="button"
            onClick={() => setConfirmClearOpen(true)}
            className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-[#EAEAEA] bg-white px-3 text-xs font-medium text-[#595456] transition-colors hover:border-[#9E4554]/50 hover:text-[#9E4554] whitespace-nowrap"
          >
            <Trash2 className="h-3.5 w-3.5 shrink-0" strokeWidth={1.6} />
            <span>إفراغ السلة بالكامل</span>
          </button>
        )}
      </div>

      {cart.length === 0 ? (
        <div className="mt-16 flex flex-col items-center justify-center rounded-2xl border border-[#EAEAEA] bg-[#FFFFFF] px-6 py-20 text-center">
          <div className="flex h-16 w-16 items-center justify-center rounded-full bg-white text-[#C5A059] shadow-sm">
            <ShoppingBag className="h-7 w-7" strokeWidth={1.5} />
          </div>
          <h2 className="mt-5 text-xl font-semibold text-[#29182B]">سلتك فارغة حالياً</h2>
          <p className="mt-2 max-w-md text-sm text-[#595456]">
            ابدأ بإضافة العطور ومستحضرات التجميل التي تعجبك إلى السلة.
          </p>
          <button
            type="button"
            onClick={() => navigate({ name: 'products', filter: 'all' })}
            className="mt-6 h-12 rounded-xl bg-[#29182B] px-7 text-base font-semibold text-white hover:bg-[#3C253F]"
          >
            تصفح المنتجات
          </button>
        </div>
      ) : (
        <div className="mt-8 grid gap-8 sm:mt-10 sm:gap-10 lg:grid-cols-12">
          <div className="min-w-0 lg:col-span-8">
            <ul className="divide-y divide-[#EAEAEA] border-y border-[#EAEAEA]">
              {cart.map((item) => {
                const product = getProductById(item.productId);
                if (!product) return null;
                const isRemoving = Boolean(removingKeys[`${item.productId}::${item.variant}`]);
                const unitPrice = getEffectiveUnitPrice(product, item.variant);
                const itemImage = getEffectiveImage(product, item.variant);
                const maxStock = getEffectiveStock(product, item.variant);
                const atMax = maxStock !== null && item.quantity >= maxStock;
                return (
                  <li
                    key={`${item.productId}-${item.variant}`}
                    className={`flex flex-col gap-3.5 py-5 sm:flex-row sm:items-center sm:gap-4 sm:py-6 ${
                      isRemoving ? 'item-removing' : ''
                    }`}
                  >
                    <div className="flex min-w-0 flex-1 items-start gap-3.5 sm:items-center sm:gap-4">
                      <button
                        type="button"
                        onClick={() => navigate({ name: 'product', slug: product.slug })}
                        className="h-20 w-20 shrink-0 overflow-hidden rounded-xl bg-[#FFFFFF] sm:h-24 sm:w-24"
                      >
                        <SafeImage
                          src={itemImage}
                          alt={`${product.name} - ${item.variant}`}
                          className="h-full w-full object-cover"
                        />
                      </button>

                      <div className="min-w-0 flex-1">
                        <button
                          type="button"
                          onClick={() => navigate({ name: 'product', slug: product.slug })}
                          className="text-right text-[15px] font-semibold leading-snug text-[#29182B] hover:text-[#29182B] sm:text-base"
                        >
                          {product.name}
                        </button>
                        <p className="mt-1 text-xs text-[#595456]" dir="auto">
                          {item.variant} · {formatPrice(unitPrice, siteContent.currency)}
                        </p>
                      </div>
                    </div>

                    <div className="flex w-full flex-wrap items-center justify-between gap-2.5 sm:w-auto sm:flex-nowrap sm:justify-end sm:gap-4">
                      <div className="inline-flex h-11 shrink-0 items-center rounded-lg border border-[#EAEAEA] bg-white">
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
                          className="inline-flex h-11 w-10 items-center justify-center text-[#1E1B1C] hover:bg-[#FFFFFF]"
                        >
                          <Minus className="h-3.5 w-3.5" />
                        </button>
                        <span className="w-9 text-center text-sm font-semibold tabular-nums">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          disabled={atMax}
                          title={atMax ? 'تم بلوغ الحد الأقصى المتوفر' : 'زيادة الكمية'}
                          onClick={() =>
                            updateCartQuantity(item.productId, item.variant, item.quantity + 1)
                          }
                          aria-label="زيادة الكمية"
                          className="inline-flex h-11 w-10 items-center justify-center text-[#1E1B1C] hover:bg-[#FFFFFF] disabled:cursor-not-allowed disabled:opacity-40"
                        >
                          <Plus className="h-3.5 w-3.5" />
                        </button>
                      </div>

                      <div className="flex items-center gap-2">
                        <span className="text-left text-sm font-semibold text-[#29182B] tabular-nums whitespace-nowrap sm:min-w-[88px]">
                          {formatPrice(unitPrice * item.quantity, siteContent.currency)}
                        </span>

                        <button
                          type="button"
                          onClick={() => triggerRemove(item.productId, item.variant)}
                          aria-label={`حذف ${product.name} - ${item.variant}`}
                          className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-lg text-[#595456] transition-colors hover:bg-[#FFFFFF] hover:text-[#9E4554]"
                        >
                          <Trash2 className="h-4 w-4" strokeWidth={1.6} />
                        </button>
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>
          </div>

          {/* Summary */}
          <aside className="lg:col-span-4">
            <div className="rounded-2xl border border-[#EAEAEA] bg-white p-6">
              <h2 className="text-lg font-semibold text-[#29182B]">ملخص الطلب</h2>
              <div className="mt-5 space-y-3 border-b border-[#EAEAEA] pb-5 text-sm">
                <div className="flex items-center justify-between text-[#595456]">
                  <span>المجموع الفرعي</span>
                  <span className="font-medium text-[#29182B] tabular-nums">
                    {formatPrice(cartSubtotal, siteContent.currency)}
                  </span>
                </div>
                <div className="flex items-center justify-between text-[#595456]">
                  <span>التوصيل</span>
                  <span className="text-xs text-[#595456]">يُحدد عند التأكيد</span>
                </div>
              </div>
              <div className="mt-5 flex items-center justify-between">
                <span className="text-sm font-semibold text-[#29182B]">الإجمالي التقريبي</span>
                <span className="text-xl font-semibold text-[#29182B] tabular-nums">
                  {formatPrice(cartSubtotal, siteContent.currency)}
                </span>
              </div>
              <p className="mt-3 text-xs leading-relaxed text-[#595456]">
                {siteContent.shippingNote}
              </p>

              <div className="mt-6 flex flex-col gap-3">
                <button
                  type="button"
                  onClick={() => navigate({ name: 'checkout' })}
                  className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-lg bg-[#29182B] text-sm font-semibold text-white transition-colors hover:bg-[#3C253F]"
                >
                  <span>المتابعة لإتمام الطلب</span>
                  <ArrowLeft className="h-4 w-4" />
                </button>
                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-lg border border-[#C5A059] bg-white text-sm font-medium text-[#29182B] transition-colors hover:bg-white/70"
                >
                  <MessageCircle className="h-4 w-4 text-[#C5A059]" />
                  <span>الاستفسار عبر WhatsApp</span>
                </a>
              </div>
            </div>
          </aside>
        </div>
      )}

      <ConfirmDialog
        open={confirmClearOpen}
        title="تأكيد إفراغ السلة بالكامل"
        description={`هل أنت متأكد من حذف جميع المنتجات (${formatPiecesArabic(cartCount)}) من سلة التسوق؟`}
        confirmLabel="نعم، إفراغ السلة"
        cancelLabel="إلغاء"
        onCancel={() => setConfirmClearOpen(false)}
        onConfirm={() => {
          clearCart();
          setConfirmClearOpen(false);
          showToast('تم إفراغ سلة التسوق بالكامل', 'plum');
        }}
      />
    </div>
  );
}
