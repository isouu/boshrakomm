import { useStore } from '../context/StoreContext';

interface AnnouncementItem {
  text: string;
  lang: 'ar' | 'en';
}

const ANNOUNCEMENT_ITEMS: AnnouncementItem[] = [
  { text: 'اكتشفي مجموعتنا الجديدة', lang: 'ar' },
  { text: 'NEW COLLECTION', lang: 'en' },
  { text: 'عطور مختارة بعناية', lang: 'ar' },
  { text: 'تفاصيل صغيرة تصنع الأناقة', lang: 'ar' },
  { text: 'LUXURY BEAUTY', lang: 'en' },
  { text: 'اختاري ما يعكس شخصيتك', lang: 'ar' },
];

const SEQUENCE_CYCLES = 2;

function MarqueeSequence({ ariaHidden = false }: { ariaHidden?: boolean }) {
  return (
    <div
      aria-hidden={ariaHidden}
      className="flex shrink-0 items-center whitespace-nowrap"
    >
      {Array.from({ length: SEQUENCE_CYCLES }).map((_, cycleIdx) =>
        ANNOUNCEMENT_ITEMS.map((item, itemIdx) => (
          <span
            key={`${cycleIdx}-${itemIdx}`}
            className="inline-flex shrink-0 items-center"
          >
            {item.lang === 'ar' ? (
              <span
                dir="rtl"
                lang="ar"
                className="font-arabic inline-block px-5 py-1 text-[12.5px] font-medium leading-[1.9] text-white sm:px-7 sm:text-[13.5px]"
              >
                {item.text}
              </span>
            ) : (
              <span
                dir="ltr"
                lang="en"
                className="inline-block px-5 py-1 text-[10px] font-medium uppercase leading-[1.6] tracking-[0.22em] text-[#C9A46A] sm:px-7 sm:text-[10.5px]"
              >
                {item.text}
              </span>
            )}
            <span
              aria-hidden="true"
              className="inline-block h-3.5 w-px shrink-0 bg-[#C9A46A]/55"
            />
          </span>
        ))
      )}
    </div>
  );
}

export function OrderNowMarquee() {
  const { navigate, closeAllPanels } = useStore();

  return (
    <div
      dir="ltr"
      className="relative w-full overflow-hidden border-b border-[#C9A46A]/35 bg-[#29182B]"
    >
      {/* Soft edge fades for a seamless luxury editorial ribbon */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 left-0 z-10 w-6 bg-gradient-to-r from-[#29182B] to-transparent sm:w-14"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 right-0 z-10 w-6 bg-gradient-to-l from-[#29182B] to-transparent sm:w-14"
      />

      <a
        href="#/products"
        aria-label="اكتشفي مجموعتنا الجديدة - تصفح جميع المنتجات"
        onClick={(e) => {
          e.preventDefault();
          closeAllPanels();
          navigate({ name: 'products', filter: 'all' });
        }}
        className="flex min-h-[42px] w-full items-center py-1 focus-visible:outline-offset-[-2px] focus-visible:outline-[#C9A46A] sm:min-h-[44px]"
      >
        <div className="marquee-track flex w-max items-center">
          <MarqueeSequence />
          <MarqueeSequence ariaHidden />
        </div>
      </a>
    </div>
  );
}
