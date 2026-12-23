import React, { useEffect, useState } from 'react';
import { Lock, RotateCcw, Upload } from 'lucide-react';
import { ConfirmDialog } from '../ConfirmDialog';
import { SafeImage } from '../SafeImage';
import { useStore } from '../../context/StoreContext';
import { apiClient } from '../../services/apiClient';

interface AdminContentProps {
  onOpenSecurity?: () => void;
}

export function AdminContent({ onOpenSecurity }: AdminContentProps) {
  const {
    siteContent,
    updateSiteContent,
    products,
    updateProduct,
    resetDemoData,
    showToast,
  } = useStore();
  const [draft, setDraft] = useState(siteContent);
  const [brandsText, setBrandsText] = useState(siteContent.featuredBrands.join('، '));
  const [confirmResetOpen, setConfirmResetOpen] = useState(false);
  const [heroUploading, setHeroUploading] = useState(false);
  const [heroUploadError, setHeroUploadError] = useState('');
  const [heroPublicId, setHeroPublicId] = useState('');
  const [saving, setSaving] = useState(false);
  const [resetting, setResetting] = useState(false);

  useEffect(() => {
    setDraft(siteContent);
    setBrandsText(siteContent.featuredBrands.join('، '));
  }, [siteContent]);

  const handleHeroImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setHeroUploadError('');
    setHeroPublicId('');
    if (!file.type.startsWith('image/')) {
      const msg = 'يرجى اختيار ملف صورة صالح (JPG, PNG, WEBP, GIF, AVIF).';
      setHeroUploadError(msg);
      showToast(msg, 'rose');
      return;
    }
    if (file.size > 7 * 1024 * 1024) {
      const msg = 'حجم الصورة يتجاوز الحد المسموح به (7 ميجابايت).';
      setHeroUploadError(msg);
      showToast(msg, 'rose');
      return;
    }
    const reader = new FileReader();
    reader.onload = async () => {
      if (typeof reader.result !== 'string') return;
      const dataUrl = reader.result;
      setHeroUploading(true);
      try {
        const uploaded = await apiClient.uploadImage(dataUrl, 'boshrakom/hero');
        const kb = Math.max(1, Math.round((uploaded.sizeBytes || 0) / 1024));
        const dims = uploaded.width && uploaded.height ? `${uploaded.width}×${uploaded.height}` : '';
        setDraft((prev) => ({ ...prev, heroImage: uploaded.url }));
        setHeroPublicId(
          `WebP${dims ? ` · ${dims}` : ''} · ${kb} KB · Cloudinary · ${uploaded.publicId}`
        );
        showToast('تم تحويل صورة الواجهة إلى WebP ورفعها إلى Cloudinary بنجاح', 'gold');
      } catch (err) {
        const msg =
          err instanceof Error ? err.message : 'تعذّر تحويل أو رفع الصورة حالياً.';
        setHeroUploadError(msg);
        showToast(msg, 'rose');
      } finally {
        setHeroUploading(false);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (saving || heroUploading) return;
    const featuredBrands = brandsText
      .split(/[،,]/)
      .map((s) => s.trim())
      .filter(Boolean);
    setSaving(true);
    try {
      await updateSiteContent({ ...draft, featuredBrands });
    } finally {
      setSaving(false);
    }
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
          onClick={() => setConfirmResetOpen(true)}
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
                <span>{heroUploading ? 'جاري الرفع...' : 'تغيير الصورة'}</span>
                <input
                  type="file"
                  accept="image/*"
                  disabled={heroUploading}
                  onChange={handleHeroImageUpload}
                  className="hidden"
                />
              </label>
            </div>
            {heroUploadError && (
              <p
                role="alert"
                className="mt-2 rounded-lg border border-[#F0DFE3] bg-[#FDF7F8] px-3 py-2 text-xs font-medium text-[#8F3D4B]"
              >
                فشل رفع الصورة: {heroUploadError}
              </p>
            )}
            {heroPublicId && !heroUploadError && (
              <p className="mt-2 text-[11px] font-medium text-[#2E6A4A]" dir="ltr">
                {heroPublicId}
              </p>
            )}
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
          disabled={saving || heroUploading}
          className="h-11 rounded-lg bg-[#29182B] px-8 text-sm font-semibold text-white transition-colors hover:bg-[#3C253F] disabled:opacity-60"
        >
          {saving ? 'جاري الحفظ...' : 'حفظ محتوى الموقع'}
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

      {/* Security Settings Link */}
      {onOpenSecurity && (
        <section className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-[#EAEAEA] bg-white p-6">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg border border-[#EAEAEA] bg-white text-[#C5A059]">
              <Lock className="h-4 w-4" />
            </div>
            <div>
              <h3 className="text-base font-semibold text-[#29182B]">الأمان وتغيير كلمة المرور</h3>
              <p className="text-xs text-[#595456]">
                حدّث كلمة مرور المدير وأدر حماية الجلسات من قسم الأمان.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onOpenSecurity}
            className="inline-flex h-10 items-center gap-2 rounded-lg border border-[#EAEAEA] bg-white px-5 text-xs font-semibold text-[#29182B] hover:border-[#C5A059]"
          >
            <span>فتح إعدادات الأمان</span>
          </button>
        </section>
      )}

      <ConfirmDialog
        open={confirmResetOpen}
        title="تأكيد استعادة البيانات الافتراضية"
        description="سيؤدي هذا الإجراء إلى حذف التعديلات الحالية في قاعدة البيانات واستعادة المنتجات والتصنيفات والطلبات الافتراضية. هل تريد المتابعة؟"
        confirmLabel={resetting ? 'جاري الاستعادة...' : 'نعم، استعادة البيانات'}
        cancelLabel="إلغاء"
        onCancel={() => {
          if (!resetting) setConfirmResetOpen(false);
        }}
        onConfirm={async () => {
          if (resetting) return;
          setResetting(true);
          try {
            await resetDemoData();
            setConfirmResetOpen(false);
          } finally {
            setResetting(false);
          }
        }}
      />
    </div>
  );
}
