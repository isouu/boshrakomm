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

export const ORDER_STATUS_META: Record<
  OrderStatus,
  {
    label: string;
    colorClass: string;
    badgeClass: string;
    dotClass: string;
    accentBgClass: string;
  }
> = {
  new: {
    label: 'جديد',
    colorClass: 'text-[#2563EB]',
    badgeClass: 'border-[#BFDBFE] bg-[#EFF6FF] text-[#2563EB]',
    dotClass: 'bg-[#2563EB]',
    accentBgClass: 'bg-[#EFF6FF]',
  },
  confirmed: {
    label: 'مؤكد',
    colorClass: 'text-[#4F46E5]',
    badgeClass: 'border-[#C7D2FE] bg-[#EEF2FF] text-[#4F46E5]',
    dotClass: 'bg-[#4F46E5]',
    accentBgClass: 'bg-[#EEF2FF]',
  },
  processing: {
    label: 'قيد التجهيز',
    colorClass: 'text-[#7C3AED]',
    badgeClass: 'border-[#DDD6FE] bg-[#F5F3FF] text-[#7C3AED]',
    dotClass: 'bg-[#7C3AED]',
    accentBgClass: 'bg-[#F5F3FF]',
  },
  shipped: {
    label: 'تم الشحن',
    colorClass: 'text-[#0891B2]',
    badgeClass: 'border-[#A5F3FC] bg-[#ECFEFF] text-[#0891B2]',
    dotClass: 'bg-[#0891B2]',
    accentBgClass: 'bg-[#ECFEFF]',
  },
  completed: {
    label: 'تم التوصيل',
    colorClass: 'text-[#16A34A]',
    badgeClass: 'border-[#BBF7D0] bg-[#F0FDF4] text-[#16A34A]',
    dotClass: 'bg-[#16A34A]',
    accentBgClass: 'bg-[#F0FDF4]',
  },
  cancelled: {
    label: 'ملغي',
    colorClass: 'text-[#DC2626]',
    badgeClass: 'border-[#FECACA] bg-[#FEF2F2] text-[#DC2626]',
    dotClass: 'bg-[#DC2626]',
    accentBgClass: 'bg-[#FEF2F2]',
  },
};

export function formatPiecesArabic(count: number): string {
  const n = Math.max(0, Math.floor(count));
  if (n === 1) return 'قطعة واحدة';
  if (n === 2) return 'قطعتان';
  const mod100 = n % 100;
  if (mod100 >= 3 && mod100 <= 10) return `${n} قطع`;
  return `${n} قطعة`;
}
