import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  BadgeCheck,
  Bell,
  CheckCircle2,
  ChevronDown,
  Eye,
  MessageCircle,
  Package,
  Search,
  Trash2,
  Truck,
  X,
  XCircle,
} from 'lucide-react';
import { ConfirmDialog } from '../ConfirmDialog';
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

const STATUS_OPTIONS: OrderStatus[] = [
  'new',
  'confirmed',
  'processing',
  'shipped',
  'completed',
  'cancelled',
];

const STATUS_ICON: Record<OrderStatus, React.ComponentType<{ className?: string }>> = {
  new: Bell,
  confirmed: CheckCircle2,
  processing: Package,
  shipped: Truck,
  completed: BadgeCheck,
  cancelled: XCircle,
};

interface AdminOrdersProps {
  initialSelectedOrderId?: string | null;
  onClearInitialSelection?: () => void;
}

export function AdminOrders({
  initialSelectedOrderId = null,
  onClearInitialSelection,
}: AdminOrdersProps) {
  const { orders, updateOrderStatus, deleteOrder, siteContent } = useStore();
  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<OrderStatus | 'all'>('all');
  const [selectedOrderId, setSelectedOrderId] = useState<string | null>(initialSelectedOrderId);
  const [orderToDelete, setOrderToDelete] = useState<Order | null>(null);
  const [deleting, setDeleting] = useState(false);
  const detailsRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (initialSelectedOrderId) {
      setSelectedOrderId(initialSelectedOrderId);
      setStatusFilter('all');
      onClearInitialSelection?.();
      setTimeout(() => {
        detailsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      }, 60);
    }
  }, [initialSelectedOrderId, onClearInitialSelection]);

  const statusCounts = useMemo(() => {
    const counts: Record<OrderStatus, number> = {
      new: 0,
      confirmed: 0,
      processing: 0,
      shipped: 0,
      completed: 0,
      cancelled: 0,
    };
    for (const o of orders) {
      if (o.status in counts) {
        counts[o.status] += 1;
      }
    }
    return counts;
  }, [orders]);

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

  const newCount = statusCounts.new;
  const selectedOrder: Order | undefined = orders.find((o) => o.id === selectedOrderId);

  const openOrderDetails = (orderId: string) => {
    setSelectedOrderId(orderId);
    if (window.innerWidth < 1024) {
      setTimeout(() => {
        detailsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 60);
    }
  };

  const handleConfirmDeleteOrder = async () => {
    if (!orderToDelete || deleting) return;
    setDeleting(true);
    try {
      const ok = await deleteOrder(orderToDelete.id);
      if (ok) {
        if (selectedOrderId === orderToDelete.id) {
          setSelectedOrderId(null);
        }
        setOrderToDelete(null);
      }
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="text-2xl font-semibold text-[#29182B]">إدارة الطلبات</h2>
          <p className="mt-1 text-sm text-[#595456]">
            غيّر حالة أي طلب مباشرة من القائمة أو اضغط على أيقونة العين لعرض التفاصيل الكاملة.
          </p>
        </div>
        {newCount > 0 && (
          <button
            type="button"
            onClick={() => setStatusFilter(statusFilter === 'new' ? 'all' : 'new')}
            className={`inline-flex items-center gap-2 rounded-xl border px-3.5 py-2 text-xs font-semibold transition-colors ${
              statusFilter === 'new'
                ? 'border-[#2563EB] bg-[#2563EB] text-white'
                : 'border-[#BFDBFE] bg-[#EFF6FF] text-[#2563EB] hover:border-[#2563EB] hover:bg-[#DBEAFE]'
            }`}
          >
            <span className="relative flex h-2 w-2 shrink-0">
              <span
                className={`absolute inline-flex h-full w-full animate-ping rounded-full opacity-75 ${
                  statusFilter === 'new' ? 'bg-white' : 'bg-[#2563EB]'
                }`}
              />
              <span
                className={`relative inline-flex h-2 w-2 rounded-full ${
                  statusFilter === 'new' ? 'bg-white' : 'bg-[#2563EB]'
                }`}
              />
            </span>
            <Bell className="h-3.5 w-3.5 shrink-0" />
            <span>
              {statusFilter === 'new'
                ? 'عرض جميع الطلبات'
                : `${newCount} ${newCount === 1 ? 'طلب جديد' : 'طلبات جديدة'} بانتظار المراجعة`}
            </span>
          </button>
        )}
      </div>

      {/* Search & Status Filter Chips */}
      <div className="space-y-3">
        <div className="relative max-w-md">
          <Search className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#595456]" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="ابحث برقم الطلب أو اسم العميل أو الهاتف..."
            className="h-10 w-full rounded-lg border border-[#EAEAEA] bg-white pr-10 pl-3 text-sm focus:border-[#C5A059] focus:outline-none"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setStatusFilter('all')}
            className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-semibold transition-colors ${
              statusFilter === 'all'
                ? 'border-[#29182B] bg-[#29182B] text-white'
                : 'border-[#EAEAEA] bg-white text-[#595456] hover:border-[#C5A059] hover:text-[#29182B]'
            }`}
          >
            <span>الكل</span>
            <span className="tabular-nums opacity-80">({orders.length})</span>
          </button>
          {STATUS_OPTIONS.map((st) => {
            const meta = ORDER_STATUS_META[st];
            const active = statusFilter === st;
            return (
              <button
                key={st}
                type="button"
                onClick={() => setStatusFilter(active ? 'all' : st)}
                className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-semibold transition-colors ${
                  active
                    ? `${meta.badgeClass} ring-1 ring-current/30`
                    : 'border-[#EAEAEA] bg-white text-[#595456] hover:border-[#C5A059] hover:text-[#29182B]'
                }`}
              >
                <span className={`h-2 w-2 rounded-full ${meta.dotClass}`} />
                <span>{meta.label}</span>
                <span className="tabular-nums opacity-75">({statusCounts[st]})</span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Table */}
        <div
          className={`min-w-0 overflow-hidden rounded-xl border border-[#EAEAEA] bg-white ${
            selectedOrder ? 'lg:col-span-7' : 'lg:col-span-12'
          }`}
        >
          <div className="overflow-x-auto pb-1 smooth-scroll">
            <table className="w-full min-w-[600px] text-right text-sm">
              <thead>
                <tr className="border-b border-[#EAEAEA] bg-[#FFFFFF] text-xs font-medium text-[#595456]">
                  <th className="px-4 py-3.5 font-medium">رقم الطلب</th>
                  <th className="px-4 py-3.5 font-medium">العميل</th>
                  <th className={`px-4 py-3.5 font-medium ${selectedOrder ? 'hidden xl:table-cell' : ''}`}>
                    التاريخ
                  </th>
                  <th className="px-4 py-3.5 font-medium">الحالة (اضغط للتعديل)</th>
                  <th className="px-4 py-3.5 text-left font-medium">المجموع</th>
                  <th className="px-4 py-3.5 text-center font-medium">الإجراءات</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EAEAEA]">
                {filtered.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="px-6 py-10 text-center text-sm text-[#595456]">
                      لا توجد طلبات مطابقة للبحث.
                    </td>
                  </tr>
                ) : (
                  filtered.map((ord) => {
                    const active = ord.id === selectedOrderId;
                    const isNewOrder = ord.status === 'new';
                    const meta = ORDER_STATUS_META[ord.status];
                    return (
                      <tr
                        key={ord.id}
                        onClick={() => openOrderDetails(ord.id)}
                        className={`cursor-pointer transition-colors ${
                          isNewOrder
                            ? active
                              ? 'bg-[#DBEAFE]/80 border-r-[3px] border-r-[#2563EB]'
                              : 'bg-[#EFF6FF]/60 border-r-[3px] border-r-[#2563EB] hover:bg-[#DBEAFE]/50'
                            : active
                            ? 'bg-[#F8F5F7] border-r-[3px] border-r-[#29182B]'
                            : 'hover:bg-[#FAF8F9]/70'
                        }`}
                      >
                        <td className="px-4 py-3.5 font-semibold text-[#29182B] tabular-nums" dir="ltr">
                          {ord.orderNumber}
                        </td>
                        <td className="px-4 py-3.5">
                          <p className="font-medium text-[#1E1B1C]">{ord.customer.fullName}</p>
                          <p className="text-xs text-[#595456] tabular-nums" dir="ltr">
                            {ord.customer.phone}
                          </p>
                        </td>
                        <td
                          className={`px-4 py-3.5 text-xs text-[#595456] whitespace-nowrap ${
                            selectedOrder ? 'hidden xl:table-cell' : ''
                          }`}
                        >
                          {formatDateArabic(ord.createdAt)}
                        </td>
                        <td
                          className="px-4 py-3.5 text-xs"
                          onClick={(e) => e.stopPropagation()}
                        >
                          <div className="relative inline-flex items-center">
                            <span
                              className={`pointer-events-none absolute right-2.5 h-2 w-2 rounded-full ${meta.dotClass}`}
                            />
                            <select
                              aria-label={`تغيير حالة الطلب ${ord.orderNumber}`}
                              value={ord.status}
                              onChange={(e) =>
                                updateOrderStatus(ord.id, e.target.value as OrderStatus)
                              }
                              className={`h-8 cursor-pointer appearance-none rounded-full border pr-6 pl-7 text-xs font-semibold transition-colors focus:outline-none focus:ring-2 focus:ring-[#29182B]/15 ${meta.badgeClass}`}
                            >
                              {STATUS_OPTIONS.map((st) => (
                                <option
                                  key={st}
                                  value={st}
                                  className="bg-white text-[#1E1B1C]"
                                >
                                  {ORDER_STATUS_META[st].label}
                                </option>
                              ))}
                            </select>
                            <ChevronDown
                              className={`pointer-events-none absolute left-2 h-3.5 w-3.5 opacity-80 ${meta.colorClass}`}
                            />
                          </div>
                        </td>
                        <td className="px-4 py-3.5 text-left font-semibold text-[#29182B] tabular-nums whitespace-nowrap">
                          {formatPrice(ord.total, siteContent.currency)}
                        </td>
                        <td
                          className="px-4 py-3.5 text-center"
                          onClick={(e) => e.stopPropagation()}
                        >
                          <div className="inline-flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => openOrderDetails(ord.id)}
                              aria-label={`عرض تفاصيل الطلب ${ord.orderNumber}`}
                              title="عرض تفاصيل الطلب"
                              className={`inline-flex h-8 items-center gap-1.5 rounded-lg border px-2.5 text-xs font-semibold transition-colors ${
                                active
                                  ? 'border-[#29182B] bg-[#29182B] text-white'
                                  : 'border-[#EAEAEA] bg-white text-[#29182B] hover:border-[#C5A059] hover:bg-[#FAF8F9]'
                              }`}
                            >
                              <Eye className="h-3.5 w-3.5 shrink-0" />
                              <span>عرض</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => setOrderToDelete(ord)}
                              aria-label={`حذف الطلب ${ord.orderNumber}`}
                              title="حذف الطلب"
                              className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[#F0DFE3] bg-[#FDF7F8] text-[#8F3D4B] transition-colors hover:border-[#8F3D4B] hover:bg-[#8F3D4B] hover:text-white"
                            >
                              <Trash2 className="h-3.5 w-3.5 shrink-0" />
                            </button>
                          </div>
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
          <aside
            ref={detailsRef}
            className="rounded-xl border border-[#EAEAEA] bg-[#FFFFFF] p-6 lg:col-span-5 lg:self-start"
          >
            <div className="flex items-start justify-between border-b border-[#EAEAEA] pb-4">
              <div>
                <p className="text-xs text-[#595456]">تفاصيل الطلب</p>
                <div className="mt-1 flex flex-wrap items-center gap-2">
                  <h3 className="text-lg font-semibold text-[#29182B] tabular-nums" dir="ltr">
                    {selectedOrder.orderNumber}
                  </h3>
                  <span
                    className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${ORDER_STATUS_META[selectedOrder.status].badgeClass}`}
                  >
                    <span
                      className={`h-1.5 w-1.5 rounded-full ${ORDER_STATUS_META[selectedOrder.status].dotClass}`}
                    />
                    <span>{ORDER_STATUS_META[selectedOrder.status].label}</span>
                  </span>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setSelectedOrderId(null)}
                aria-label="إغلاق التفاصيل"
                className="rounded-lg p-1.5 text-[#595456] hover:bg-[#FAF8F9] hover:text-[#29182B]"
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

            {/* One-click visual status selector */}
            <div className="mt-5 border-t border-[#EAEAEA] pt-4">
              <p className="text-xs font-semibold text-[#29182B]">تحديث حالة الطلب</p>
              <div className="mt-2.5 grid grid-cols-2 gap-2 sm:grid-cols-3">
                {STATUS_OPTIONS.map((st) => {
                  const meta = ORDER_STATUS_META[st];
                  const Icon = STATUS_ICON[st];
                  const isCurrent = selectedOrder.status === st;
                  return (
                    <button
                      key={st}
                      type="button"
                      onClick={() => {
                        if (!isCurrent) {
                          updateOrderStatus(selectedOrder.id, st);
                        }
                      }}
                      className={`inline-flex items-center justify-center gap-1.5 rounded-lg border px-2.5 py-2 text-xs font-semibold transition-all ${
                        isCurrent
                          ? `${meta.badgeClass} ring-2 ring-current/25 shadow-xs`
                          : 'border-[#EAEAEA] bg-white text-[#595456] hover:border-[#C5A059] hover:text-[#29182B]'
                      }`}
                    >
                      <Icon className={`h-3.5 w-3.5 shrink-0 ${isCurrent ? '' : meta.colorClass}`} />
                      <span className="truncate">{meta.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <ul className="mt-5 divide-y divide-[#EAEAEA] border-t border-[#EAEAEA]">
              {selectedOrder.items.map((item, i) => (
                <li key={`${item.productId}-${i}`} className="flex items-center gap-3 py-3">
                  <div className="h-12 w-12 shrink-0 overflow-hidden rounded-lg bg-[#FAF8F9]">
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

            <div className="mt-5 flex flex-col gap-2.5">
              <a
                href={buildWhatsAppUrl(
                  selectedOrder.customer.phone,
                  `مرحباً ${selectedOrder.customer.fullName}، نتواصل معك من متجر ${siteContent.brandName} بخصوص طلبك رقم ${selectedOrder.orderNumber}.`
                )}
                target="_blank"
                rel="noreferrer"
                className="inline-flex h-10 w-full items-center justify-center gap-2 rounded-lg border border-[#C5A059] bg-white text-xs font-semibold text-[#29182B] transition-colors hover:border-[#29182B] hover:bg-[#29182B] hover:text-white"
              >
                <MessageCircle className="h-4 w-4 text-[#C5A059]" />
                <span>التواصل مع العميل عبر WhatsApp</span>
              </a>
              <button
                type="button"
                onClick={() => setOrderToDelete(selectedOrder)}
                className="inline-flex h-10 w-full items-center justify-center gap-2 rounded-lg border border-[#F0DFE3] bg-[#FDF7F8] text-xs font-semibold text-[#8F3D4B] transition-colors hover:border-[#8F3D4B] hover:bg-[#8F3D4B] hover:text-white"
              >
                <Trash2 className="h-4 w-4 shrink-0" />
                <span>حذف هذا الطلب نهائياً</span>
              </button>
            </div>
          </aside>
        )}
      </div>

      <ConfirmDialog
        open={Boolean(orderToDelete)}
        title="حذف الطلب نهائياً"
        description={
          orderToDelete
            ? `هل أنت متأكد من حذف الطلب رقم ${orderToDelete.orderNumber} للعميل «${orderToDelete.customer.fullName}»؟ لا يمكن التراجع عن هذا الإجراء.`
            : ''
        }
        confirmLabel="نعم، حذف الطلب"
        loadingLabel="جاري الحذف..."
        loading={deleting}
        onConfirm={() => void handleConfirmDeleteOrder()}
        onCancel={() => {
          if (!deleting) setOrderToDelete(null);
        }}
      />
    </div>
  );
}
