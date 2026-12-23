import { useMemo, useState } from 'react';
import { RotateCcw, Search, SlidersHorizontal } from 'lucide-react';
import { ProductCard } from '../components/ProductCard';
import { ProductGridSkeleton } from '../components/ProductSkeleton';
import { RevealOnScroll } from '../components/RevealOnScroll';
import { useStore } from '../context/StoreContext';
import { matchesArabicQuery } from '../utils/arabicSearch';

type SortOption = 'newest' | 'price-asc' | 'price-desc' | 'bestsellers';

export function ProductsPage() {
  const {
    route,
    isHydrating,
    products,
    categories,
    availableBrands,
    searchQuery,
    setSearchQuery,
    siteContent,
  } = useStore();

  const initialCategorySlug = route.name === 'products' ? route.categorySlug || 'all' : 'all';
  const initialBrand = route.name === 'products' ? route.brand || 'all' : 'all';
  const initialFilter = route.name === 'products' ? route.filter || 'all' : 'all';

  const [selectedCategory, setSelectedCategory] = useState<string>(initialCategorySlug);
  const [selectedBrand, setSelectedBrand] = useState<string>(initialBrand);
  const [specialFilter, setSpecialFilter] = useState<'all' | 'bestsellers' | 'new' | 'offers'>(
    initialFilter
  );
  const [sortBy, setSortBy] = useState<SortOption>('newest');

  const filteredProducts = useMemo(() => {
    const list = products.filter((product) => {
      const cat = categories.find((c) => c.id === product.categoryId);
      const variantNames = product.variantOptions?.map((v) => v.name) ?? product.variants ?? [];
      const notes = product.notes ?? [];
      if (
        !matchesArabicQuery(
          [
            product.name,
            product.shortDescription,
            product.brand,
            cat?.name || '',
            ...variantNames,
            ...notes,
          ],
          searchQuery
        )
      ) {
        return false;
      }
      if (selectedCategory !== 'all') {
        if (!cat || product.categoryId !== cat.id || cat.slug !== selectedCategory) return false;
      }
      if (selectedBrand !== 'all' && product.brand !== selectedBrand) {
        return false;
      }
      if (specialFilter === 'bestsellers' && !product.isBestSeller) return false;
      if (specialFilter === 'new' && !product.isNew) return false;
      if (specialFilter === 'offers' && !(product.originalPrice && product.originalPrice > product.price)) {
        return false;
      }
      return true;
    });

    const sorted = [...list];
    if (sortBy === 'price-asc') sorted.sort((a, b) => a.price - b.price);
    else if (sortBy === 'price-desc') sorted.sort((a, b) => b.price - a.price);
    else if (sortBy === 'bestsellers') sorted.sort((a, b) => Number(b.isBestSeller) - Number(a.isBestSeller));
    else sorted.sort((a, b) => b.createdAt.localeCompare(a.createdAt));

    return sorted;
  }, [categories, products, searchQuery, selectedBrand, selectedCategory, sortBy, specialFilter]);

  const resetFilters = () => {
    setSelectedCategory('all');
    setSelectedBrand('all');
    setSpecialFilter('all');
    setSearchQuery('');
    setSortBy('newest');
  };

  const hasActiveFilters =
    selectedCategory !== 'all' ||
    selectedBrand !== 'all' ||
    specialFilter !== 'all' ||
    searchQuery.trim() !== '';

  return (
    <div className="mx-auto max-w-7xl px-3 py-8 sm:px-6 sm:py-12 lg:px-8 lg:py-16">
      {/* Header */}
      <div className="border-b border-[#EAEAEA] pb-6 sm:pb-8">
        <p className="text-xs font-semibold text-[#C5A059]">تشكيلة {siteContent.brandName}</p>
        <h1 className="mt-2 text-3xl font-semibold text-[#29182B]">
          {specialFilter === 'offers'
            ? 'العروض والتخفيضات'
            : specialFilter === 'bestsellers'
              ? 'الأكثر مبيعاً'
              : specialFilter === 'new'
                ? 'أحدث المنتجات'
                : 'جميع المنتجات'}
        </h1>
        <p className="mt-2 text-sm text-[#595456]">
          عرض <span className="font-semibold text-[#29182B] tabular-nums">{filteredProducts.length}</span> منتج
        </p>
      </div>

      {/* Filters Toolbar */}
      <div className="mt-6 space-y-5 sm:mt-8">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          {/* Category Filter Buttons — smooth horizontal scroll on mobile */}
          <div className="flex flex-nowrap items-center gap-2 overflow-x-auto pb-2 smooth-scroll lg:flex-wrap lg:overflow-visible lg:pb-0">
            <button
              type="button"
              onClick={() => setSelectedCategory('all')}
              className={`inline-flex h-11 shrink-0 items-center justify-center rounded-lg px-4 text-sm font-medium transition-colors whitespace-nowrap ${
                selectedCategory === 'all'
                  ? 'bg-[#29182B] text-white'
                  : 'bg-[#FFFFFF] text-[#1E1B1C] hover:bg-[#EAEAEA]'
              }`}
            >
              الكل
            </button>
            {categories.map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => setSelectedCategory(cat.slug)}
                className={`inline-flex h-11 shrink-0 items-center justify-center rounded-lg px-4 text-sm font-medium transition-colors whitespace-nowrap ${
                  selectedCategory === cat.slug
                    ? 'bg-[#29182B] text-white'
                    : 'bg-[#FFFFFF] text-[#1E1B1C] hover:bg-[#EAEAEA]'
                }`}
              >
                {cat.name}
              </button>
            ))}
          </div>

          {/* Search Input */}
          <div className="relative w-full lg:w-72 shrink-0">
            <Search className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#595456]" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="ابحث باسم المنتج..."
              aria-label="ابحث باسم المنتج"
              className="h-11 w-full rounded-lg border border-[#EAEAEA] bg-white pr-10 pl-3 text-[15px] text-[#1E1B1C] placeholder:text-[#595456] focus:border-[#C5A059] focus:outline-none"
            />
          </div>
        </div>

        {/* Secondary Filter Bar */}
        <div className="grid grid-cols-1 gap-3 border-y border-[#EAEAEA] py-4 text-sm sm:flex sm:flex-wrap sm:items-center sm:gap-4">
          <div className="flex items-center gap-2 text-[#595456]">
            <SlidersHorizontal className="h-4 w-4 shrink-0 text-[#C5A059]" strokeWidth={1.7} />
            <span className="font-medium text-[#29182B]">تصفية:</span>
          </div>

          <label className="flex flex-col gap-1 sm:flex-row sm:items-center sm:gap-2">
            <span className="text-xs text-[#595456]">العلامة:</span>
            <select
              value={selectedBrand}
              onChange={(e) => setSelectedBrand(e.target.value)}
              className="h-11 w-full rounded-lg border border-[#EAEAEA] bg-white px-3 text-sm font-medium text-[#1E1B1C] focus:border-[#C5A059] focus:outline-none sm:h-10 sm:w-auto sm:text-xs"
            >
              <option value="all">جميع العلامات</option>
              {availableBrands.map((b) => (
                <option key={b} value={b}>
                  {b}
                </option>
              ))}
            </select>
          </label>

          <label className="flex flex-col gap-1 sm:flex-row sm:items-center sm:gap-2">
            <span className="text-xs text-[#595456]">المجموعة:</span>
            <select
              value={specialFilter}
              onChange={(e) =>
                setSpecialFilter(e.target.value as 'all' | 'bestsellers' | 'new' | 'offers')
              }
              className="h-11 w-full rounded-lg border border-[#EAEAEA] bg-white px-3 text-sm font-medium text-[#1E1B1C] focus:border-[#C5A059] focus:outline-none sm:h-10 sm:w-auto sm:text-xs"
            >
              <option value="all">كل المنتجات</option>
              <option value="bestsellers">الأكثر مبيعاً</option>
              <option value="new">الأحدث</option>
              <option value="offers">العروض</option>
            </select>
          </label>

          <div className="flex flex-col gap-3 sm:mr-auto sm:flex-row sm:items-center">
            <label className="flex flex-col gap-1 sm:flex-row sm:items-center sm:gap-2">
              <span className="text-xs text-[#595456]">ترتيب:</span>
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as SortOption)}
                className="h-11 w-full rounded-lg border border-[#EAEAEA] bg-white px-3 text-sm font-medium text-[#1E1B1C] focus:border-[#C5A059] focus:outline-none sm:h-10 sm:w-auto sm:text-xs"
              >
                <option value="newest">الأحدث</option>
                <option value="bestsellers">الأكثر مبيعاً</option>
                <option value="price-asc">السعر: من الأقل للأعلى</option>
                <option value="price-desc">السعر: من الأعلى للأقل</option>
              </select>
            </label>

            {hasActiveFilters && (
              <button
                type="button"
                onClick={resetFilters}
                className="inline-flex h-11 w-full items-center justify-center gap-1.5 rounded-lg border border-[#EAEAEA] px-3 text-sm font-medium text-[#595456] transition-colors hover:border-[#29182B] hover:text-[#29182B] sm:h-10 sm:w-auto sm:text-xs whitespace-nowrap"
              >
                <RotateCcw className="h-3.5 w-3.5 shrink-0" />
                <span>إعادة ضبط</span>
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Results Grid */}
      {isHydrating ? (
        <div className="mt-8">
          <ProductGridSkeleton count={8} />
        </div>
      ) : filteredProducts.length === 0 ? (
        <div className="mt-12 flex flex-col items-center justify-center rounded-xl border border-[#E5E5E5] bg-[#FFFFFF] px-6 py-16 text-center">
          <Search className="h-8 w-8 text-[#29182B]" strokeWidth={1.6} />
          <h2 className="mt-4 text-lg font-semibold text-[#29182B]">لا توجد منتجات مطابقة</h2>
          <p className="mt-2 max-w-md text-base text-[#595456]">
            لم نجد منتجات تطابق خيارات البحث الحالية.
          </p>
          <button
            type="button"
            onClick={resetFilters}
            className="mt-6 h-12 rounded-xl bg-[#29182B] px-7 text-base font-semibold text-white hover:bg-[#3C253F]"
          >
            عرض كل المنتجات
          </button>
        </div>
      ) : (
        <div className="mt-8 grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-3 xl:grid-cols-4">
          {filteredProducts.map((product, idx) => (
            <RevealOnScroll key={product.id} delay={(idx % 4) * 35}>
              <ProductCard product={product} />
            </RevealOnScroll>
          ))}
        </div>
      )}
    </div>
  );
}
