import { Clock, Mail, MapPin, MessageCircle } from 'lucide-react';
import { SocialIcons } from '../components/SocialIcons';
import { STORE_CONFIG, isValidWhatsAppNumber } from '../config/store';
import { useStore } from '../context/StoreContext';
import { buildWhatsAppUrl } from '../utils/format';

export function ContactPage() {
  const { siteContent, navigate } = useStore();
  const hasValidWa = isValidWhatsAppNumber(siteContent.whatsapp);
  const whatsappUrl = buildWhatsAppUrl(
    hasValidWa ? siteContent.whatsapp : '',
    `السلام عليكم متجر ${STORE_CONFIG.brandName}، لدي استفسار.`
  );

  return (
    <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
      <div className="border-b border-[#EAEAEA] pb-8">
        <p className="text-xs font-semibold text-[#C5A059]">يسعدنا تواصلك</p>
        <h1 className="mt-2 text-3xl font-semibold text-[#29182B]">تواصل معنا</h1>
        <p className="mt-2 max-w-xl text-sm leading-relaxed text-[#595456]">
          نرحب باستفساراتكم وطلباتكم خلال ساعات العمل الرسمية عبر واتساب أو البريد الإلكتروني أو
          صفحاتنا على مواقع التواصل.
        </p>
      </div>

      <div className="mt-10 grid gap-10 md:grid-cols-2">
        {/* Store Details */}
        <div className="min-w-0 space-y-6 rounded-2xl border border-[#EAEAEA] bg-white p-5 sm:p-8">
          <h2 className="text-lg font-semibold text-[#29182B]">معلومات المتجر</h2>

          <div className="space-y-5 text-sm">
            <div className="flex items-start gap-3.5">
              <MapPin className="mt-0.5 h-5 w-5 shrink-0 text-[#C5A059]" strokeWidth={1.6} />
              <div>
                <p className="font-semibold text-[#29182B]">العنوان</p>
                <p className="mt-0.5 text-[#595456]">{STORE_CONFIG.address}</p>
                <a
                  href={STORE_CONFIG.mapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-3 inline-flex h-11 items-center gap-2 rounded-xl border border-[#C5A059] bg-white px-4 text-sm font-semibold text-[#29182B] transition-colors hover:bg-[#29182B] hover:border-[#29182B] hover:text-white"
                >
                  <MapPin className="h-4 w-4 text-[#C5A059]" strokeWidth={1.8} />
                  <span>موقعنا على الخريطة</span>
                </a>
              </div>
            </div>

            <div className="flex items-start gap-3.5">
              <Clock className="mt-0.5 h-5 w-5 shrink-0 text-[#C5A059]" strokeWidth={1.6} />
              <div>
                <p className="font-semibold text-[#29182B]">ساعات العمل</p>
                <p className="mt-0.5 text-[#595456]">{STORE_CONFIG.workingHours}</p>
              </div>
            </div>

            <div className="flex items-start gap-3.5">
              <Mail className="mt-0.5 h-5 w-5 shrink-0 text-[#C5A059]" strokeWidth={1.6} />
              <div className="min-w-0">
                <p className="font-semibold text-[#29182B]">البريد الإلكتروني</p>
                <a
                  href={`mailto:${STORE_CONFIG.email}`}
                  dir="ltr"
                  className="mt-0.5 inline-block break-all text-[#595456] hover:text-[#29182B]"
                >
                  {STORE_CONFIG.email}
                </a>
              </div>
            </div>
          </div>

          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-lg bg-[#29182B] text-sm font-semibold text-white transition-colors hover:bg-[#3C253F]"
          >
            <MessageCircle className="h-4 w-4 text-[#C5A059]" />
            <span>مراسلة المتجر عبر واتساب</span>
          </a>

          {!hasValidWa && (
            <p className="text-xs text-[#595456]">
              لإضافة رقم واتساب الطلبات مباشرة، عدّل الحقل{' '}
              <code dir="ltr" className="text-[#29182B]">
                whatsappOrdersNumber
              </code>{' '}
              في <code dir="ltr" className="text-[#29182B]">src/config/store.ts</code>.
            </p>
          )}
        </div>

        {/* Social Channels */}
        <div className="flex min-w-0 flex-col rounded-2xl border border-[#EAEAEA] bg-white p-5 sm:p-8">
          <h2 className="text-lg font-semibold text-[#29182B]">حساباتنا وقنواتنا</h2>
          <p className="mt-1.5 text-sm text-[#595456]">
            تفتح جميع الروابط في تبويب جديد.
          </p>

          <div className="mt-6">
            <SocialIcons showLabels />
          </div>

          <button
            type="button"
            onClick={() => navigate({ name: 'terms' })}
            className="mt-auto pt-6 text-right text-xs font-semibold text-[#29182B] underline underline-offset-4 hover:text-[#29182B]"
          >
            اطّلع على الشروط والأحكام
          </button>
        </div>
      </div>
    </div>
  );
}
