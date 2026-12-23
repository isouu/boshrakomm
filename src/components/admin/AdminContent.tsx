import React, { useEffect, useState } from 'react';
import { RotateCcw, Upload } from 'lucide-react';
import { SafeImage } from '../SafeImage';
import { useStore } from '../../context/StoreContext';

export function AdminContent() {
  const { siteContent, updateSiteContent, products, updateProduct, resetDemoData } = useStore();
  const [draft, setDraft] = useState(siteContent);
  const [brandsText, setBrandsText] = useState(siteContent.featuredBrands.join('، '));

  useEffect(() => {
    setDraft(siteContent);
    setBrandsText(siteContent.featuredBrands.join('، '));
  }, [siteContent]);

  const handleHeroImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !file.type.startsWith('image/')) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setDraft((prev) => ({ ...prev, heroImage: reader.result as string }));
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    const featuredBrands = brandsText
      .split(/[،,]/)
      .map((s) => s.trim())
      .filter(Boolean);
    updateSiteContent({ ...draft, featuredBrands });
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-semibold text-[#29182B]">إدارة محتوى الموقع</h2>
          <p className="mt-1 text-sm text-[#595456]">
            تعديل نصوص وصور الواجهة الرئيسية ومعلومات التواصل والعلامات التجارية.
          </p>
        </div>
        <button
          type="button"
          onClick={() => {
            resetDemoData();
          }}
          className="inline-flex h-10 items-center gap-2 rounded-lg border border-[#EAEAEA] bg-white px-4 text-xs font-medium text-[#595456] hover:border-[#9E4554] hover:text-[#9E4554]"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          <span>استعادة البيانات الافتراضية</span>
        </button>
      </div>

      <form onSubmit={handleSave} className="space-y-8">
        {/* Hero Settings */}
        <section className="space-y-4 rounded-xl border border-[#EAEAEA] bg-white p-6">
          <h3 className="border-b border-[#EAEAEA] pb-3 text-base font-semibold text-[#29182B]">
            الواجهة الرئيسية (Hero)
          </h3>

          <div className="grid gap-4 md:grid-cols-2">
            <label className="block">
              <span className="text-xs font-semibold text-[#29182B]">النص الصغير أعلى العنوان</span>
              <input
                type="text"
                value={draft.heroEyebrow}
                onChange={(e) => setDraft((p) => ({ ...p, heroEyebrow: e.target.value }))}
                className="mt-1.5 h-10 w-full rounded-lg border border-[#EAEAEA] px-3 text-sm focus:border-[#C5A059] focus:outline-none"
              />
            </label>
            <label className="block">
              <span className="text-xs font-semibold text-[#29182B]">نص زر التسوق</span>
              <input
                type="text"
                value={draft.heroCtaText}
                onChange={(e) => setDraft((p) => ({ ...p, heroCtaText: e.target.value }))}
                className="mt-1.5 h-10 w-full rounded-lg border border-[#EAEAEA] px-3 text-sm focus:border-[#C5A059] focus:outline-none"
              />
            </label>
          </div>

          <label className="block">
            <span className="text-xs font-semibold text-[#29182B]">العنوان الرئيسي</span>
            <input
              type="text"
              value={draft.heroTitle}
              onChange={(e) => setDraft((p) => ({ ...p, heroTitle: e.target.value }))}
              className="mt-1.5 h-10 w-full rounded-lg border border-[#EAEAEA] px-3 text-sm focus:border-[#C5A059] focus:outline-none"
            />
          </label>

          <label className="block">
            <span className="text-xs font-semibold text-[#29182B]">الوصف المختصر</span>
            <textarea
              rows={2}
              value={draft.heroSubtitle}
              onChange={(e) => setDraft((p) => ({ ...p, heroSubtitle: e.target.value }))}
              className="mt-1.5 w-full rounded-lg border border-[#EAEAEA] px-3 py-2 text-sm focus:border-[#C5A059] focus:outline-none"
            />
          </label>

          <div>
            <span className="text-xs font-semibold text-[#29182B]">صورة الواجهة الرئيسية</span>
            <div className="mt-2 flex flex-wrap items-center gap-4">
              <div className="h-24 w-40 overflow-hidden rounded-lg border border-[#EAEAEA] bg-[#FFFFFF]">
                <SafeImage src={draft.heroImage} alt="Hero preview" className="h-full w-full object-cover" />
              </div>
              <label className="inline-flex h-10 cursor-pointer items-center gap-2 rounded-lg border border-[#EAEAEA] bg-[#FFFFFF] px-4 text-xs font-medium text-[#29182B] hover:border-[#C5A059]">
                <Upload className="h-3.5 w-3.5 text-[#C5A059]" />
                <span>تغيير الصورة</span>
                <input type="file" accept="image/*" onChange={handleHeroImageUpload} className="hidden" />
              </label>
            </div>
          </div>
        </section>

        {/* Contact & Brand Info */}
        <section className="space-y-4 rounded-xl border border-[#EAEAEA] bg-white p-6">
          <h3 className="border-b border-[#EAEAEA] pb-3 text-base font-semibold text-[#29182B]">
            معلومات التواصل والعلامات التجارية
          </h3>
          <div className="grid gap-4 md:grid-cols-2">
            <label className="block">
              <span className="text-xs font-semibold text-[#29182B]">رقم الهاتف</span>
              <input
                type="text"
                dir="ltr"
                value={draft.phone}
                onChange={(e) => setDraft((p) => ({ ...p, phone: e.target.value }))}
                className="mt-1.5 h-10 w-full rounded-lg border border-[#EAEAEA] px-3 text-right text-sm tabular-nums focus:border-[#C5A059] focus:outline-none"
              />
            </label>
            <label className="block">
              <span className="text-xs font-semibold text-[#29182B]">رقم WhatsApp (بالأرقام فقط مع الرمز الدولي)</span>
              <input
                type="text"
                dir="ltr"
                value={draft.whatsapp}
                onChange={(e) => setDraft((p) => ({ ...p, whatsapp: e.target.value }))}
                className="mt-1.5 h-10 w-full rounded-lg border border-[#EAEAEA] px-3 text-right text-sm tabular-nums focus:border-[#C5A059] focus:outline-none"
              />
            </label>
            <label className="block">
              <span className="text-xs font-semibold text-[#29182B]">البريد الإلكتروني</span>
              <input
                type="email"
                dir="ltr"
                value={draft.email}
                onChange={(e) => setDraft((p) => ({ ...p, email: e.target.value }))}
                className="mt-1.5 h-10 w-full rounded-lg border border-[#EAEAEA] px-3 text-right text-sm focus:border-[#C5A059] focus:outline-none"
              />
            </label>
            <label className="block">
              <span className="text-xs font-semibold text-[#29182B]">العملة المعروضة</span>
              <input
                type="text"
                value={draft.currency}
                onChange={(e) => setDraft((p) => ({ ...p, currency: e.target.value }))}
                className="mt-1.5 h-10 w-full rounded-lg border border-[#EAEAEA] px-3 text-sm focus:border-[#C5A059] focus:outline-none"
              />
            </label>
          </div>
          <label className="block">
            <span className="text-xs font-semibold text-[#29182B]">العنوان</span>
            <input
              type="text"
              value={draft.address}
              onChange={(e) => setDraft((p) => ({ ...p, address: e.target.value }))}
              className="mt-1.5 h-10 w-full rounded-lg border border-[#EAEAEA] px-3 text-sm focus:border-[#C5A059] focus:outline-none"
            />
          </label>
          <label className="block">
            <span className="text-xs font-semibold text-[#29182B]">أوقات العمل</span>
            <input
              type="text"
              value={draft.workingHours}
              onChange={(e) => setDraft((p) => ({ ...p, workingHours: e.target.value }))}
              className="mt-1.5 h-10 w-full rounded-lg border border-[#EAEAEA] px-3 text-sm focus:border-[#C5A059] focus:outline-none"
            />
          </label>
          <label className="block">
            <span className="text-xs font-semibold text-[#29182B]">العلامات التجارية المعروضة (مفصولة بفاصلة)</span>
            <input
              type="text"
              value={brandsText}
              onChange={(e) => setBrandsText(e.target.value)}
              className="mt-1.5 h-10 w-full rounded-lg border border-[#EAEAEA] px-3 text-sm focus:border-[#C5A059] focus:outline-none"
            />
          </label>
        </section>

        <button
          type="submit"
          className="h-11 rounded-lg bg-[#29182B] px-8 text-sm font-semibold text-white transition-colors hover:bg-[#3C253F]"
        >
          حفظ محتوى الموقع
        </button>
      </form>

      {/* Best Sellers Toggle List */}
      <section className="rounded-xl border border-[#EAEAEA] bg-white p-6">
        <h3 className="border-b border-[#EAEAEA] pb-3 text-base font-semibold text-[#29182B]">
          التحكم في المنتجات المعروضة في قسم الأكثر مبيعاً
        </h3>
        <div className="mt-4 divide-y divide-[#EAEAEA]">
          {products.map((product) => (
            <label
              key={product.id}
              className="flex cursor-pointer items-center justify-between gap-4 py-3 text-sm"
            >
              <span className="font-medium text-[#29182B]">{product.name}</span>
              <input
                type="checkbox"
                checked={product.isBestSeller}
                onChange={(e) => updateProduct(product.id, { isBestSeller: e.target.checked })}
                className="h-4 w-4 accent-[#29182B]"
              />
            </label>
          ))}
        </div>
      </section>
    </div>
  );
}
