import { ArrowLeft } from 'lucide-react';
import { CategoryGridSkeleton } from '../components/ProductSkeleton';
import { RevealOnScroll } from '../components/RevealOnScroll';
import { SafeImage } from '../components/SafeImage';
import { useStore } from '../context/StoreContext';

export function CategoriesPage() {
  const { isHydrating, categories, products, navigate } = useStore();

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
      <div className="border-b border-[#EAEAEA] pb-8">
        <p className="text-xs font-semibold text-[#C5A059]">تصفح حسب القسم</p>
        <h1 className="mt-2 text-3xl font-semibold text-[#29182B]">تصنيفات المنتجات</h1>
        <p className="mt-2 max-w-xl text-sm leading-relaxed text-[#595456]">
          اختر القسم الذي يناسب اهتمامك للوصول السريع إلى العطور ومستحضرات التجميل والعناية.
        </p>
      </div>

      <div className="mt-10">
        {isHydrating ? (
          <CategoryGridSkeleton count={4} variant="wide" />
        ) : (
          <div className="grid grid-cols-1 gap-8 md:grid-cols-2">
            {categories.map((cat, idx) => {
          const count = products.filter((p) => p.categoryId === cat.id).length;
          return (
            <RevealOnScroll key={cat.id} delay={(idx % 2) * 50}>
              <button
                type="button"
                onClick={() => navigate({ name: 'products', categorySlug: cat.slug, filter: 'all' })}
                className="group card-hover grid h-full w-full min-w-0 overflow-hidden rounded-2xl border border-[#EAEAEA] bg-white text-right sm:grid-cols-12"
              >
                <div className="aspect-[4/3] overflow-hidden bg-[#FFFFFF] sm:col-span-5 sm:aspect-auto sm:h-full">
                  <SafeImage
                    src={cat.image}
                    alt={cat.name}
                    className="h-full w-full object-cover transition-transform duration-300 ease-out motion-safe:group-hover:scale-[1.04]"
                  />
                </div>
                <div className="flex min-w-0 flex-col justify-center p-5 sm:col-span-7 sm:p-8">
                  <span className="font-display text-xs tracking-wide text-[#C5A059]" dir="ltr">
                    {cat.englishName}
                  </span>
                  <h2 className="mt-2 text-xl font-semibold text-[#1E1B1C]">{cat.name}</h2>
                  <p className="mt-2 text-sm leading-relaxed text-[#595456]">{cat.description}</p>
                  <div className="mt-5 flex items-center justify-between border-t border-[#EAEAEA] pt-4 text-xs">
                    <span className="text-[#595456] tabular-nums">{count} منتج</span>
                    <span className="inline-flex items-center gap-1 font-semibold text-[#29182B]">
                      <span>استعراض القسم</span>
                      <ArrowLeft className="h-3.5 w-3.5 transition-transform duration-150 group-hover:-translate-x-1" />
                    </span>
                  </div>
                </div>
              </button>
            </RevealOnScroll>
          );
        })}
          </div>
        )}
      </div>
    </div>
  );
}
