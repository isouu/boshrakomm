import { useStore } from '../../context/StoreContext';
import { ORDER_STATUS_META, formatDateArabic, formatPrice } from '../../utils/format';

interface AdminOverviewProps {
  onGoToTab: (tab: 'products' | 'orders' | 'categories' | 'content') => void;
}

export function AdminOverview({ onGoToTab }: AdminOverviewProps) {
  const { products, orders, categories, siteContent } = useStore();

  const totalProducts = products.length;
  const inStockCount = products.filter((p) => p.inStock).length;
  const outOfStockCount = totalProducts - inStockCount;
  const totalOrders = orders.length;
  const newOrdersCount = orders.filter((o) => o.status === 'new').length;
  const totalOrderValue = orders.reduce((sum, o) => sum + o.total, 0);

  const recentOrders = orders.slice(0, 5);

  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-2xl font-semibold text-[#29182B]">ملخص نشاط المتجر</h2>
        <p className="mt-1 text-sm text-[#595456]">
          نظرة سريعة على حالة المنتجات والطلبات في هذه النسخة التجريبية.
        </p>
      </div>

      {/* KPI Row — Single clean elevation */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <div className="rounded-xl border border-[#EAEAEA] bg-white p-5">
          <p className="text-xs text-[#595456]">إجمالي المنتجات</p>
          <p className="mt-2 text-3xl font-semibold text-[#29182B] tabular-nums">{totalProducts}</p>
          <p className="mt-2 text-xs text-[#595456] tabular-nums">ضمن {categories.length} تصنيفات</p>
        </div>
        <div className="rounded-xl border border-[#EAEAEA] bg-white p-5">
          <p className="text-xs text-[#595456]">إجمالي الطلبات</p>
          <p className="mt-2 text-3xl font-semibold text-[#29182B] tabular-nums">{totalOrders}</p>
          <p className="mt-2 text-xs text-[#595456] tabular-nums">
            بقيمة {formatPrice(totalOrderValue, siteContent.currency)}
          </p>
        </div>
        <div className="rounded-xl border border-[#EAEAEA] bg-white p-5">
          <p className="text-xs text-[#595456]">طلبات جديدة</p>
          <p className="mt-2 text-3xl font-semibold text-[#C5A059] tabular-nums">{newOrdersCount}</p>
          <p className="mt-2 text-xs text-[#595456]">تحتاج متابعة وتأكيد</p>
        </div>
        <div className="rounded-xl border border-[#EAEAEA] bg-white p-5">
          <p className="text-xs text-[#595456]">حالة المخزون</p>
          <p className="mt-2 text-3xl font-semibold text-[#29182B] tabular-nums">
            {inStockCount}
            <span className="mr-1.5 text-sm font-normal text-[#595456]">متوفر</span>
          </p>
          <p className="mt-2 text-xs text-[#9E4554] tabular-nums">
            {outOfStockCount} غير متوفر حالياً
          </p>
        </div>
      </div>

      {/* Recent Orders Table */}
      <div className="rounded-xl border border-[#EAEAEA] bg-white">
        <div className="flex items-center justify-between border-b border-[#EAEAEA] px-6 py-4">
          <h3 className="text-base font-semibold text-[#29182B]">أحدث الطلبات</h3>
          <button
            type="button"
            onClick={() => onGoToTab('orders')}
            className="text-xs font-semibold text-[#29182B] hover:text-[#29182B]"
          >
            عرض جميع الطلبات
          </button>
        </div>
        <div className="overflow-x-auto smooth-scroll">
          <table className="w-full min-w-[600px] text-right text-sm">
            <thead>
              <tr className="border-b border-[#EAEAEA] text-xs font-medium text-[#595456]">
                <th className="px-6 py-3 font-medium">رقم الطلب</th>
                <th className="px-6 py-3 font-medium">العميل</th>
                <th className="px-6 py-3 font-medium">التاريخ</th>
                <th className="px-6 py-3 font-medium">الحالة</th>
                <th className="px-6 py-3 text-left font-medium">المجموع</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EAEAEA]">
              {recentOrders.map((order) => {
                const statusMeta = ORDER_STATUS_META[order.status];
                return (
                  <tr key={order.id} className="transition-colors hover:bg-[#FFFFFF]">
                    <td className="px-6 py-3.5 font-semibold text-[#29182B] tabular-nums" dir="ltr">
                      {order.orderNumber}
                    </td>
                    <td className="px-6 py-3.5 text-[#1E1B1C]">{order.customer.fullName}</td>
                    <td className="px-6 py-3.5 text-xs text-[#595456]">
                      {formatDateArabic(order.createdAt)}
                    </td>
                    <td className={`px-6 py-3.5 text-xs font-semibold ${statusMeta.colorClass}`}>
                      {statusMeta.label}
                    </td>
                    <td className="px-6 py-3.5 text-left font-semibold text-[#29182B] tabular-nums">
                      {formatPrice(order.total, siteContent.currency)}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="grid gap-4 sm:grid-cols-3">
        <button
          type="button"
          onClick={() => onGoToTab('products')}
          className="rounded-xl border border-[#EAEAEA] bg-[#FFFFFF] p-5 text-right transition-colors hover:border-[#C5A059]"
        >
          <p className="text-sm font-semibold text-[#29182B]">إدارة المنتجات</p>
          <p className="mt-1 text-xs text-[#595456]">إضافة منتجات جديدة أو تحديث الأسعار والتوفر.</p>
        </button>
        <button
          type="button"
          onClick={() => onGoToTab('categories')}
          className="rounded-xl border border-[#EAEAEA] bg-[#FFFFFF] p-5 text-right transition-colors hover:border-[#C5A059]"
        >
          <p className="text-sm font-semibold text-[#29182B]">إدارة التصنيفات</p>
          <p className="mt-1 text-xs text-[#595456]">تنظيم أقسام العطور والعناية ومستحضرات التجميل.</p>
        </button>
        <button
          type="button"
          onClick={() => onGoToTab('content')}
          className="rounded-xl border border-[#EAEAEA] bg-[#FFFFFF] p-5 text-right transition-colors hover:border-[#C5A059]"
        >
          <p className="text-sm font-semibold text-[#29182B]">محتوى الصفحة الرئيسية</p>
          <p className="mt-1 text-xs text-[#595456]">تعديل النصوص والصورة الرئيسية ومعلومات التواصل.</p>
        </button>
      </div>
    </div>
  );
}
