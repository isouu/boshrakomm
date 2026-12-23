import React, { useMemo, useState } from 'react';
import {
  CheckCircle2,
  Mail,
  MailOpen,
  MessageCircle,
  Search,
} from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import type { CustomerMessage, MessageStatus } from '../../types/store';
import { buildWhatsAppUrl, formatDateArabic } from '../../utils/format';

const MESSAGE_STATUS_META: Record<
  MessageStatus,
  { label: string; badgeClass: string; dotClass: string }
> = {
  new: {
    label: 'جديدة',
    badgeClass: 'border-[#BFDBFE] bg-[#EFF6FF] text-[#1D4ED8]',
    dotClass: 'bg-[#2563EB]',
  },
  read: {
    label: 'مقروءة',
    badgeClass: 'border-[#EAEAEA] bg-[#FAF8F9] text-[#595456]',
    dotClass: 'bg-[#8E8A8C]',
  },
  replied: {
    label: 'تم الرد',
    badgeClass: 'border-[#BBF7D0] bg-[#F0FDF4] text-[#15803D]',
    dotClass: 'bg-[#16A34A]',
  },
};

export function AdminMessages() {
  const { messages, updateMessageStatus, siteContent } = useStore();
  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<MessageStatus | 'all'>('all');

  const counts = useMemo(() => {
    const map: Record<MessageStatus, number> = { new: 0, read: 0, replied: 0 };
    for (const m of messages) {
      if (m.status in map) map[m.status] += 1;
    }
    return map;
  }, [messages]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return messages.filter((m) => {
      if (statusFilter !== 'all' && m.status !== statusFilter) return false;
      if (
        q &&
        !m.customerName.toLowerCase().includes(q) &&
        !m.phone.includes(q) &&
        !m.subject.toLowerCase().includes(q) &&
        !m.message.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [messages, query, statusFilter]);

  const buildReplyWhatsApp = (msg: CustomerMessage) => {
    const digits = msg.phone.replace(/[^\d]/g, '');
    const text = `مرحباً ${msg.customerName}، شكراً لتواصلك مع متجر ${siteContent.brandName || 'BOSHRAKOM'}. بخصوص رسالتك: `;
    return buildWhatsAppUrl(digits, text);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="text-2xl font-semibold text-[#29182B]">رسائل العملاء</h2>
          <p className="mt-1 text-sm text-[#595456]">
            تصل الرسائل الجديدة تلقائياً فور إرسالها من صفحة التواصل.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          {(['all', 'new', 'read', 'replied'] as const).map((st) => {
            const active = statusFilter === st;
            const label =
              st === 'all'
                ? `الكل (${messages.length})`
                : `${MESSAGE_STATUS_META[st].label} (${counts[st]})`;
            return (
              <button
                key={st}
                type="button"
                onClick={() => setStatusFilter(st)}
                className={`h-9 rounded-full border px-3.5 text-xs font-semibold transition-colors ${
                  active
                    ? 'border-[#29182B] bg-[#29182B] text-white'
                    : 'border-[#EAEAEA] bg-white text-[#595456] hover:border-[#C5A059] hover:text-[#29182B]'
                }`}
              >
                {label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Search */}
      <div className="relative">
        <Search className="pointer-events-none absolute top-1/2 right-3.5 h-4 w-4 -translate-y-1/2 text-[#595456]" />
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="ابحث باسم العميل، رقم الهاتف، أو نص الرسالة..."
          className="h-11 w-full rounded-xl border border-[#EAEAEA] bg-white pr-10 pl-4 text-sm text-[#1E1B1C] focus:border-[#C5A059] focus:outline-none"
        />
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-2xl border border-[#EAEAEA] bg-white p-10 text-center">
          <Mail className="mx-auto h-8 w-8 text-[#C5A059]" strokeWidth={1.5} />
          <p className="mt-3 text-sm font-semibold text-[#29182B]">لا توجد رسائل مطابقة</p>
          <p className="mt-1 text-xs text-[#595456]">
            ستظهر هنا جميع استفسارات ورسائل العملاء فور وصولها.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {filtered.map((msg) => {
            const meta = MESSAGE_STATUS_META[msg.status] ?? MESSAGE_STATUS_META.new;
            const isNew = msg.status === 'new';
            return (
              <article
                key={msg.id}
                className={`rounded-2xl border bg-white p-5 transition-colors ${
                  isNew ? 'border-[#BFDBFE] bg-[#EFF6FF]/35' : 'border-[#EAEAEA]'
                }`}
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="text-base font-semibold text-[#29182B]">{msg.customerName}</h3>
                      <span
                        className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${meta.badgeClass}`}
                      >
                        <span className={`h-1.5 w-1.5 rounded-full ${meta.dotClass}`} />
                        <span>{meta.label}</span>
                      </span>
                    </div>
                    <p className="mt-1 text-xs text-[#595456]" dir="ltr">
                      {msg.phone} · {formatDateArabic(msg.createdAt)}
                    </p>
                    {msg.subject && (
                      <p className="mt-2 text-xs font-semibold text-[#29182B]">
                        الموضوع: {msg.subject}
                      </p>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    {msg.status === 'new' && (
                      <button
                        type="button"
                        onClick={() => void updateMessageStatus(msg.id, 'read')}
                        className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-[#EAEAEA] bg-white px-3 text-xs font-semibold text-[#29182B] hover:border-[#C5A059]"
                      >
                        <MailOpen className="h-3.5 w-3.5" />
                        <span>تحديد كمقروءة</span>
                      </button>
                    )}
                    {msg.status !== 'replied' && (
                      <button
                        type="button"
                        onClick={() => void updateMessageStatus(msg.id, 'replied')}
                        className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-[#BBF7D0] bg-[#F0FDF4] px-3 text-xs font-semibold text-[#15803D] hover:bg-[#DCFCE7]"
                      >
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        <span>تم الرد</span>
                      </button>
                    )}
                    <a
                      href={buildReplyWhatsApp(msg)}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={() => {
                        if (msg.status !== 'replied') {
                          void updateMessageStatus(msg.id, 'replied');
                        }
                      }}
                      className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-[#29182B] px-3 text-xs font-semibold text-white hover:bg-[#3C253F]"
                    >
                      <MessageCircle className="h-3.5 w-3.5 text-[#C5A059]" />
                      <span>رد واتساب</span>
                    </a>
                  </div>
                </div>

                <p className="mt-3 whitespace-pre-line rounded-xl border border-[#EAEAEA] bg-white p-3.5 text-sm leading-relaxed text-[#1E1B1C]">
                  {msg.message}
                </p>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
