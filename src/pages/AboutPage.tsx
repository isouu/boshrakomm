import { ArrowLeft } from 'lucide-react';
import { SafeImage } from '../components/SafeImage';
import { useStore } from '../context/StoreContext';

export function AboutPage() {
  const { siteContent, navigate } = useStore();

  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8 lg:py-20">
      <div className="grid items-center gap-12 lg:grid-cols-12">
        <div className="lg:col-span-6">
          <p className="text-xs font-semibold text-[#C5A059]">قصتنا</p>
          <h1 className="mt-3 text-3xl font-semibold leading-snug text-[#29182B] sm:text-4xl">
            {siteContent.aboutStoryTitle}
          </h1>
          <p className="mt-5 text-base leading-[1.95] text-[#1E1B1C]">
            {siteContent.aboutStoryBody}
          </p>
          <p className="mt-4 text-sm leading-[1.9] text-[#595456]">
            نركز على تقديم صور واضحة تعكس المنتج الحقيقي، أوصاف مختصرة تساعدك على اتخاذ القرار
            بسهولة، ومسار طلب سريع لا يحتاج إلى خطوات معقدة أو خبرة تقنية مسبقة.
          </p>
          <button
            type="button"
            onClick={() => navigate({ name: 'products', filter: 'all' })}
            className="mt-8 inline-flex h-11 items-center gap-2 rounded-lg bg-[#29182B] px-6 text-sm font-semibold text-white transition-colors hover:bg-[#3C253F]"
          >
            <span>اكتشف المجموعة</span>
            <ArrowLeft className="h-4 w-4" />
          </button>
        </div>

        <div className="lg:col-span-6">
          <div className="aspect-[4/3] overflow-hidden rounded-2xl bg-[#FFFFFF]">
            <SafeImage
              src={siteContent.heroImage}
              alt={siteContent.brandName}
              className="h-full w-full object-cover"
            />
          </div>
        </div>
      </div>

      <div className="mt-20 grid gap-8 border-t border-[#EAEAEA] pt-14 md:grid-cols-3">
        <div>
          <span className="font-display text-sm text-[#C5A059]">01</span>
          <h2 className="mt-2 text-lg font-semibold text-[#29182B]">جودة منتقاة بعناية</h2>
          <p className="mt-2 text-sm leading-relaxed text-[#595456]">
            كل منتج يُختار بناءً على نقاء مكوناته وثباته وأناقة تفاصيله اليومية.
          </p>
        </div>
        <div>
          <span className="font-display text-sm text-[#C5A059]">02</span>
          <h2 className="mt-2 text-lg font-semibold text-[#29182B]">بساطة وسهولة التسوق</h2>
          <p className="mt-2 text-sm leading-relaxed text-[#595456]">
            واجهة عربية واضحة وخالية من الازدحام لتصل إلى منتجك المفضل في ثوانٍ.
          </p>
        </div>
        <div>
          <span className="font-display text-sm text-[#C5A059]">03</span>
          <h2 className="mt-2 text-lg font-semibold text-[#29182B]">تواصل مباشر وودود</h2>
          <p className="mt-2 text-sm leading-relaxed text-[#595456]">
            نبقى قريبين منك عبر الهاتف وWhatsApp للإجابة عن أي سؤال قبل أو بعد الطلب.
          </p>
        </div>
      </div>
    </div>
  );
}
