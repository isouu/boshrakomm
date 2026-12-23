export function ProductGridSkeleton({ count = 4 }: { count?: number }) {
  return (
    <div
      role="status"
      aria-busy="true"
      aria-label="جاري تحميل المنتجات"
      className="grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-3 xl:grid-cols-4"
    >
      <span className="sr-only">جاري تحميل المنتجات...</span>
      {Array.from({ length: count }).map((_, idx) => (
        <div
          key={idx}
          className="rounded-xl border border-[#E5E5E5] bg-white p-2 sm:p-3"
        >
          <div className="skeleton-shimmer aspect-[4/3] w-full rounded-lg" />
          <div className="skeleton-shimmer mt-3 h-4 w-4/5 rounded" />
          <div className="skeleton-shimmer mt-2 h-4 w-2/5 rounded" />
          <div className="skeleton-shimmer mt-4 h-11 w-full rounded-lg" />
          <div className="skeleton-shimmer mt-2 h-11 w-full rounded-lg opacity-75" />
        </div>
      ))}
    </div>
  );
}

export function CategoryGridSkeleton({
  count = 4,
  variant = 'compact',
}: {
  count?: number;
  variant?: 'compact' | 'wide';
}) {
  if (variant === 'wide') {
    return (
      <div
        role="status"
        aria-busy="true"
        aria-label="جاري تحميل التصنيفات"
        className="grid grid-cols-1 gap-8 md:grid-cols-2"
      >
        <span className="sr-only">جاري تحميل التصنيفات...</span>
        {Array.from({ length: count }).map((_, idx) => (
          <div
            key={idx}
            className="grid overflow-hidden rounded-2xl border border-[#EAEAEA] bg-white sm:grid-cols-12"
          >
            <div className="skeleton-shimmer aspect-[4/3] sm:col-span-5 sm:aspect-auto sm:min-h-[200px]" />
            <div className="space-y-3 p-5 sm:col-span-7 sm:p-8">
              <div className="skeleton-shimmer h-3 w-24 rounded" />
              <div className="skeleton-shimmer h-6 w-2/3 rounded" />
              <div className="skeleton-shimmer h-4 w-full rounded" />
              <div className="skeleton-shimmer h-4 w-4/5 rounded" />
              <div className="skeleton-shimmer mt-4 h-4 w-1/2 rounded" />
            </div>
          </div>
        ))}
      </div>
    );
  }

  return (
    <div
      role="status"
      aria-busy="true"
      aria-label="جاري تحميل التصنيفات"
      className="grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4"
    >
      <span className="sr-only">جاري تحميل التصنيفات...</span>
      {Array.from({ length: count }).map((_, idx) => (
        <div
          key={idx}
          className="overflow-hidden rounded-xl border border-[#E5E5E5] bg-white"
        >
          <div className="skeleton-shimmer aspect-[16/10] w-full" />
          <div className="flex justify-center px-3 py-3 sm:py-4">
            <div className="skeleton-shimmer h-4 w-2/3 rounded sm:h-5" />
          </div>
        </div>
      ))}
    </div>
  );
}

export function ProductDetailSkeleton() {
  return (
    <div
      role="status"
      aria-busy="true"
      aria-label="جاري تحميل تفاصيل المنتج"
      className="grid gap-8 lg:grid-cols-12 lg:gap-14"
    >
      <span className="sr-only">جاري تحميل تفاصيل المنتج...</span>
      <div className="lg:col-span-6">
        <div className="skeleton-shimmer aspect-[4/3] w-full rounded-2xl" />
      </div>
      <div className="space-y-4 lg:col-span-6">
        <div className="skeleton-shimmer h-4 w-1/3 rounded" />
        <div className="skeleton-shimmer h-9 w-4/5 rounded-lg" />
        <div className="skeleton-shimmer h-7 w-1/4 rounded" />
        <div className="space-y-2 pt-2">
          <div className="skeleton-shimmer h-4 w-full rounded" />
          <div className="skeleton-shimmer h-4 w-11/12 rounded" />
          <div className="skeleton-shimmer h-4 w-3/4 rounded" />
        </div>
        <div className="flex gap-2.5 pt-4">
          <div className="skeleton-shimmer h-11 w-24 rounded-lg" />
          <div className="skeleton-shimmer h-11 w-24 rounded-lg" />
        </div>
        <div className="flex gap-3 pt-4">
          <div className="skeleton-shimmer h-12 w-32 rounded-lg" />
          <div className="skeleton-shimmer h-12 flex-1 rounded-lg" />
          <div className="skeleton-shimmer h-12 w-12 rounded-lg" />
        </div>
        <div className="skeleton-shimmer h-12 w-full rounded-lg" />
      </div>
    </div>
  );
}
