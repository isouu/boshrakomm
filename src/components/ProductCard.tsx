import { useState } from 'react';
import { Heart, ShoppingBag } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import type { Product } from '../types/store';
import { formatPrice } from '../utils/format';
import {
  getFirstAvailableVariantName,
  getPriceRange,
  getVariantOptions,
  hasRichVariants,
  isProductOrderable,
} from '../utils/variants';
import { SafeImage } from './SafeImage';

interface ProductCardProps {
  product: Product;
}

export function ProductCard({ product }: ProductCardProps) {
  const { navigate, addToCart, orderNow, toggleWishlist, isInWishlist, siteContent } = useStore();
  const saved = isInWishlist(product.id);
  const [heartPulse, setHeartPulse] = useState(false);
  const isRich = hasRichVariants(product);
  const variantOptions = getVariantOptions(product);
  const orderable = isProductOrderable(product);
  const priceRange = getPriceRange(product);
  const hasPriceSpread = isRich && priceRange.max > priceRange.min;
  const defaultVariant = getFirstAvailableVariantName(product);
  const hasDiscount = Boolean(
    !isRich && product.originalPrice && product.originalPrice > product.price
  );

  const handleToggleWishlist = () => {
    const willSave = !saved;
    toggleWishlist(product.id);
    if (willSave) {
      setHeartPulse(false);
      window.requestAnimationFrame(() => {
        setHeartPulse(true);
        window.setTimeout(() => setHeartPulse(false), 320);
      });
    }
  };

  return (
    <article className="group card-hover flex h-full min-w-0 flex-col rounded-xl border border-[#E5E5E5] bg-white p-2 sm:p-3">
      {/* Image + Wishlist Heart */}
      <div className="relative aspect-[4/3] w-full overflow-hidden rounded-lg bg-[#FFFFFF]">
        <button
          type="button"
          onClick={() => navigate({ name: 'product', slug: product.slug })}
          className="block h-full w-full"
          aria-label={`عرض تفاصيل ${product.name}`}
        >
          <SafeImage
            src={product.image}
            alt={product.name}
            className="h-full w-full object-cover transition-transform duration-300 ease-out motion-safe:group-hover:scale-[1.04]"
          />
        </button>

        {!orderable && (
          <span className="pointer-events-none absolute top-2 right-2 rounded bg-white px-2 py-0.5 text-xs font-semibold text-[#595456]">
            غير متوفر
          </span>
        )}

        <button
          type="button"
          onClick={handleToggleWishlist}
          aria-label={saved ? `إزالة ${product.name} من المفضلة` : `إضافة ${product.name} إلى المفضلة`}
          aria-pressed={saved}
          className={`absolute top-1 left-1 inline-flex h-11 w-11 items-center justify-center rounded-full border border-[#E5E5E5] bg-white hover:border-[#C5A059] ${
            saved ? 'text-[#29182B]' : 'text-[#29182B]'
          }`}
        >
          <Heart
            className={`h-[18px] w-[18px] sm:h-5 sm:w-5 transition-colors duration-150 ${
              saved ? 'fill-[#29182B]' : ''
            } ${heartPulse ? 'animate-heart-pulse' : ''}`}
            strokeWidth={1.8}
          />
        </button>
      </div>

      {/* Name + Price */}
      <div className="flex min-w-0 flex-1 flex-col pt-2.5 sm:pt-3">
        <button
          type="button"
          dir="rtl"
          onClick={() => navigate({ name: 'product', slug: product.slug })}
          className="font-arabic pb-0.5 text-right text-[14px] font-semibold leading-[1.6] text-[#1E1B1C] transition-colors duration-200 hover:text-[#29182B] sm:text-base line-clamp-2"
        >
          {product.name}
        </button>

        <div className="mt-1.5 flex flex-wrap items-baseline gap-x-2 gap-y-0.5 sm:mt-2">
          <span className="text-[14px] font-bold text-[#29182B] tabular-nums sm:text-base">
            {hasPriceSpread
              ? `${formatPrice(priceRange.min, siteContent.currency)} – ${formatPrice(priceRange.max, siteContent.currency)}`
              : formatPrice(product.price, siteContent.currency)}
          </span>
          {hasDiscount && product.originalPrice && (
            <span className="text-[11px] text-[#595456] line-through tabular-nums sm:text-sm">
              {formatPrice(product.originalPrice, siteContent.currency)}
            </span>
          )}
        </div>
        {isRich && (
          <p className="mt-1 text-[11px] text-[#595456] tabular-nums">
            {variantOptions.length} خيارات متاحة
          </p>
        )}

        {/* Action Buttons — Primary & Secondary, generous Arabic line-height & padding */}
        <div className="mt-auto flex flex-col gap-2 pt-3">
          <button
            type="button"
            dir="rtl"
            disabled={!orderable}
            onClick={() =>
              isRich
                ? navigate({ name: 'product', slug: product.slug })
                : orderNow(product, defaultVariant, 1)
            }
            className={`font-arabic inline-flex min-h-[46px] w-full min-w-0 items-center justify-center rounded-lg px-3 py-2.5 text-center text-[14px] font-semibold leading-[1.6] transition-colors duration-200 sm:px-4 sm:text-[15px] ${
              orderable
                ? 'bg-[#29182B] text-white hover:bg-[#3C253F]'
                : 'cursor-not-allowed bg-[#F5F4F5] text-[#595456]'
            }`}
          >
            <span className="block py-0.5 leading-[1.6]">
              {orderable ? (isRich ? 'اختر الرائحة' : 'اطلب الآن') : 'غير متوفر'}
            </span>
          </button>

          <button
            type="button"
            dir="rtl"
            disabled={!orderable}
            onClick={() => addToCart(product, defaultVariant, 1, false)}
            className={`font-arabic inline-flex min-h-[46px] w-full min-w-0 items-center justify-center gap-1.5 rounded-lg border px-2.5 py-2.5 text-center text-[13.5px] font-medium leading-[1.6] transition-colors duration-200 sm:px-3.5 sm:text-sm ${
              orderable
                ? 'border-[#D4D1D2] bg-white text-[#29182B] hover:border-[#29182B] hover:bg-[#FAF8F9]'
                : 'cursor-not-allowed border-[#E5E5E5] bg-[#F5F4F5] text-[#595456]'
            }`}
          >
            <ShoppingBag className="h-4 w-4 shrink-0" strokeWidth={1.8} />
            <span className="block py-0.5 leading-[1.6]">أضف للسلة</span>
          </button>
        </div>
      </div>
    </article>
  );
}
