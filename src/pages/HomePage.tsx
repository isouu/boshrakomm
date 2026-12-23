import { useMemo, useState } from 'react';
import { Search } from 'lucide-react';
import { ProductCard } from '../components/ProductCard';
import { CategoryGridSkeleton, ProductGridSkeleton } from '../components/ProductSkeleton';
import { RevealOnScroll } from '../components/RevealOnScroll';
import { SafeImage } from '../components/SafeImage';
import { useStore } from '../context/StoreContext';
import { matchesArabicQuery } from '../utils/arabicSearch';

export function HomePage() {
  const { isHydrating, products, categories, searchQuery, setSearchQuery, getCategoryById } =
    useStore();
  const [selectedCategoryId, setSelectedCategoryId] = useState<string>('all');

  const visibleProducts = useMemo(() => {
    return products.filter((p) => {
      if (selectedCategoryId !== 'all' && p.categoryId !== selectedCategoryId) {
        return false;
      }
      const cat = getCategoryById(p.categoryId);
      return matchesArabicQuery(
        [p.name, p.shortDescription, p.brand, cat?.name || ''],
        searchQuery
      );
    });
  }, [getCategoryById, products, searchQuery, selectedCategoryId]);

  const showAll = () => {
    setSelectedCategoryId('all');
    setSearchQuery('');
  };

  return (
    <div className="bg-white">
      {/* 1. Categories First — Large Clear Image Buttons */}
      <section className="mx-auto max-w-7xl px-3 pt-6 pb-4 sm:px-6 sm:pt-8 lg:px-8">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h1 className="text-xl font-semibold text-[#1E1B1C] sm:text-2xl">التصنيفات</h1>
          {(selectedCategoryId !== 'all' || searchQuery.trim() !== '') && (
            <button
              type="button"
              onClick={showAll}
              className="min-h-[44px] text-sm font-semibold text-[#29182B] underline underline-offset-4 hover:text-[#29182B]"
            >
              عرض كل المنتجات
            </button>
          )}
        </div>

        <div className="mt-4">
          {isHydrating ? (
            <CategoryGridSkeleton count={4} />
          ) : (
            <div className="grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4">
              {categories.map((cat, idx) => {
            const active = selectedCategoryId === cat.id;
            return (
              <RevealOnScroll key={cat.id} delay={(idx % 4) * 40}>
                <button
                  type="button"
                  aria-pressed={active}
                  onClick={() =>
                    setSelectedCategoryId((prev) => (prev === cat.id ? 'all' : cat.id))
                  }
                  className={`group card-hover h-full w-full min-w-0 overflow-hidden rounded-xl border text-right ${
                    active
                      ? 'border-[#29182B] bg-[#29182B] text-white'
                      : 'border-[#E5E5E5] bg-white text-[#1E1B1C]'
                  }`}
                >
                  <div className="aspect-[16/10] w-full overflow-hidden bg-white">
                    <SafeImage
                      src={cat.image}
                      alt={cat.name}
                      className="h-full w-full object-cover transition-transform duration-300 ease-out motion-safe:group-hover:scale-[1.04]"
                      eager
                    />
                  </div>
                  <div className="px-2.5 py-2.5 text-center sm:px-4 sm:py-4">
                    <span className="block text-[14px] font-semibold leading-snug sm:text-lg">
                      {cat.name}
                    </span>
                  </div>
                </button>
              </RevealOnScroll>
            );
          })}
            </div>
          )}
        </div>
      </section>

      {/* 2. Products Directly Below — 2 per row on mobile */}
      <section className="mx-auto max-w-7xl px-3 py-6 sm:px-6 sm:py-8 lg:px-8">
        <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-[#E5E5E5] pb-3">
          <h2 className="text-xl font-semibold text-[#1E1B1C] sm:text-2xl">
            {selectedCategoryId === 'all'
              ? 'المنتجات'
              : categories.find((c) => c.id === selectedCategoryId)?.name || 'المنتجات'}
          </h2>
          <span className="text-sm text-[#595456] tabular-nums">
            {visibleProducts.length} منتج
          </span>
        </div>

        <div className="mt-5">
          {isHydrating ? (
            <ProductGridSkeleton count={8} />
          ) : visibleProducts.length === 0 ? (
            <div className="flex flex-col items-center justify-center rounded-xl border border-[#E5E5E5] bg-[#FFFFFF] px-6 py-14 text-center">
              <Search className="h-8 w-8 text-[#29182B]" strokeWidth={1.6} />
              <h3 className="mt-4 text-lg font-semibold text-[#29182B]">
                لا توجد منتجات مطابقة
              </h3>
              <p className="mt-2 max-w-md text-base text-[#595456]">
                جرّب البحث بكلمة أخرى أو اعرض جميع المنتجات المتوفرة.
              </p>
              <button
                type="button"
                onClick={showAll}
                className="mt-6 inline-flex h-12 items-center justify-center rounded-xl bg-[#29182B] px-7 text-base font-semibold text-white hover:bg-[#3C253F]"
              >
                عرض كل المنتجات
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-3 xl:grid-cols-4">
              {visibleProducts.map((product, idx) => (
                <RevealOnScroll key={product.id} delay={(idx % 4) * 35}>
                  <ProductCard product={product} />
                </RevealOnScroll>
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
