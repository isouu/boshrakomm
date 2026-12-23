import { ArrowLeft, Check, MessageCircle } from 'lucide-react';
import { STORE_CONFIG, isValidWhatsAppNumber } from '../config/store';
import { useStore } from '../context/StoreContext';
import { buildWhatsAppUrl } from '../utils/format';

export function TermsPage() {
  const { siteContent } = useStore();
  const hasValidWa = isValidWhatsAppNumber(siteContent.whatsapp);
  const brandTitle = siteContent.brandName || STORE_CONFIG.brandName;
  const whatsappLink = buildWhatsAppUrl(
    hasValidWa ? siteContent.whatsapp : '',
    `السلام عليكم متجر ${brandTitle}، لدي استفسار بخصوص الشروط والأحكام.`
  );

  return (
    <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
      <div className="border-b border-[#EAEAEA] pb-8">
        <p className="text-xs font-semibold text-[#C5A059]">سياسة المتجر</p>
        <h1 className="mt-2 text-3xl font-semibold text-[#29182B]">الشروط والأحكام</h1>
        <p className="mt-2 text-sm leading-relaxed text-[#595456]">
          نحرص في {siteContent.brandName || STORE_CONFIG.brandName} ({STORE_CONFIG.arabicName}) على وضوح سياسات الطلب
          والتوصيل لضمان تجربة مريحة وعادلة لجميع الزبائن.
        </p>
      </div>

      <ul className="mt-8 divide-y divide-[#EAEAEA] border-b border-[#EAEAEA]">
        {STORE_CONFIG.terms.map((term, idx) => (
          <li key={idx} className="flex items-start gap-4 py-6">
            <span className="mt-0.5 inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#FFFFFF] text-[#C5A059]">
              <Check className="h-4 w-4" strokeWidth={2} />
            </span>
            <div>
              <p className="text-xs font-semibold text-[#595456] tabular-nums">0{idx + 1}</p>
              <p className="mt-1 text-base font-medium leading-relaxed text-[#29182B]">{term}</p>
            </div>
          </li>
        ))}
      </ul>

      <div className="mt-10 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[#EAEAEA] bg-[#FFFFFF] p-6">
        <div>
          <h2 className="text-base font-semibold text-[#29182B]">هل لديك استفسار؟</h2>
          <p className="mt-1 text-sm text-[#595456]">
            تواصل معنا عبر قنواتنا الرسمية وسنكون سعداء بخدمتك.
          </p>
        </div>
        <a
          href={whatsappLink}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-[#29182B] px-5 text-sm font-semibold text-white hover:bg-[#3C253F] sm:w-auto"
        >
          <MessageCircle className="h-4 w-4 shrink-0 text-[#E0C58A]" strokeWidth={1.8} />
          <span>تواصل عبر واتساب</span>
          <ArrowLeft className="h-4 w-4 shrink-0" />
        </a>
      </div>
    </div>
  );
}
