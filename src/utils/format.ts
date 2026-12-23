import type { OrderStatus, PaymentMethod } from '../types/store';

export function formatPrice(amount: number, currency: string): string {
  const safeAmount = typeof amount === 'number' && Number.isFinite(amount) ? amount : 0;
  const safeCurrency = typeof currency === 'string' ? currency : 'ج.س';
  try {
    const formatted = new Intl.NumberFormat('en-US', {
      maximumFractionDigits: 2,
    }).format(safeAmount);
    return `${formatted} ${safeCurrency}`;
  } catch {
    return `${safeAmount} ${safeCurrency}`;
  }
}

export function formatDateArabic(isoDate: string): string {
  if (!isoDate || typeof isoDate !== 'string') return '—';
  const date = new Date(isoDate);
  if (Number.isNaN(date.getTime())) return isoDate;
  try {
    return new Intl.DateTimeFormat('ar-EG', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    }).format(date);
  } catch {
    return isoDate;
  }
}

export function createSlug(input: string): string {
  const safe = typeof input === 'string' ? input : '';
  const normalized = safe
    .trim()
    .toLowerCase()
    .replace(/\s+/g, '-')
    .replace(/[^\p{L}\p{N}-]/gu, '');
  return normalized || `item-${Date.now()}`;
}

export function buildWhatsAppUrl(phoneDigits: string, message: string): string {
  const cleanPhone = (typeof phoneDigits === 'string' ? phoneDigits : '').replace(/[^\d]/g, '');
  const safeMessage = typeof message === 'string' ? message : '';
  const encoded = encodeURIComponent(safeMessage);
  if (!cleanPhone || cleanPhone.length < 10) {
    return `https://wa.me/?text=${encoded}`;
  }
  return `https://wa.me/${cleanPhone}?text=${encoded}`;
}

export const PAYMENT_METHOD_LABEL: Record<PaymentMethod, string> = {
  cod: 'الدفع عند الاستلام',
  bankak: 'تحويل بنكك',
};

export const ORDER_STATUS_META: Record<OrderStatus, { label: string; colorClass: string }> = {
  new: { label: 'جديد', colorClass: 'text-[#29182B]' },
  processing: { label: 'قيد التجهيز', colorClass: 'text-[#29182B]' },
  shipped: { label: 'تم الشحن', colorClass: 'text-[#4C4278]' },
  completed: { label: 'مكتمل', colorClass: 'text-[#2E6A4A]' },
  cancelled: { label: 'ملغي', colorClass: 'text-[#9E4554]' },
};
