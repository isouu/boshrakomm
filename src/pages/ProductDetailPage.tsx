import { useEffect, useState } from 'react';
import {
  ArrowRight,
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
import { formatPrice } from '../utils/format';
import {
  getEffectiveImage,
  getEffectiveStock,
  getEffectiveUnitPrice,
  getFirstAvailableVariantName,
  getVariantOptions,
  hasRichVariants,
  isVariantAvailable,
} from '../utils/variants';

export function ProductDetailPage() {
  const {
    route,
    isHydrating,
    products,
    getCategoryById,
    addToCart,
    orderNow,
    toggleWishlist,
    isInWishlist,
    navigate,
    siteContent,
  } = useStore();

  const slug = route.name === 'product' ? route.slug : '';
  const product = products.find((p) => p.slug === slug);

  const [selectedVariant, setSelectedVariant] = useState<string>('');
  const [quantity, setQuantity] = useState<number>(1);
  const [heartPulse, setHeartPulse] = useState(false);

  useEffect(() => {
    if (product) {
      setSelectedVariant(getFirstAvailableVariantName(product));
      setQuantity(1);
    }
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
  const richVariants = getVariantOptions(product);
  const isRich = hasRichVariants(product);
  const activeVariantName = selectedVariant || getFirstAvailableVariantName(product);
  const activeImage = getEffectiveImage(product, activeVariantName);
  const activePrice = getEffectiveUnitPrice(product, activeVariantName);
  const activeStock = getEffectiveStock(product, activeVariantName);
  const activeAvailable = isVariantAvailable(product, activeVariantName);
  const hasDiscount = Boolean(
    !isRich && product.originalPrice && product.originalPrice > product.price
  );
  const related = products
    .filter((p) => p.categoryId === product.categoryId && p.id !== product.id)
    .slice(0, 4);

  const handleSelectVariant = (variantName: string) => {
    setSelectedVariant(variantName);
    const nextStock = getEffectiveStock(product, variantName);
    if (nextStock !== null && nextStock > 0) {
      setQuantity((q) => Math.min(q, nextStock));
    } else if (nextStock === 0) {
      setQuantity(1);
    }
  };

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
                  return (
                    <button
                      key={variant.id}
                      type="button"
                      onClick={() => handleSelectVariant(variant.name)}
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
                  ? `متوفر للطلب (${activeStock} قطعة)`
                  : activeStock > 0
                  ? `كمية محدودة (${activeStock} قطع متبقية)`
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
              {formatPrice(activePrice, siteContent.currency)}
            </span>
            {hasDiscount && product.originalPrice && (
              <span className="text-base text-[#595456] line-through tabular-nums">
                {formatPrice(product.originalPrice, siteContent.currency)}
              </span>
            )}
            {isRich && (
              <span className="text-sm text-[#595456]" dir="ltr">
                {activeVariantName}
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

          {/* Variant Selector */}
          {isRich ? (
            <div className="mt-6 border-t border-[#EAEAEA] pt-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="text-xs font-semibold text-[#29182B]">
                  اختر الرائحة / الخيار:{' '}
                  <span className="font-normal text-[#595456]" dir="ltr">
                    {activeVariantName}
                  </span>
                </p>
                {activeStock !== null && (
                  <span
                    className={`text-xs font-medium tabular-nums ${
                      activeStock === 0
                        ? 'text-[#9E4554]'
                        : activeStock <= 5
                        ? 'text-[#8C6218]'
                        : 'text-[#2E6A4A]'
                    }`}
                  >
                    {activeStock === 0 ? 'غير متوفر' : `المتوفر: ${activeStock}`}
                  </span>
                )}
              </div>

              <div className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                {richVariants.map((variant) => {
                  const active = activeVariantName === variant.name;
                  const out = variant.stock <= 0;
                  const varPrice =
                    typeof variant.price === 'number' && variant.price > 0
                      ? variant.price
                      : product.price;
                  return (
                    <button
                      key={variant.id}
                      type="button"
                      onClick={() => handleSelectVariant(variant.name)}
                      aria-pressed={active}
                      className={`flex items-center gap-3 rounded-xl border p-2.5 text-right transition-colors ${
                        active
                          ? 'border-[#29182B] bg-[#FAF8F9] ring-1 ring-[#29182B]'
                          : 'border-[#EAEAEA] bg-white hover:border-[#C5A059]'
                      } ${out ? 'opacity-65' : ''}`}
                    >
                      <div className="h-12 w-14 shrink-0 overflow-hidden rounded-lg border border-[#EAEAEA] bg-white">
                        <SafeImage
                          src={variant.image || product.image}
                          alt={variant.name}
                          className="h-full w-full object-cover"
                        />
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-semibold text-[#1E1B1C]" dir="ltr">
                          {variant.name}
                        </p>
                        <div className="mt-0.5 flex flex-wrap items-center justify-between gap-x-2 text-xs">
                          <span className="font-medium text-[#29182B] tabular-nums">
                            {formatPrice(varPrice, siteContent.currency)}
                          </span>
                          <span
                            className={`tabular-nums ${
                              out
                                ? 'text-[#9E4554]'
                                : variant.stock <= 5
                                ? 'text-[#8C6218]'
                                : 'text-[#2E6A4A]'
                            }`}
                          >
                            {out ? 'نفذت الكمية' : `${variant.stock} متوفر`}
                          </span>
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          ) : (
            Array.isArray(product.variants) &&
            product.variants.length > 0 && (
              <div className="mt-6 border-t border-[#EAEAEA] pt-5">
                <p className="text-xs font-semibold text-[#29182B]">الحجم / الخيار</p>
                <div className="mt-3 flex flex-wrap gap-2.5">
                  {product.variants.map((variant) => {
                    const active = (selectedVariant || product.variants[0]) === variant;
                    return (
                      <button
                        key={variant}
                        type="button"
                        onClick={() => setSelectedVariant(variant)}
                        className={`h-11 rounded-lg border px-4 text-sm font-medium transition-colors whitespace-nowrap ${
                          active
                            ? 'border-[#29182B] bg-[#29182B] text-white'
                            : 'border-[#EAEAEA] bg-white text-[#1E1B1C] hover:border-[#C5A059]'
                        }`}
                      >
                        {variant}
                      </button>
                    );
                  })}
                </div>
              </div>
            )
          )}

          {/* Actions */}
          <div className="mt-8 space-y-3 border-t border-[#EAEAEA] pt-6">
            <div className="flex flex-wrap items-center justify-between gap-2.5 sm:flex-nowrap sm:gap-3">
              {/* Quantity */}
              <div className="inline-flex h-12 shrink-0 items-center rounded-lg border border-[#EAEAEA] bg-white">
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  aria-label="تقليل الكمية"
                  className="inline-flex h-12 w-11 items-center justify-center text-[#1E1B1C] hover:bg-[#FFFFFF]"
                >
                  <Minus className="h-4 w-4" />
                </button>
                <span className="w-10 text-center text-sm font-semibold tabular-nums">
                  {quantity}
                </span>
                <button
                  type="button"
                  disabled={!activeAvailable || (activeStock !== null && quantity >= activeStock)}
                  onClick={() =>
                    setQuantity((q) =>
                      activeStock !== null ? Math.min(activeStock, q + 1) : q + 1
                    )
                  }
                  aria-label="زيادة الكمية"
                  className="inline-flex h-12 w-11 items-center justify-center text-[#1E1B1C] hover:bg-[#FFFFFF] disabled:opacity-40"
                >
                  <Plus className="h-4 w-4" />
                </button>
              </div>

              {/* Order Now — full width on small phones, inline on sm+ */}
              <button
                type="button"
                disabled={!activeAvailable}
                onClick={() => orderNow(product, activeVariantName, quantity)}
                className={`order-3 inline-flex h-12 w-full items-center justify-center gap-2 rounded-lg px-5 text-[15px] font-semibold transition-colors sm:order-none sm:w-auto sm:flex-1 whitespace-nowrap ${
                  activeAvailable
                    ? 'bg-[#29182B] text-white hover:bg-[#3C253F]'
                    : 'cursor-not-allowed bg-[#F5F4F5] text-[#595456]'
                }`}
              >
                <span>{activeAvailable ? 'اطلب الآن' : 'غير متوفر حالياً'}</span>
              </button>

              {/* Wishlist */}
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
                className={`order-2 inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-lg border sm:order-none ${
                  saved
                    ? 'border-[#29182B] bg-[#FFFFFF] text-[#29182B]'
                    : 'border-[#EAEAEA] bg-white text-[#1E1B1C] hover:border-[#29182B] hover:text-[#29182B]'
                }`}
              >
                <Heart
                  className={`h-5 w-5 transition-colors duration-150 ${
                    saved ? 'fill-[#29182B]' : ''
                  } ${heartPulse ? 'animate-heart-pulse' : ''}`}
                  strokeWidth={1.7}
                />
              </button>
            </div>

            {/* Add to Cart secondary button */}
            <button
              type="button"
              disabled={!activeAvailable}
              onClick={() => addToCart(product, activeVariantName, quantity, true)}
              className={`inline-flex h-12 w-full items-center justify-center gap-2 rounded-lg border px-4 text-sm font-medium transition-colors whitespace-nowrap ${
                activeAvailable
                  ? 'border-[#D4D1D2] bg-white text-[#29182B] hover:border-[#29182B]'
                  : 'cursor-not-allowed border-[#EAEAEA] bg-[#F5F4F5] text-[#595456]'
              }`}
            >
              <ShoppingBag className="h-4 w-4 shrink-0" strokeWidth={1.8} />
              <span className="truncate">
                {activeAvailable
                  ? isRich
                    ? `أضف للسلة — ${activeVariantName}`
                    : 'أضف إلى سلة التسوق'
                  : 'غير متوفر حالياً'}
              </span>
            </button>
          </div>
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
