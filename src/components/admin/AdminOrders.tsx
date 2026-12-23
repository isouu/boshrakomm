import { useMemo, useState } from 'react';
import { MessageCircle, Search, X } from 'lucide-react';
import { SafeImage } from '../SafeImage';
import { useStore } from '../../context/StoreContext';
import type { Order, OrderStatus } from '../../types/store';
import {
  ORDER_STATUS_META,
  PAYMENT_METHOD_LABEL,
  buildWhatsAppUrl,
  formatDateArabic,
  formatPrice,
} from '../../utils/format';

const STATUS_OPTIONS: OrderStatus[] = ['new', 'processing', 'shipped', 'completed', 'cancelled'];

export function AdminOrders() {
  const { orders, updateOrderStatus, siteContent } = useStore();
  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<OrderStatus | 'all'>('all');
  const [selectedOrderId, setSelectedOrderId] = useState<string | null>(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return orders.filter((order) => {
      if (statusFilter !== 'all' && order.status !== statusFilter) return false;
      if (
        q &&
        !order.orderNumber.toLowerCase().includes(q) &&
        !order.customer.fullName.toLowerCase().includes(q) &&
        !order.customer.phone.includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [orders, query, statusFilter]);

  const selectedOrder: Order | undefined = orders.find((o) => o.id === selectedOrderId);

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-semibold text-[#29182B]">إدارة الطلبات</h2>
        <p className="mt-1 text-sm text-[#595456]">
          البحث عن الطلبات ومراجعة تفاصيل العملاء وتحديث حالة كل طلب.
        </p>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap items-center gap-3">
        <div className="relative flex-1 min-w-[220px]">
          <Search className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#595456]" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="ابحث برقم الطلب أو اسم العميل أو الهاتف..."
            className="h-10 w-full rounded-lg border border-[#EAEAEA] bg-white pr-10 pl-3 text-sm focus:border-[#C5A059] focus:outline-none"
          />
        </div>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value as OrderStatus | 'all')}
          className="h-10 rounded-lg border border-[#EAEAEA] bg-white px-3 text-sm focus:border-[#C5A059] focus:outline-none"
        >
          <option value="all">جميع الحالات</option>
          {STATUS_OPTIONS.map((st) => (
            <option key={st} value={st}>
              {ORDER_STATUS_META[st].label}
            </option>
          ))}
        </select>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Table */}
        <div className={`overflow-hidden rounded-xl border border-[#EAEAEA] bg-white ${selectedOrder ? 'lg:col-span-7' : 'lg:col-span-12'}`}>
          <div className="overflow-x-auto smooth-scroll">
            <table className="w-full min-w-[560px] text-right text-sm">
              <thead>
                <tr className="border-b border-[#EAEAEA] bg-[#FFFFFF] text-xs font-medium text-[#595456]">
                  <th className="px-5 py-3.5 font-medium">رقم الطلب</th>
                  <th className="px-5 py-3.5 font-medium">العميل</th>
                  <th className="px-5 py-3.5 font-medium">التاريخ</th>
                  <th className="px-5 py-3.5 font-medium">الحالة</th>
                  <th className="px-5 py-3.5 text-left font-medium">المجموع</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EAEAEA]">
                {filtered.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="px-6 py-10 text-center text-sm text-[#595456]">
                      لا توجد طلبات مطابقة للبحث.
                    </td>
                  </tr>
                ) : (
                  filtered.map((ord) => {
                    const active = ord.id === selectedOrderId;
                    const meta = ORDER_STATUS_META[ord.status];
                    return (
                      <tr
                        key={ord.id}
                        onClick={() => setSelectedOrderId(ord.id)}
                        className={`cursor-pointer transition-colors ${
                          active ? 'bg-[#FFFFFF]' : 'hover:bg-[#FFFFFF]/60'
                        }`}
                      >
                        <td className="px-5 py-3.5 font-semibold text-[#29182B] tabular-nums" dir="ltr">
                          {ord.orderNumber}
                        </td>
                        <td className="px-5 py-3.5">
                          <p className="font-medium text-[#1E1B1C]">{ord.customer.fullName}</p>
                          <p className="text-xs text-[#595456] tabular-nums" dir="ltr">
                            {ord.customer.phone}
                          </p>
                        </td>
                        <td className="px-5 py-3.5 text-xs text-[#595456]">
                          {formatDateArabic(ord.createdAt)}
                        </td>
                        <td className={`px-5 py-3.5 text-xs font-semibold ${meta.colorClass}`}>
                          {meta.label}
                        </td>
                        <td className="px-5 py-3.5 text-left font-semibold text-[#29182B] tabular-nums">
                          {formatPrice(ord.total, siteContent.currency)}
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Order Details Panel */}
        {selectedOrder && (
          <aside className="rounded-xl border border-[#EAEAEA] bg-[#FFFFFF] p-6 lg:col-span-5">
            <div className="flex items-start justify-between border-b border-[#EAEAEA] pb-4">
              <div>
                <p className="text-xs text-[#595456]">تفاصيل الطلب</p>
                <h3 className="mt-1 text-lg font-semibold text-[#29182B] tabular-nums" dir="ltr">
                  {selectedOrder.orderNumber}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setSelectedOrderId(null)}
                aria-label="إغلاق التفاصيل"
                className="rounded-lg p-1.5 text-[#595456] hover:bg-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-4 space-y-2 text-sm">
              <p>
                <span className="text-[#595456]">العميل: </span>
                <span className="font-semibold text-[#29182B]">{selectedOrder.customer.fullName}</span>
              </p>
              <p>
                <span className="text-[#595456]">الهاتف: </span>
                <span className="font-medium text-[#29182B] tabular-nums" dir="ltr">
                  {selectedOrder.customer.phone}
                </span>
              </p>
              <p>
                <span className="text-[#595456]">العنوان: </span>
                <span className="text-[#1E1B1C]">
                  {selectedOrder.customer.state}، {selectedOrder.customer.city} — {selectedOrder.customer.address}
                </span>
              </p>
              {selectedOrder.customer.paymentMethod && (
                <p>
                  <span className="text-[#595456]">طريقة الدفع: </span>
                  <span className="font-medium text-[#29182B]">
                    {PAYMENT_METHOD_LABEL[selectedOrder.customer.paymentMethod]}
                  </span>
                </p>
              )}
              {selectedOrder.customer.notes && (
                <p>
                  <span className="text-[#595456]">ملاحظات: </span>
                  <span className="text-[#1E1B1C]">{selectedOrder.customer.notes}</span>
                </p>
              )}
            </div>

            <div className="mt-5 border-t border-[#EAEAEA] pt-4">
              <label className="block">
                <span className="text-xs font-semibold text-[#29182B]">تحديث حالة الطلب</span>
                <select
                  value={selectedOrder.status}
                  onChange={(e) => updateOrderStatus(selectedOrder.id, e.target.value as OrderStatus)}
                  className="mt-2 h-10 w-full rounded-lg border border-[#EAEAEA] bg-white px-3 text-sm font-medium focus:border-[#C5A059] focus:outline-none"
                >
                  {STATUS_OPTIONS.map((st) => (
                    <option key={st} value={st}>
                      {ORDER_STATUS_META[st].label}
                    </option>
                  ))}
                </select>
              </label>
            </div>

            <ul className="mt-5 divide-y divide-[#EAEAEA] border-t border-[#EAEAEA]">
              {selectedOrder.items.map((item, i) => (
                <li key={`${item.productId}-${i}`} className="flex items-center gap-3 py-3">
                  <div className="h-12 w-12 shrink-0 overflow-hidden rounded-lg bg-white">
                    <SafeImage src={item.image} alt={item.productName} className="h-full w-full object-cover" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium text-[#29182B]">{item.productName}</p>
                    <p className="text-xs text-[#595456] tabular-nums">
                      {item.variant} × {item.quantity}
                    </p>
                  </div>
                  <span className="text-sm font-semibold text-[#29182B] tabular-nums">
                    {formatPrice(item.price * item.quantity, siteContent.currency)}
                  </span>
                </li>
              ))}
            </ul>

            <div className="mt-3 flex items-center justify-between border-t border-[#EAEAEA] pt-3">
              <span className="text-sm font-semibold text-[#29182B]">الإجمالي</span>
              <span className="text-lg font-semibold text-[#29182B] tabular-nums">
                {formatPrice(selectedOrder.total, siteContent.currency)}
              </span>
            </div>

            <a
              href={buildWhatsAppUrl(
                selectedOrder.customer.phone,
                `مرحباً ${selectedOrder.customer.fullName}، نتواصل معك من متجر ${siteContent.brandName} بخصوص طلبك رقم ${selectedOrder.orderNumber}.`
              )}
              target="_blank"
              rel="noreferrer"
              className="mt-5 inline-flex h-10 w-full items-center justify-center gap-2 rounded-lg border border-[#C5A059] bg-white text-xs font-semibold text-[#29182B] hover:bg-[#29182B] hover:border-[#29182B] hover:text-white"
            >
              <MessageCircle className="h-4 w-4 text-[#C5A059]" />
              <span>التواصل مع العميل عبر WhatsApp</span>
            </a>
          </aside>
        )}
      </div>
    </div>
  );
}
