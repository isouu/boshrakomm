import React, { useMemo, useState } from 'react';
import { AlertCircle, ArrowRight, Check, Copy, MessageCircle, Trash2 } from 'lucide-react';
import { SafeImage } from '../components/SafeImage';
import { STORE_CONFIG, isValidWhatsAppNumber } from '../config/store';
import { useStore } from '../context/StoreContext';
import type { Order } from '../types/store';
import { buildWhatsAppUrl, formatPrice } from '../utils/format';
import { getEffectiveImage, getEffectiveUnitPrice } from '../utils/variants';

export function CheckoutPage() {
  const {
    cart,
    cartSubtotal,
    getProductById,
    placeOrder,
    clearCart,
    navigate,
    siteContent,
    showToast,
  } = useStore();

  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [stateName, setStateName] = useState('الخرطوم');
  const [city, setCity] = useState('');
  const [address, setAddress] = useState('');
  const [notes, setNotes] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [preparedOrder, setPreparedOrder] = useState<Order | null>(null);
  const [copied, setCopied] = useState(false);

  const hasValidWa = isValidWhatsAppNumber(siteContent.whatsapp);

  const buildOrderMessage = (
    orderNum: string,
    customerName: string,
    customerPhone: string,
    customerState: string,
    customerCity: string,
    customerAddress: string,
    customerNotes: string,
    itemsList: { productName: string; variant: string; quantity: number; price: number }[],
    totalAmount: number
  ) => {
    const lines = [
      `السلام عليكم متجر ${STORE_CONFIG.brandName} (${STORE_CONFIG.arabicName})`,
      `طلب جديد رقم: ${orderNum}`,
      '',
      `الاسم: ${customerName}`,
      `الهاتف: ${customerPhone}`,
      `الولاية: ${customerState}`,
      `المدينة/الحي: ${customerCity}`,
      `العنوان: ${customerAddress}`,
    ];
    if (customerNotes.trim()) {
      lines.push(`ملاحظات: ${customerNotes.trim()}`);
    }
    lines.push('', 'المنتجات:');
    itemsList.forEach((item) => {
      lines.push(
        `- ${item.productName} (${item.variant}) | السعر: ${formatPrice(
          item.price,
          siteContent.currency
        )} × الكمية: ${item.quantity} = ${formatPrice(
          item.price * item.quantity,
          siteContent.currency
        )}`
      );
    });
    lines.push('', `المجموع: ${formatPrice(totalAmount, siteContent.currency)}`);
    lines.push('(رسوم ومدة التوصيل تُحدد حسب المنطقة عند التأكيد)');
    return lines.join('\n');
  };

  const livePreviewMessage = useMemo(() => {
    const items = cart
      .map((item) => {
        const p = getProductById(item.productId);
        if (!p) return null;
        return {
          productName: p.name,
          variant: item.variant,
          quantity: item.quantity,
          price: getEffectiveUnitPrice(p, item.variant),
        };
      })
      .filter((x): x is NonNullable<typeof x> => x !== null);

    return buildOrderMessage(
      preparedOrder?.orderNumber || 'BR-جديد',
      fullName.trim() || '—',
      phone.trim() || '—',
      stateName.trim() || '—',
      city.trim() || '—',
      address.trim() || '—',
      notes,
      items,
      cartSubtotal
    );
  }, [
    address,
    cart,
    cartSubtotal,
    city,
    fullName,
    getProductById,
    notes,
    phone,
    preparedOrder?.orderNumber,
    siteContent.currency,
    stateName,
  ]);

  const validateAndPrepare = (): Order | null => {
    if (cart.length === 0) {
      showToast('سلة التسوق فارغة، أضف منتجاً أولاً', 'rose');
      return null;
    }
    const nextErrors: Record<string, string> = {};
    const phoneDigits = phone.replace(/[^\d]/g, '');

    if (fullName.trim().length < 2) {
      nextErrors.fullName = 'أدخل اسمك الكامل (حرفان على الأقل).';
    }
    if (phoneDigits.length < 9) {
      nextErrors.phone = 'أدخل رقم هاتف صحيحاً مكوّناً من 9 أرقام على الأقل.';
    }
    if (!stateName.trim()) {
      nextErrors.state = 'اختر الولاية من القائمة.';
    }
    if (city.trim().length < 2) {
      nextErrors.city = 'أدخل اسم المدينة أو الحي.';
    }
    if (address.trim().length < 4) {
      nextErrors.address = 'أدخل العنوان أو أقرب معلم واضح.';
    }

    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) {
      showToast('يرجى التحقق من الحقول المطلوبة وإكمالها بشكل صحيح', 'rose');
      window.requestAnimationFrame(() => {
        const formEl = document.getElementById('checkout-error-summary');
        if (formEl) {
          const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
          formEl.scrollIntoView({ behavior: prefersReduced ? 'auto' : 'smooth', block: 'center' });
        }
      });
      return null;
    }

    const order =
      preparedOrder ||
      placeOrder({
        fullName: fullName.trim(),
        phone: phone.trim(),
        state: stateName.trim(),
        city: city.trim(),
        address: address.trim(),
        notes: notes.trim() || undefined,
      });

    if (!preparedOrder) setPreparedOrder(order);
    return order;
  };

  const liveWhatsAppUrl = buildWhatsAppUrl(
    hasValidWa ? siteContent.whatsapp : '',
    livePreviewMessage
  );

  const handleDirectWhatsAppClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
    const order = validateAndPrepare();
    if (!order) {
      e.preventDefault();
    }
  };

  const handleCopyMessage = async () => {
    const order = validateAndPrepare();
    if (!order) return;
    const msg = buildOrderMessage(
      order.orderNumber,
      fullName.trim(),
      phone.trim(),
      stateName.trim(),
      city.trim(),
      address.trim(),
      notes,
      order.items,
      order.total
    );
    try {
      await navigator.clipboard.writeText(msg);
      setCopied(true);
      showToast('تم نسخ رسالة الطلب جاهزة للصق في واتساب', 'gold');
      window.setTimeout(() => setCopied(false), 2500);
    } catch {
      showToast('تعذّر النسخ التلقائي، يمكنك نسخ النص أدناه يدوياً', 'rose');
    }
  };

  if (cart.length === 0) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-20 text-center sm:px-6">
        <h1 className="text-2xl font-semibold text-[#29182B]">سلة التسوق فارغة</h1>
        <p className="mt-2 text-base text-[#595456]">
          أضف منتجاً واحداً على الأقل قبل المتابعة إلى إتمام الطلب.
        </p>
        <button
          type="button"
          onClick={() => navigate({ name: 'products', filter: 'all' })}
          className="mt-6 inline-flex h-12 items-center justify-center rounded-xl bg-[#29182B] px-7 text-base font-semibold text-white hover:bg-[#3C253F]"
        >
          تصفح المنتجات
        </button>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8 lg:py-12">
      <button
        type="button"
        onClick={() => navigate({ name: 'cart' })}
        className="mb-4 inline-flex min-h-[44px] items-center gap-2 text-sm font-medium text-[#29182B] hover:text-[#29182B]"
      >
        <ArrowRight className="h-4 w-4" />
        <span>الرجوع إلى السلة</span>
      </button>

      <div className="border-b border-[#E5E5E5] pb-6">
        <h1 className="text-2xl font-semibold text-[#29182B] sm:text-3xl">إتمام الطلب</h1>
        <p className="mt-2 text-base text-[#595456]">
          أدخل بيانات التوصيل، ثم اضغط على زر «إرسال الطلب عبر واتساب».
        </p>
      </div>

      {/* Clear Notice */}
      <div className="mt-6 flex items-start gap-3 rounded-xl border border-[#C5A059] bg-[#FFFFFF] p-4 text-base text-[#29182B]">
        <AlertCircle className="mt-1 h-5 w-5 shrink-0 text-[#29182B]" strokeWidth={1.9} />
        <p className="leading-relaxed">
          <strong className="font-semibold">تنبيه: </strong>
          لا يصل طلبك إلى المتجر إلا بعد فتح واتساب والضغط على زر إرسال الرسالة.
        </p>
      </div>

      <div className="mt-8 grid gap-8 lg:grid-cols-12">
        <form onSubmit={(e) => e.preventDefault()} noValidate className="min-w-0 space-y-5 lg:col-span-7">
          {Object.values(errors).some(Boolean) && (
            <div
              id="checkout-error-summary"
              role="alert"
              className="flex items-start gap-2.5 rounded-xl border border-[#F0DFE3] bg-[#FDF7F8] p-4 text-sm text-[#6E2D39]"
            >
              <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-[#8F3D4B]" strokeWidth={1.8} />
              <div>
                <p className="font-semibold">تعذّر تجهيز الطلب — يرجى مراجعة البيانات التالية:</p>
                <ul className="mt-1.5 list-inside list-disc space-y-0.5 text-xs sm:text-sm">
                  {Object.values(errors)
                    .filter(Boolean)
                    .map((msg, i) => (
                      <li key={i}>{msg}</li>
                    ))}
                </ul>
              </div>
            </div>
          )}
          <div className="grid gap-5 sm:grid-cols-2">
            <label className="block">
              <span className="block text-base font-semibold text-[#29182B]">الاسم *</span>
              <input
                type="text"
                autoComplete="name"
                value={fullName}
                onChange={(e) => {
                  setFullName(e.target.value);
                  if (errors.fullName) setErrors((prev) => ({ ...prev, fullName: '' }));
                }}
                placeholder="الاسم الكامل"
                className="mt-2 h-12 w-full rounded-xl border border-[#D4D1D2] bg-white px-4 text-base text-[#1E1B1C] focus:border-[#29182B] focus:outline-none"
              />
              {errors.fullName && (
                <p className="mt-1.5 text-sm font-medium text-[#8F3D4B]">{errors.fullName}</p>
              )}
            </label>

            <label className="block">
              <span className="block text-base font-semibold text-[#29182B]">الهاتف *</span>
              <input
                type="tel"
                inputMode="numeric"
                autoComplete="tel"
                dir="ltr"
                value={phone}
                onChange={(e) => {
                  setPhone(e.target.value);
                  if (errors.phone) setErrors((prev) => ({ ...prev, phone: '' }));
                }}
                placeholder="09XXXXXXXX"
                className="mt-2 h-12 w-full rounded-xl border border-[#D4D1D2] bg-white px-4 text-right text-base text-[#1E1B1C] tabular-nums focus:border-[#29182B] focus:outline-none"
              />
              {errors.phone && (
                <p className="mt-1.5 text-sm font-medium text-[#8F3D4B]">{errors.phone}</p>
              )}
            </label>
          </div>

          <div className="grid gap-5 sm:grid-cols-2">
            <label className="block">
              <span className="block text-base font-semibold text-[#29182B]">الولاية *</span>
              <select
                value={stateName}
                onChange={(e) => {
                  setStateName(e.target.value);
                  if (errors.state) setErrors((prev) => ({ ...prev, state: '' }));
                }}
                className="mt-2 h-12 w-full rounded-xl border border-[#D4D1D2] bg-white px-3 text-base text-[#1E1B1C] focus:border-[#29182B] focus:outline-none"
              >
                {STORE_CONFIG.sudanStates.map((st) => (
                  <option key={st} value={st}>
                    {st}
                  </option>
                ))}
              </select>
              {errors.state && (
                <p className="mt-1.5 text-sm font-medium text-[#8F3D4B]">{errors.state}</p>
              )}
            </label>

            <label className="block">
              <span className="block text-base font-semibold text-[#29182B]">المدينة / الحي *</span>
              <input
                type="text"
                value={city}
                onChange={(e) => {
                  setCity(e.target.value);
                  if (errors.city) setErrors((prev) => ({ ...prev, city: '' }));
                }}
                placeholder="مثال: أمدرمان، الإسكان"
                className="mt-2 h-12 w-full rounded-xl border border-[#D4D1D2] bg-white px-4 text-base text-[#1E1B1C] focus:border-[#29182B] focus:outline-none"
              />
              {errors.city && (
                <p className="mt-1.5 text-sm font-medium text-[#8F3D4B]">{errors.city}</p>
              )}
            </label>
          </div>

          <label className="block">
            <span className="block text-base font-semibold text-[#29182B]">العنوان *</span>
            <input
              type="text"
              value={address}
              onChange={(e) => {
                setAddress(e.target.value);
                if (errors.address) setErrors((prev) => ({ ...prev, address: '' }));
              }}
              placeholder="الحارة، رقم المنزل أو أقرب معلم"
              className="mt-2 h-12 w-full rounded-xl border border-[#D4D1D2] bg-white px-4 text-base text-[#1E1B1C] focus:border-[#29182B] focus:outline-none"
            />
            {errors.address && (
              <p className="mt-1.5 text-sm font-medium text-[#8F3D4B]">{errors.address}</p>
            )}
          </label>

          <label className="block">
            <span className="block text-base font-semibold text-[#29182B]">
              ملاحظات (اختياري)
            </span>
            <textarea
              rows={3}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="وقت التوصيل المناسب أو تفاصيل إضافية"
              className="mt-2 w-full rounded-xl border border-[#D4D1D2] bg-white px-4 py-3 text-base text-[#1E1B1C] focus:border-[#29182B] focus:outline-none"
            />
          </label>

          {!hasValidWa && (
            <p className="rounded-xl border border-[#E5E5E5] bg-[#FFFFFF] px-4 py-3 text-sm text-[#595456]">
              ملاحظة لصاحب المتجر: أضف رقم واتساب الطلبات في{' '}
              <code dir="ltr" className="font-semibold text-[#29182B]">
                src/config/store.ts
              </code>{' '}
              ليُفتح المحادثة مباشرة.
            </p>
          )}

          <div className="flex flex-col gap-3 pt-2 sm:flex-row">
            <a
              href={liveWhatsAppUrl}
              target="_blank"
              rel="noopener noreferrer"
              onClick={handleDirectWhatsAppClick}
              className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-[#29182B] px-5 text-[15px] font-semibold text-white transition-colors hover:bg-[#3C253F] sm:flex-1 sm:text-base whitespace-nowrap"
            >
              <MessageCircle className="h-5 w-5 shrink-0 text-[#C5A059]" strokeWidth={1.8} />
              <span>إرسال الطلب عبر واتساب</span>
            </a>

            <button
              type="button"
              onClick={handleCopyMessage}
              className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-xl border border-[#D4D1D2] bg-white px-5 text-[15px] font-medium text-[#29182B] hover:border-[#29182B] sm:w-auto sm:text-base whitespace-nowrap"
            >
              {copied ? (
                <Check className="h-5 w-5 shrink-0 text-[#2E6A4A]" />
              ) : (
                <Copy className="h-5 w-5 shrink-0 text-[#29182B]" />
              )}
              <span>{copied ? 'تم نسخ الرسالة' : 'نسخ رسالة الطلب'}</span>
            </button>
          </div>

          {preparedOrder && (
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#E5E5E5] bg-[#FFFFFF] p-4 text-sm">
              <span className="text-[#29182B]">
                تم تجهيز الطلب{' '}
                <strong className="tabular-nums" dir="ltr">
                  {preparedOrder.orderNumber}
                </strong>
                . بعد إرسال الرسالة يمكنك تفريغ السلة.
              </span>
              <button
                type="button"
                onClick={() => {
                  clearCart();
                  showToast('تم تفريغ السلة', 'plum');
                  navigate({ name: 'home' });
                }}
                className="inline-flex min-h-[44px] items-center gap-1.5 font-semibold text-[#8F3D4B] hover:underline"
              >
                <Trash2 className="h-4 w-4" />
                <span>تفريغ السلة</span>
              </button>
            </div>
          )}
        </form>

        {/* Order Summary */}
        <aside className="min-w-0 space-y-6 lg:col-span-5">
          <div className="rounded-2xl border border-[#E5E5E5] bg-white p-5 sm:p-6">
            <h2 className="text-lg font-semibold text-[#29182B]">ملخص المنتجات</h2>
            <ul className="mt-4 divide-y divide-[#E5E5E5]">
              {cart.map((item) => {
                const product = getProductById(item.productId);
                if (!product) return null;
                const unitPrice = getEffectiveUnitPrice(product, item.variant);
                const itemImage = getEffectiveImage(product, item.variant);
                return (
                  <li
                    key={`${item.productId}-${item.variant}`}
                    className="flex items-center gap-3 py-3"
                  >
                    <div className="h-14 w-14 shrink-0 overflow-hidden rounded-lg bg-white">
                      <SafeImage
                        src={itemImage}
                        alt={`${product.name} - ${item.variant}`}
                        className="h-full w-full object-cover"
                      />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-base font-medium text-[#29182B]">
                        {product.name}
                      </p>
                      <p className="text-sm text-[#595456] tabular-nums">
                        {item.variant} × {item.quantity}
                      </p>
                    </div>
                    <span className="text-base font-semibold text-[#29182B] tabular-nums whitespace-nowrap">
                      {formatPrice(unitPrice * item.quantity, siteContent.currency)}
                    </span>
                  </li>
                );
              })}
            </ul>
            <div className="mt-4 flex items-center justify-between border-t border-[#E5E5E5] pt-4">
              <span className="text-base font-semibold text-[#29182B]">المجموع</span>
              <span className="text-xl font-bold text-[#29182B] tabular-nums">
                {formatPrice(cartSubtotal, siteContent.currency)}
              </span>
            </div>
            <p className="mt-2 text-sm text-[#595456]">{siteContent.shippingNote}</p>
          </div>

          <div className="rounded-2xl border border-[#E5E5E5] bg-white p-5">
            <p className="text-sm font-semibold text-[#29182B]">معاينة رسالة واتساب</p>
            <pre className="mt-3 max-h-60 overflow-auto smooth-scroll whitespace-pre-wrap break-words rounded-lg bg-[#FFFFFF] p-3 font-arabic text-sm leading-relaxed text-[#1E1B1C]">
              {livePreviewMessage}
            </pre>
            <p className="mt-3 text-sm text-[#595456]">
              بإرسال الطلب فإنك توافق على{' '}
              <button
                type="button"
                onClick={() => navigate({ name: 'terms' })}
                className="font-semibold text-[#29182B] underline underline-offset-4"
              >
                الشروط والأحكام
              </button>
              .
            </p>
          </div>
        </aside>
      </div>
    </div>
  );
}
