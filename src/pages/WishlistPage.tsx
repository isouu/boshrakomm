import { ArrowRight, Heart } from 'lucide-react';
import { ProductCard } from '../components/ProductCard';
import { ProductGridSkeleton } from '../components/ProductSkeleton';
import { RevealOnScroll } from '../components/RevealOnScroll';
import { useStore } from '../context/StoreContext';

export function WishlistPage() {
  const { isHydrating, products, wishlist, navigate } = useStore();
  const savedProducts = products.filter((p) => wishlist.includes(p.id));

  return (
    <div className="mx-auto max-w-7xl px-3 py-8 sm:px-6 sm:py-12 lg:px-8">
      <button
        type="button"
        onClick={() => navigate({ name: 'home' })}
        className="mb-4 inline-flex min-h-[44px] items-center gap-2 text-sm font-medium text-[#29182B] hover:text-[#29182B]"
      >
        <ArrowRight className="h-4 w-4" />
        <span>العودة إلى الرئيسية</span>
      </button>

      <div className="border-b border-[#E5E5E5] pb-6">
        <h1 className="text-2xl font-semibold text-[#29182B] sm:text-3xl">المفضلة</h1>
        <p className="mt-2 text-base text-[#595456]">
          {savedProducts.length > 0
            ? `لديك ${savedProducts.length} منتج محفوظ في المفضلة.`
            : 'تُحفظ المنتجات المفضلة تلقائياً في متصفحك.'}
        </p>
      </div>

      <div className="mt-8">
        {isHydrating ? (
          <ProductGridSkeleton count={4} />
        ) : savedProducts.length === 0 ? (
          <div className="flex flex-col items-center justify-center rounded-xl border border-[#E5E5E5] bg-[#FFFFFF] px-6 py-16 text-center">
            <div className="flex h-16 w-16 items-center justify-center rounded-full bg-white text-[#29182B] border border-[#E5E5E5]">
              <Heart className="h-7 w-7" strokeWidth={1.6} />
            </div>
            <h2 className="mt-5 text-xl font-semibold text-[#29182B]">قائمة المفضلة فارغة</h2>
            <p className="mt-2 max-w-md text-base text-[#595456]">
              اضغط على أيقونة القلب بجانب أي منتج لحفظه هنا والرجوع إليه لاحقاً.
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
          <div className="grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-3 xl:grid-cols-4">
            {savedProducts.map((product, idx) => (
              <RevealOnScroll key={product.id} delay={(idx % 4) * 35}>
                <ProductCard product={product} />
              </RevealOnScroll>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
