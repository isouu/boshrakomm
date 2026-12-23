import { Eye } from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { ORDER_STATUS_META, formatDateArabic, formatPrice } from '../../utils/format';

interface AdminOverviewProps {
  onGoToTab: (tab: 'products' | 'orders' | 'categories' | 'content') => void;
  onOpenOrder?: (orderId: string) => void;
}

export function AdminOverview({ onGoToTab, onOpenOrder }: AdminOverviewProps) {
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
        <button
          type="button"
          onClick={() => onGoToTab('orders')}
          className={`rounded-xl border p-5 text-right transition-colors ${
            newOrdersCount > 0
              ? 'border-[#BFDBFE] bg-[#EFF6FF] hover:border-[#2563EB]'
              : 'border-[#EAEAEA] bg-white hover:border-[#2563EB]'
          }`}
        >
          <div className="flex items-center justify-between gap-2">
            <p className="text-xs font-medium text-[#595456]">طلبات جديدة</p>
            {newOrdersCount > 0 && (
              <span className="relative flex h-2.5 w-2.5">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#2563EB] opacity-75" />
                <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-[#2563EB]" />
              </span>
            )}
          </div>
          <p className="mt-2 text-3xl font-semibold text-[#2563EB] tabular-nums">{newOrdersCount}</p>
          <p className={`mt-2 text-xs ${newOrdersCount > 0 ? 'font-medium text-[#2563EB]' : 'text-[#595456]'}`}>
            {newOrdersCount > 0 ? 'اضغط للمراجعة والتأكيد' : 'لا توجد طلبات جديدة حالياً'}
          </p>
        </button>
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
        <div className="overflow-x-auto pb-1 smooth-scroll">
          <table className="w-full min-w-[640px] text-right text-sm">
            <thead>
              <tr className="border-b border-[#EAEAEA] text-xs font-medium text-[#595456]">
                <th className="px-6 py-3 font-medium">رقم الطلب</th>
                <th className="px-6 py-3 font-medium">العميل</th>
                <th className="px-6 py-3 font-medium">التاريخ</th>
                <th className="px-6 py-3 font-medium">الحالة</th>
                <th className="px-6 py-3 text-left font-medium">المجموع</th>
                <th className="px-6 py-3 text-center font-medium">التفاصيل</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EAEAEA]">
              {recentOrders.map((order) => {
                const statusMeta = ORDER_STATUS_META[order.status];
                const isNewOrder = order.status === 'new';
                const handleOpen = () => {
                  if (onOpenOrder) {
                    onOpenOrder(order.id);
                  } else {
                    onGoToTab('orders');
                  }
                };
                return (
                  <tr
                    key={order.id}
                    onClick={handleOpen}
                    className={`cursor-pointer transition-colors ${
                      isNewOrder
                        ? 'bg-[#EFF6FF]/70 border-r-[3px] border-r-[#2563EB] hover:bg-[#DBEAFE]/60'
                        : 'hover:bg-[#FAF8F9]'
                    }`}
                  >
                    <td className="px-6 py-3.5 font-semibold text-[#29182B] tabular-nums" dir="ltr">
                      {order.orderNumber}
                    </td>
                    <td className="px-6 py-3.5 text-[#1E1B1C]">{order.customer.fullName}</td>
                    <td className="px-6 py-3.5 text-xs text-[#595456]">
                      {formatDateArabic(order.createdAt)}
                    </td>
                    <td className="px-6 py-3.5 text-xs">
                      <span
                        className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 font-semibold whitespace-nowrap ${statusMeta.badgeClass}`}
                      >
                        <span className={`h-1.5 w-1.5 shrink-0 rounded-full ${statusMeta.dotClass}`} />
                        <span>{statusMeta.label}</span>
                      </span>
                    </td>
                    <td className="px-6 py-3.5 text-left font-semibold text-[#29182B] tabular-nums">
                      {formatPrice(order.total, siteContent.currency)}
                    </td>
                    <td
                      className="px-6 py-3.5 text-center"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <button
                        type="button"
                        onClick={handleOpen}
                        aria-label={`عرض الطلب ${order.orderNumber}`}
                        title="عرض تفاصيل الطلب وتعديل الحالة"
                        className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-[#EAEAEA] bg-white px-2.5 text-xs font-semibold text-[#29182B] transition-colors hover:border-[#C5A059] hover:bg-[#FAF8F9]"
                      >
                        <Eye className="h-3.5 w-3.5 shrink-0" />
                        <span>عرض</span>
                      </button>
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
