import { useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  Check,
  Heart,
  Minus,
  Plus,
  ShoppingBag,
} from 'lucide-react';
import { ErrorStateCard } from '../components/ErrorStateCard';
import { ProductCard } from '../components/ProductCard';
import { ProductDetailSkeleton } from '../components/ProductSkeleton';
import { RevealOnScroll } from '../components/RevealOnScroll';
import { SafeImage } from '../components/SafeImage';
import { useStore } from '../context/StoreContext';
import { formatPiecesArabic, formatPrice } from '../utils/format';
import {
  getEffectiveImage,
  getEffectiveStock,
  getEffectiveUnitPrice,
  getFirstAvailableVariantName,
  getPriceRange,
  getVariantOptions,
  hasRichVariants,
  isProductOrderable,
  isVariantAvailable,
} from '../utils/variants';

interface VariantChoice {
  id: string;
  name: string;
  image: string;
  price: number;
  stock: number | null;
  available: boolean;
}

export function ProductDetailPage() {
  const {
    route,
    isHydrating,
    products,
    cart,
    getCategoryById,
    addToCart,
    addMultipleToCart,
    orderNow,
    orderMultipleNow,
    toggleWishlist,
    isInWishlist,
    navigate,
    siteContent,
  } = useStore();

  const slug = route.name === 'product' ? route.slug : '';
  const product = products.find((p) => p.slug === slug);

  const [focusedVariant, setFocusedVariant] = useState<string>('');
  const [singleQuantity, setSingleQuantity] = useState<number>(1);
  const [variantQuantities, setVariantQuantities] = useState<Record<string, number>>({});
  const [heartPulse, setHeartPulse] = useState(false);

  const richVariants = useMemo(
    () => (product ? getVariantOptions(product) : []),
    [product]
  );
  const isRich = Boolean(product && hasRichVariants(product));

  const variantChoices = useMemo<VariantChoice[]>(() => {
    if (!product) return [];
    if (richVariants.length > 0) {
      return richVariants.map((v) => ({
        id: v.id,
        name: v.name,
        image: v.image && v.image.trim() ? v.image.trim() : product.image,
        price:
          typeof v.price === 'number' && Number.isFinite(v.price) && v.price > 0
            ? v.price
            : product.price,
        stock: Math.max(0, Math.floor(v.stock)),
        available: v.stock > 0,
      }));
    }
    const list = Array.isArray(product.variants) ? product.variants : [];
    return list.map((vName, idx) => ({
      id: `opt-${idx}-${vName}`,
      name: vName,
      image: product.image,
      price: product.price,
      stock: null,
      available: product.inStock,
    }));
  }, [product, richVariants]);

  const isMultiVariant = variantChoices.length > 1;

  useEffect(() => {
    if (!product) return;
    const firstAvail = getFirstAvailableVariantName(product);
    setFocusedVariant(firstAvail);
    setSingleQuantity(1);
    const initialMap: Record<string, number> = {};
    if (variantChoices.length > 1) {
      const firstAvailableChoice = variantChoices.find((v) => v.available);
      if (firstAvailableChoice) {
        initialMap[firstAvailableChoice.name] = 1;
      }
    }
    setVariantQuantities(initialMap);
  }, [product?.id]);

  if (isHydrating) {
    return (
      <div className="mx-auto max-w-7xl px-3 py-8 sm:px-6 sm:py-12 lg:px-8 lg:py-14">
        <ProductDetailSkeleton />
      </div>
    );
  }

  if (!product) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-20 sm:px-6">
        <ErrorStateCard
          title="المنتج غير موجود"
          description="ربما تم حذف هذا المنتج أو تغيير رابطه. يمكنك العودة إلى المتجر وتصفح جميع المنتجات المتوفرة."
          actionLabel="عرض كل المنتجات"
          onAction={() => navigate({ name: 'products', filter: 'all' })}
          secondaryLabel="الصفحة الرئيسية"
          onSecondaryAction={() => navigate({ name: 'home' })}
        />
      </div>
    );
  }

  const category = getCategoryById(product.categoryId);
  const saved = isInWishlist(product.id);
  const activeVariantName = focusedVariant || getFirstAvailableVariantName(product);
  const activeImage = getEffectiveImage(product, activeVariantName);
  const activePrice = getEffectiveUnitPrice(product, activeVariantName);
  const activeStock = getEffectiveStock(product, activeVariantName);
  const activeAvailable = isVariantAvailable(product, activeVariantName);
  const productOrderable = isProductOrderable(product);
  const priceRange = getPriceRange(product);
  const hasPriceSpread = isRich && priceRange.max > priceRange.min;
  const hasDiscount = Boolean(
    !isRich && product.originalPrice && product.originalPrice > product.price
  );
  const related = product.categoryId
    ? products
        .filter((p) => p.categoryId === product.categoryId && p.id !== product.id)
        .slice(0, 4)
    : [];

  // Multi-variant derived selections
  const selectedEntries = variantChoices
    .filter((c) => c.available && (variantQuantities[c.name] || 0) > 0)
    .map((c) => ({
      product,
      variant: c.name,
      quantity:
        c.stock !== null
          ? Math.min(variantQuantities[c.name] || 0, c.stock)
          : variantQuantities[c.name] || 0,
      unitPrice: c.price,
    }))
    .filter((e) => e.quantity > 0);

  const selectedTypesCount = selectedEntries.length;
  const selectedTotalQty = selectedEntries.reduce((sum, e) => sum + e.quantity, 0);
  const selectedSubtotal = selectedEntries.reduce((sum, e) => sum + e.unitPrice * e.quantity, 0);
  const availableChoices = variantChoices.filter((c) => c.available);
  const allAvailableSelected =
    availableChoices.length > 0 &&
    availableChoices.every((c) => (variantQuantities[c.name] || 0) > 0);

  const getCartQtyForVariant = (variantName: string) =>
    cart.find((item) => item.productId === product.id && item.variant === variantName)?.quantity || 0;

  const handleFocusVariant = (variantName: string) => {
    setFocusedVariant(variantName);
    if (!isMultiVariant) {
      const nextStock = getEffectiveStock(product, variantName);
      if (nextStock !== null && nextStock > 0) {
        setSingleQuantity((q) => Math.min(q, nextStock));
      } else if (nextStock === 0) {
        setSingleQuantity(1);
      }
    }
  };

  const toggleVariantSelection = (choice: VariantChoice) => {
    if (!choice.available) return;
    setFocusedVariant(choice.name);
    setVariantQuantities((prev) => {
      const current = prev[choice.name] || 0;
      if (current > 0) {
        const next = { ...prev };
        delete next[choice.name];
        return next;
      }
      return { ...prev, [choice.name]: 1 };
    });
  };

  const setVariantQty = (choice: VariantChoice, nextQty: number) => {
    if (!choice.available) return;
    setFocusedVariant(choice.name);
    const bounded =
      choice.stock !== null ? Math.max(0, Math.min(nextQty, choice.stock)) : Math.max(0, nextQty);
    setVariantQuantities((prev) => {
      const next = { ...prev };
      if (bounded <= 0) {
        delete next[choice.name];
      } else {
        next[choice.name] = bounded;
      }
      return next;
    });
  };

  const selectAllAvailable = () => {
    const next: Record<string, number> = {};
    for (const choice of availableChoices) {
      next[choice.name] = Math.max(1, variantQuantities[choice.name] || 1);
    }
    setVariantQuantities(next);
  };

  const clearAllSelections = () => {
    setVariantQuantities({});
  };

  const renderWishlistButton = (extraClass = '') => (
    <button
      type="button"
      onClick={() => {
        const willSave = !saved;
        toggleWishlist(product.id);
        if (willSave) {
          setHeartPulse(false);
          window.requestAnimationFrame(() => {
            setHeartPulse(true);
            window.setTimeout(() => setHeartPulse(false), 320);
          });
        }
      }}
      aria-label={saved ? 'إزالة من المفضلة' : 'إضافة إلى المفضلة'}
      aria-pressed={saved}
      className={`inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-lg border ${
        saved
          ? 'border-[#29182B] bg-[#FFFFFF] text-[#29182B]'
          : 'border-[#EAEAEA] bg-white text-[#1E1B1C] hover:border-[#29182B] hover:text-[#29182B]'
      } ${extraClass}`}
    >
      <Heart
        className={`h-5 w-5 transition-colors duration-150 ${
          saved ? 'fill-[#29182B]' : ''
        } ${heartPulse ? 'animate-heart-pulse' : ''}`}
        strokeWidth={1.7}
      />
    </button>
  );

  return (
    <div className="mx-auto max-w-7xl px-3 py-6 sm:px-6 sm:py-10 lg:px-8 lg:py-14">
      {/* Breadcrumb */}
      <nav aria-label="مسار التصفح" className="mb-6 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-[#595456] sm:mb-8">
        <button
          type="button"
          onClick={() => navigate({ name: 'products', filter: 'all' })}
          className="inline-flex min-h-[36px] items-center gap-1 font-medium text-[#29182B] hover:text-[#29182B]"
        >
          <ArrowRight className="h-3.5 w-3.5 shrink-0" />
          <span>المنتجات</span>
        </button>
        {category && (
          <>
            <span>/</span>
            <button
              type="button"
              onClick={() => navigate({ name: 'products', categorySlug: category.slug })}
              className="hover:text-[#29182B]"
            >
              {category.name}
            </button>
          </>
        )}
        <span>/</span>
        <span className="max-w-full truncate text-[#595456]">{product.name}</span>
      </nav>

      {/* Main Split */}
      <div className="grid gap-8 lg:grid-cols-12 lg:gap-14">
        {/* Gallery */}
        <div className="min-w-0 lg:col-span-6">
          <RevealOnScroll>
            <div className="group aspect-[4/3] w-full overflow-hidden rounded-2xl border border-[#EAEAEA] bg-[#FFFFFF]">
              <SafeImage
                key={activeImage}
                src={activeImage}
                alt={isRich ? `${product.name} - ${activeVariantName}` : product.name}
                className="h-full w-full object-cover transition-transform duration-300 ease-out motion-safe:group-hover:scale-[1.04]"
                eager
              />
            </div>
            {isRich && richVariants.length > 1 && (
              <div className="mt-3 grid grid-cols-4 gap-2.5 sm:gap-3">
                {richVariants.map((variant) => {
                  const active = activeVariantName === variant.name;
                  const qtySelected = variantQuantities[variant.name] || 0;
                  return (
                    <button
                      key={variant.id}
                      type="button"
                      onClick={() => handleFocusVariant(variant.name)}
                      aria-label={`عرض ${variant.name}`}
                      aria-pressed={active}
                      className={`group/thumb relative aspect-[4/3] overflow-hidden rounded-xl border bg-white transition-colors ${
                        active
                          ? 'border-[#29182B] ring-1 ring-[#29182B]'
                          : 'border-[#EAEAEA] hover:border-[#C5A059]'
                      }`}
                    >
                      <SafeImage
                        src={variant.image || product.image}
                        alt={variant.name}
                        className={`h-full w-full object-cover transition-opacity ${
                          variant.stock <= 0 ? 'opacity-50' : ''
                        }`}
                      />
                      {qtySelected > 0 && (
                        <span className="absolute top-1.5 right-1.5 inline-flex h-5 min-w-[20px] items-center justify-center rounded-full bg-[#29182B] px-1.5 text-[11px] font-semibold text-white tabular-nums shadow-sm">
                          {qtySelected}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            )}
          </RevealOnScroll>
        </div>

        {/* Purchase Module */}
        <div className="flex min-w-0 flex-col lg:col-span-6">
          <div className="flex flex-wrap items-center gap-2 text-xs text-[#595456]">
            <span>{category?.name}</span>
            {product.brand && (
              <>
                <span aria-hidden="true">·</span>
                <span dir="ltr">{product.brand}</span>
              </>
            )}
            <span aria-hidden="true">·</span>
            <span className={activeAvailable ? 'text-[#2E6A4A] font-medium' : 'text-[#9E4554] font-medium'}>
              {isRich && activeStock !== null
                ? activeStock > 5
                  ? `متوفر للطلب (${formatPiecesArabic(activeStock)})`
                  : activeStock > 0
                  ? `كمية محدودة (${formatPiecesArabic(activeStock)} متبقية)`
                  : 'نفدت الكمية لهذا الخيار'
                : activeAvailable
                ? 'متوفر للطلب'
                : 'نفدت الكمية'}
            </span>
            {product.isDemo && (
              <>
                <span aria-hidden="true">·</span>
                <span className="rounded border border-[#E6D9BE] bg-[#FBF8F1] px-2 py-0.5 text-[11px] font-medium text-[#7A5D24]">
                  عرض تجريبي (أسعار وكميات مثال)
                </span>
              </>
            )}
          </div>

          <h1 className="mt-3 text-2xl font-semibold leading-snug text-[#1E1B1C] sm:text-3xl lg:text-4xl">
            {product.name}
          </h1>

          <div className="mt-4 flex flex-wrap items-baseline gap-3">
            <span className="text-2xl font-semibold text-[#29182B] tabular-nums">
              {hasPriceSpread && isMultiVariant
                ? `${formatPrice(priceRange.min, siteContent.currency)} – ${formatPrice(priceRange.max, siteContent.currency)}`
                : formatPrice(activePrice, siteContent.currency)}
            </span>
            {hasDiscount && product.originalPrice && (
              <span className="text-base text-[#595456] line-through tabular-nums">
                {formatPrice(product.originalPrice, siteContent.currency)}
              </span>
            )}
            {isRich && (
              <span className="text-sm text-[#595456]" dir="auto">
                {activeVariantName} ({formatPrice(activePrice, siteContent.currency)})
              </span>
            )}
          </div>

          <p className="mt-5 text-[15px] leading-[1.85] text-[#1E1B1C]">{product.description}</p>

          {/* Fragrance / Ingredient Notes */}
          {product.notes && product.notes.length > 0 && (
            <div className="mt-6 border-t border-[#EAEAEA] pt-5">
              <p className="text-xs font-semibold text-[#29182B]">المكونات / النفحات البارزة</p>
              <p className="mt-2 text-sm text-[#595456]">{product.notes.join(' · ')}</p>
            </div>
          )}

          {/* Multi-Variant Selection & Independent Quantities */}
          {isMultiVariant ? (
            <div className="mt-6 border-t border-[#EAEAEA] pt-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <p dir="rtl" className="font-arabic text-sm font-semibold leading-[1.7] text-[#29182B]">
                    {isRich ? 'اختر الروائح والأنواع والكميات' : 'اختر الأحجام / الخيارات والكميات'}
                  </p>
                  <p className="mt-0.5 text-xs text-[#595456]">
                    يمكنك اختيار نوع واحد أو عدة أنواع وتحديد الكمية لكل نوع أو إضافتها منفردة.
                  </p>
                </div>

                {availableChoices.length > 1 && (
                  <div className="flex items-center gap-3 text-xs font-semibold">
                    {!allAvailableSelected && (
                      <button
                        type="button"
                        onClick={selectAllAvailable}
                        className="text-[#29182B] underline decoration-[#C5A059] underline-offset-4 hover:text-[#3C253F]"
                      >
                        تحديد الكل
                      </button>
                    )}
                    {selectedTypesCount > 0 && (
                      <button
                        type="button"
                        onClick={clearAllSelections}
                        className="text-[#595456] hover:text-[#9E4554]"
                      >
                        إلغاء التحديد
                      </button>
                    )}
                  </div>
                )}
              </div>

              <div className="mt-3.5 space-y-2.5">
                {variantChoices.map((choice) => {
                  const qty = variantQuantities[choice.name] || 0;
                  const isSelected = qty > 0 && choice.available;
                  const isFocused = activeVariantName === choice.name;
                  const inCartQty = getCartQtyForVariant(choice.name);
                  const atMax = choice.stock !== null && qty >= choice.stock;

                  return (
                    <div
                      key={choice.id}
                      className={`rounded-xl border p-3 transition-colors ${
                        isSelected
                          ? 'border-[#29182B] bg-[#FAF8F9]/80 ring-1 ring-[#29182B]/20'
                          : isFocused
                          ? 'border-[#C5A059] bg-white'
                          : 'border-[#EAEAEA] bg-white hover:border-[#D4D1D2]'
                      } ${!choice.available ? 'opacity-65' : ''}`}
                    >
                      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                        {/* Right side: Checkbox + Thumbnail + Name + Price + Stock */}
                        <div className="flex min-w-0 flex-1 items-center gap-3">
                          <button
                            type="button"
                            disabled={!choice.available}
                            onClick={() => toggleVariantSelection(choice)}
                            role="checkbox"
                            aria-checked={isSelected}
                            aria-label={`اختيار ${choice.name}`}
                            className={`inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-md border transition-colors ${
                              !choice.available
                                ? 'cursor-not-allowed border-[#E5E5E5] bg-[#F5F4F5]'
                                : isSelected
                                ? 'border-[#29182B] bg-[#29182B] text-white'
                                : 'border-[#D4D1D2] bg-white hover:border-[#29182B]'
                            }`}
                          >
                            {isSelected && <Check className="h-3.5 w-3.5" strokeWidth={2.5} />}
                          </button>

                          <button
                            type="button"
                            onClick={() => handleFocusVariant(choice.name)}
                            aria-label={`معاينة صورة ${choice.name}`}
                            className="h-14 w-16 shrink-0 overflow-hidden rounded-lg border border-[#EAEAEA] bg-white"
                          >
                            <SafeImage
                              src={choice.image}
                              alt={choice.name}
                              className="h-full w-full object-cover"
                            />
                          </button>

                          <button
                            type="button"
                            onClick={() => handleFocusVariant(choice.name)}
                            className="min-w-0 flex-1 text-right"
                          >
                            <p
                              className="font-arabic text-sm font-semibold leading-[1.55] text-[#1E1B1C] break-words"
                              dir="auto"
                            >
                              {choice.name}
                            </p>
                            <div className="mt-0.5 flex flex-wrap items-center gap-x-2.5 gap-y-0.5 text-xs">
                              <span className="font-semibold text-[#29182B] tabular-nums">
                                {formatPrice(choice.price, siteContent.currency)}
                              </span>
                              <span
                                className={`tabular-nums ${
                                  !choice.available
                                    ? 'text-[#9E4554]'
                                    : choice.stock !== null && choice.stock <= 5
                                    ? 'text-[#8C6218]'
                                    : 'text-[#2E6A4A]'
                                }`}
                              >
                                {!choice.available
                                  ? 'نفذت الكمية'
                                  : choice.stock !== null
                                  ? `${choice.stock} متوفر`
                                  : 'متوفر'}
                              </span>
                              {inCartQty > 0 && (
                                <span className="rounded bg-[#FAF3E6] px-1.5 py-0.5 text-[11px] font-medium text-[#7A5D24] tabular-nums">
                                  في السلة: {inCartQty}
                                </span>
                              )}
                            </div>
                          </button>
                        </div>

                        {/* Left side: Per-Variant Quantity Stepper + Individual Add CTA */}
                        <div className="flex items-center justify-between gap-2 border-t border-[#F0ECEE] pt-2.5 sm:justify-end sm:border-t-0 sm:pt-0">
                          <div className="inline-flex h-10 shrink-0 items-center rounded-lg border border-[#EAEAEA] bg-white">
                            <button
                              type="button"
                              disabled={!choice.available || qty <= 0}
                              onClick={() => setVariantQty(choice, qty - 1)}
                              aria-label={`تقليل كمية ${choice.name}`}
                              className="inline-flex h-10 w-9 items-center justify-center text-[#1E1B1C] hover:bg-[#FAF8F9] disabled:cursor-not-allowed disabled:opacity-40"
                            >
                              <Minus className="h-3.5 w-3.5" />
                            </button>
                            <span
                              aria-label={`كمية ${choice.name}`}
                              className="w-8 text-center text-sm font-semibold text-[#1E1B1C] tabular-nums"
                            >
                              {qty}
                            </span>
                            <button
                              type="button"
                              disabled={!choice.available || atMax}
                              onClick={() => setVariantQty(choice, qty + 1)}
                              aria-label={`زيادة كمية ${choice.name}`}
                              className="inline-flex h-10 w-9 items-center justify-center text-[#1E1B1C] hover:bg-[#FAF8F9] disabled:cursor-not-allowed disabled:opacity-40"
                            >
                              <Plus className="h-3.5 w-3.5" />
                            </button>
                          </div>

                          <button
                            type="button"
                            disabled={!choice.available}
                            onClick={() => {
                              handleFocusVariant(choice.name);
                              addToCart(product, choice.name, qty > 0 ? qty : 1, false);
                            }}
                            aria-label={`إضافة ${choice.name} إلى السلة`}
                            className={`font-arabic inline-flex h-10 shrink-0 items-center gap-1.5 rounded-lg border px-3 text-xs font-semibold leading-[1.6] transition-colors whitespace-nowrap ${
                              choice.available
                                ? 'border-[#D4D1D2] bg-white text-[#29182B] hover:border-[#29182B] hover:bg-[#FAF8F9]'
                                : 'cursor-not-allowed border-[#EAEAEA] bg-[#F5F4F5] text-[#595456]'
                            }`}
                          >
                            <ShoppingBag className="h-3.5 w-3.5 shrink-0" strokeWidth={1.8} />
                            <span>{qty > 1 ? `أضف (${qty})` : 'أضف للسلة'}</span>
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Multi-Variant Selection Summary + Batch CTAs */}
              <div className="mt-6 space-y-3 border-t border-[#EAEAEA] pt-5">
                {selectedTypesCount > 0 ? (
                  <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#EAEAEA] bg-[#FAF8F9] px-4 py-3 text-sm">
                    <span className="font-medium text-[#29182B]">
                      المختار: <strong className="font-semibold">{selectedTypesCount}</strong>{' '}
                      {selectedTypesCount === 1 ? 'نوع' : selectedTypesCount === 2 ? 'نوعين' : 'أنواع'}{' '}
                      ({formatPiecesArabic(selectedTotalQty)})
                    </span>
                    <span className="font-bold text-[#29182B] tabular-nums">
                      {formatPrice(selectedSubtotal, siteContent.currency)}
                    </span>
                  </div>
                ) : (
                  <p className="rounded-xl border border-dashed border-[#D4D1D2] bg-white px-4 py-3 text-xs text-[#595456]">
                    حدّد نوعاً واحداً أو أكثر من القائمة أعلاه لإضافتها دفعة واحدة، أو اضغط «أضف للسلة» بجانب أي نوع لإضافته منفرداً.
                  </p>
                )}

                <div className="flex items-center gap-2.5 sm:gap-3">
                  <button
                    type="button"
                    dir="rtl"
                    disabled={!productOrderable || selectedEntries.length === 0}
                    onClick={() => orderMultipleNow(selectedEntries)}
                    className={`font-arabic inline-flex min-h-[50px] flex-1 items-center justify-center gap-2 rounded-lg px-5 py-2.5 text-center text-[15px] font-semibold leading-[1.6] transition-colors ${
                      productOrderable && selectedEntries.length > 0
                        ? 'bg-[#29182B] text-white hover:bg-[#3C253F]'
                        : 'cursor-not-allowed bg-[#F5F4F5] text-[#595456]'
                    }`}
                  >
                    <span className="block py-0.5 leading-[1.6]">
                      {!productOrderable
                        ? 'غير متوفر حالياً'
                        : selectedTypesCount > 1
                        ? `اطلب المختارة الآن (${selectedTypesCount})`
                        : 'اطلب الآن'}
                    </span>
                  </button>

                  {renderWishlistButton()}
                </div>

                <button
                  type="button"
                  dir="rtl"
                  disabled={!productOrderable || selectedEntries.length === 0}
                  onClick={() => addMultipleToCart(selectedEntries, true)}
                  className={`font-arabic inline-flex min-h-[50px] w-full items-center justify-center gap-2 rounded-lg border px-4 py-2.5 text-center text-sm font-medium leading-[1.6] transition-colors ${
                    productOrderable && selectedEntries.length > 0
                      ? 'border-[#D4D1D2] bg-white text-[#29182B] hover:border-[#29182B]'
                      : 'cursor-not-allowed border-[#EAEAEA] bg-[#F5F4F5] text-[#595456]'
                  }`}
                >
                  <ShoppingBag className="h-4 w-4 shrink-0" strokeWidth={1.8} />
                  <span className="py-0.5 leading-[1.6]">
                    {!productOrderable
                      ? 'غير متوفر حالياً'
                      : selectedEntries.length === 0
                      ? 'اختر نوعاً واحداً على الأقل'
                      : selectedTypesCount === 1
                      ? `أضف للسلة — ${selectedEntries[0].variant} (${formatPiecesArabic(selectedTotalQty)})`
                      : `إضافة الأنواع المختارة إلى السلة (${
                          selectedTypesCount === 2
                            ? 'نوعان'
                            : selectedTypesCount <= 10
                            ? `${selectedTypesCount} أنواع`
                            : `${selectedTypesCount} نوعاً`
                        } · ${formatPiecesArabic(selectedTotalQty)})`}
                  </span>
                </button>
              </div>
            </div>
          ) : (
            /* Single-Variant / Standard Product Actions */
            <div className="mt-8 space-y-3 border-t border-[#EAEAEA] pt-6">
              {variantChoices.length === 1 && (
                <div className="pb-2">
                  <p dir="rtl" className="font-arabic text-xs font-semibold text-[#595456]">
                    الخيار المتوفر: <span className="text-[#29182B]">{variantChoices[0].name}</span>
                  </p>
                </div>
              )}

              <div className="flex flex-wrap items-center justify-between gap-2.5 sm:flex-nowrap sm:gap-3">
                {/* Quantity */}
                <div className="inline-flex h-12 shrink-0 items-center rounded-lg border border-[#EAEAEA] bg-white">
                  <button
                    type="button"
                    onClick={() => setSingleQuantity((q) => Math.max(1, q - 1))}
                    aria-label="تقليل الكمية"
                    className="inline-flex h-12 w-11 items-center justify-center text-[#1E1B1C] hover:bg-[#FFFFFF]"
                  >
                    <Minus className="h-4 w-4" />
                  </button>
                  <span className="w-10 text-center text-sm font-semibold tabular-nums">
                    {singleQuantity}
                  </span>
                  <button
                    type="button"
                    disabled={!activeAvailable || (activeStock !== null && singleQuantity >= activeStock)}
                    onClick={() =>
                      setSingleQuantity((q) =>
                        activeStock !== null ? Math.min(activeStock, q + 1) : q + 1
                      )
                    }
                    aria-label="زيادة الكمية"
                    className="inline-flex h-12 w-11 items-center justify-center text-[#1E1B1C] hover:bg-[#FFFFFF] disabled:opacity-40"
                  >
                    <Plus className="h-4 w-4" />
                  </button>
                </div>

                {/* Order Now */}
                <button
                  type="button"
                  dir="rtl"
                  disabled={!activeAvailable}
                  onClick={() => orderNow(product, activeVariantName, singleQuantity)}
                  className={`font-arabic order-3 inline-flex min-h-[50px] w-full items-center justify-center gap-2 rounded-lg px-6 py-2.5 text-center text-[15px] font-semibold leading-[1.6] transition-colors sm:order-none sm:w-auto sm:flex-1 ${
                    activeAvailable
                      ? 'bg-[#29182B] text-white hover:bg-[#3C253F]'
                      : 'cursor-not-allowed bg-[#F5F4F5] text-[#595456]'
                  }`}
                >
                  <span className="block py-0.5 leading-[1.6]">
                    {activeAvailable ? 'اطلب الآن' : 'غير متوفر حالياً'}
                  </span>
                </button>

                {renderWishlistButton('order-2 sm:order-none')}
              </div>

              {/* Add to Cart secondary button */}
              <button
                type="button"
                dir="rtl"
                disabled={!activeAvailable}
                onClick={() => addToCart(product, activeVariantName, singleQuantity, true)}
                className={`font-arabic inline-flex min-h-[50px] w-full items-center justify-center gap-2 rounded-lg border px-4 py-2.5 text-center text-sm font-medium leading-[1.6] transition-colors ${
                  activeAvailable
                    ? 'border-[#D4D1D2] bg-white text-[#29182B] hover:border-[#29182B]'
                    : 'cursor-not-allowed border-[#EAEAEA] bg-[#F5F4F5] text-[#595456]'
                }`}
              >
                <ShoppingBag className="h-4 w-4 shrink-0" strokeWidth={1.8} />
                <span className="py-0.5 leading-[1.6]">
                  {activeAvailable ? 'أضف إلى سلة التسوق' : 'غير متوفر حالياً'}
                </span>
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Related Products */}
      {related.length > 0 && (
        <section className="mt-20 border-t border-[#EAEAEA] pt-14">
          <h2 className="text-2xl font-semibold text-[#29182B]">قد يعجبك أيضاً</h2>
          <div className="mt-6 grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4">
            {related.map((item, idx) => (
              <RevealOnScroll key={item.id} delay={(idx % 4) * 35}>
                <ProductCard product={item} />
              </RevealOnScroll>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
