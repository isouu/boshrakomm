import { ArrowRight } from 'lucide-react';
import { useStore } from '../context/StoreContext';

export function NotFoundPage() {
  const { navigate } = useStore();

  return (
    <div className="mx-auto flex min-h-[65vh] max-w-2xl flex-col items-center justify-center px-4 py-20 text-center sm:px-6">
      <p className="font-display text-6xl font-semibold text-[#C5A059] tabular-nums">404</p>
      <h1 className="mt-4 text-2xl font-semibold text-[#29182B] sm:text-3xl">
        الصفحة غير موجودة
      </h1>
      <p className="mt-3 text-sm leading-relaxed text-[#595456]">
        عذراً، الرابط الذي تحاول الوصول إليه غير متوفر أو تم نقله. يمكنك العودة إلى الصفحة الرئيسية
        أو تصفح منتجاتنا.
      </p>
      <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
        <button
          type="button"
          onClick={() => navigate({ name: 'home' })}
          className="inline-flex h-11 items-center gap-2 rounded-lg bg-[#29182B] px-6 text-sm font-semibold text-white hover:bg-[#3C253F]"
        >
          <ArrowRight className="h-4 w-4" />
          <span>العودة إلى الرئيسية</span>
        </button>
        <button
          type="button"
          onClick={() => navigate({ name: 'products', filter: 'all' })}
          className="inline-flex h-11 items-center rounded-lg border border-[#EAEAEA] bg-white px-6 text-sm font-medium text-[#29182B] hover:border-[#C5A059]"
        >
          تصفح المنتجات
        </button>
      </div>
    </div>
  );
}
