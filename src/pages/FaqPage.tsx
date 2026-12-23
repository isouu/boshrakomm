import { useState } from 'react';
import { ChevronDown, MessageCircle } from 'lucide-react';
import { STORE_CONFIG, isValidWhatsAppNumber } from '../config/store';
import { initialFaqs } from '../data/mockData';
import { useStore } from '../context/StoreContext';
import { buildWhatsAppUrl } from '../utils/format';

export function FaqPage() {
  const { siteContent } = useStore();
  const [openId, setOpenId] = useState<string>(initialFaqs[0].id);
  const hasValidWa = isValidWhatsAppNumber(siteContent.whatsapp);
  const brandTitle = siteContent.brandName || STORE_CONFIG.brandName;
  const whatsappLink = buildWhatsAppUrl(
    hasValidWa ? siteContent.whatsapp : '',
    `السلام عليكم متجر ${brandTitle}، لدي سؤال حول منتجاتكم.`
  );

  return (
    <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
      <div className="border-b border-[#EAEAEA] pb-8 text-center">
        <p className="text-xs font-semibold text-[#C5A059]">إجابات سريعة</p>
        <h1 className="mt-2 text-3xl font-semibold text-[#29182B]">الأسئلة الشائعة</h1>
        <p className="mt-2 text-sm text-[#595456]">
          كل ما تحتاج معرفته حول الطلب والمفضلة والتواصل مع المتجر.
        </p>
      </div>

      <div className="mt-8 divide-y divide-[#EAEAEA] border-b border-[#EAEAEA]">
        {initialFaqs.map((faq) => {
          const isOpen = openId === faq.id;
          return (
            <div key={faq.id} className="py-5">
              <button
                type="button"
                aria-expanded={isOpen}
                onClick={() => setOpenId(isOpen ? '' : faq.id)}
                className="flex w-full items-center justify-between gap-4 text-right text-base font-semibold text-[#29182B]"
              >
                <span>{faq.question}</span>
                <ChevronDown
                  className={`h-5 w-5 shrink-0 text-[#C5A059] transition-transform duration-200 ${
                    isOpen ? 'rotate-180' : ''
                  }`}
                />
              </button>
              {isOpen && (
                <p className="mt-3 text-sm leading-[1.9] text-[#595456]">{faq.answer}</p>
              )}
            </div>
          );
        })}
      </div>

      <div className="mt-12 rounded-2xl border border-[#EAEAEA] bg-[#FFFFFF] p-8 text-center">
        <h2 className="text-lg font-semibold text-[#29182B]">لديك سؤال آخر؟</h2>
        <p className="mt-1.5 text-sm text-[#595456]">يسعدنا الرد عليك مباشرة ومساعدتك في اختيار الأنسب.</p>
        <a
          href={whatsappLink}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-5 inline-flex items-center justify-center gap-2 rounded-lg bg-[#29182B] px-6 py-2.5 text-sm font-semibold text-white hover:bg-[#3C253F]"
        >
          <MessageCircle className="h-4 w-4 shrink-0 text-[#E0C58A]" strokeWidth={1.8} />
          <span>تواصل عبر واتساب</span>
        </a>
      </div>
    </div>
  );
}
