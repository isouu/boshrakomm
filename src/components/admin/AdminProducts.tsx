import React, { useState } from 'react';
import { Pencil, Plus, Trash2, Upload, X } from 'lucide-react';
import { ConfirmDialog } from '../ConfirmDialog';
import { SafeImage } from '../SafeImage';
import { useStore } from '../../context/StoreContext';
import { apiClient } from '../../services/apiClient';
import { IMG_OUD } from '../../data/mockData';
import type { Product, ProductVariant } from '../../types/store';
import { createSlug, formatPrice } from '../../utils/format';
import { getVariantOptions, hasRichVariants } from '../../utils/variants';

interface VariantDraft {
  id: string;
  name: string;
  image: string;
  stock: string;
  price: string;
  uploading?: boolean;
  uploadError?: string;
}

interface ProductFormState {
  name: string;
  shortDescription: string;
  description: string;
  price: string;
  originalPrice: string;
  categoryId: string;
  brand: string;
  image: string;
  variantsText: string;
  notesText: string;
  inStock: boolean;
  isBestSeller: boolean;
  isNew: boolean;
  isFeatured: boolean;
  isDemo: boolean;
  variantDrafts: VariantDraft[];
}

const emptyForm = (defaultCatId: string): ProductFormState => ({
  name: '',
  shortDescription: '',
  description: '',
  price: '',
  originalPrice: '',
  categoryId: defaultCatId,
  brand: '',
  image: IMG_OUD,
  variantsText: '50 مل، 100 مل',
  notesText: '',
  inStock: true,
  isBestSeller: false,
  isNew: true,
  isFeatured: false,
  isDemo: false,
  variantDrafts: [],
});

export function AdminProducts() {
  const { products, categories, addProduct, updateProduct, deleteProduct, siteContent, showToast } =
    useStore();

  const [editingId, setEditingId] = useState<string | null>(null);
  const [formOpen, setFormOpen] = useState(false);
  const [form, setForm] = useState<ProductFormState>(() => emptyForm(categories[0]?.id || ''));
  const [pendingDelete, setPendingDelete] = useState<Product | null>(null);
  const [uploadingImage, setUploadingImage] = useState(false);
  const [uploadError, setUploadError] = useState('');
  const [uploadPublicId, setUploadPublicId] = useState('');
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [formError, setFormError] = useState('');

  const openCreate = () => {
    setEditingId(null);
    setForm(emptyForm(categories[0]?.id || ''));
    setUploadError('');
    setUploadPublicId('');
    setFormError('');
    setFormOpen(true);
  };

  const openEdit = (p: Product) => {
    setEditingId(p.id);
    setForm({
      name: p.name,
      shortDescription: p.shortDescription,
      description: p.description,
      price: String(p.price),
      originalPrice: p.originalPrice ? String(p.originalPrice) : '',
      categoryId: p.categoryId,
      brand: p.brand,
      image: p.image,
      variantsText: p.variants.join('، '),
      notesText: (p.notes || []).join('، '),
      inStock: p.inStock,
      isBestSeller: p.isBestSeller,
      isNew: p.isNew,
      isFeatured: p.isFeatured,
      isDemo: Boolean(p.isDemo),
      variantDrafts: getVariantOptions(p).map((v) => ({
        id: v.id,
        name: v.name,
        image: v.image,
        stock: String(v.stock),
        price: v.price !== undefined && v.price !== null ? String(v.price) : '',
      })),
    });
    setUploadError('');
    setUploadPublicId('');
    setFormError('');
    setFormOpen(true);
  };

  const addVariantDraft = () => {
    setForm((prev) => ({
      ...prev,
      variantDrafts: [
        ...prev.variantDrafts,
        {
          id: `var-${Date.now()}-${prev.variantDrafts.length}`,
          name: '',
          image: prev.image || IMG_OUD,
          stock: '10',
          price: '',
        },
      ],
    }));
  };

  const updateVariantDraft = (id: string, patch: Partial<VariantDraft>) => {
    setForm((prev) => ({
      ...prev,
      variantDrafts: prev.variantDrafts.map((v) => (v.id === id ? { ...v, ...patch } : v)),
    }));
  };

  const removeVariantDraft = (id: string) => {
    setForm((prev) => ({
      ...prev,
      variantDrafts: prev.variantDrafts.filter((v) => v.id !== id),
    }));
  };

  const handleVariantImageUpload = (variantId: string, e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      updateVariantDraft(variantId, {
        uploadError: 'يرجى اختيار ملف صورة صالح (JPG, PNG, WEBP, GIF, AVIF).',
      });
      return;
    }
    if (file.size > 7 * 1024 * 1024) {
      updateVariantDraft(variantId, {
        uploadError: 'حجم الصورة يتجاوز الحد المسموح به (7 ميجابايت).',
      });
      return;
    }
    const reader = new FileReader();
    reader.onload = async () => {
      if (typeof reader.result !== 'string') return;
      updateVariantDraft(variantId, { uploading: true, uploadError: '' });
      try {
        const uploaded = await apiClient.uploadImage(reader.result, 'boshrakom/products');
        updateVariantDraft(variantId, {
          image: uploaded.url,
          uploading: false,
          uploadError: '',
        });
        showToast('تم تحويل صورة المتغير إلى WebP ورفعها إلى Cloudinary', 'gold');
      } catch (err) {
        const msg = err instanceof Error ? err.message : 'تعذّر رفع صورة المتغير.';
        updateVariantDraft(variantId, { uploading: false, uploadError: msg });
        showToast(msg, 'rose');
      }
    };
    reader.readAsDataURL(file);
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setUploadError('');
    setUploadPublicId('');
    if (!file.type.startsWith('image/')) {
      const msg = 'يرجى اختيار ملف صورة صالح (JPG, PNG, WEBP, GIF, AVIF).';
      setUploadError(msg);
      showToast(msg, 'rose');
      return;
    }
    if (file.size > 7 * 1024 * 1024) {
      const msg = 'حجم الصورة يتجاوز الحد المسموح به (7 ميجابايت).';
      setUploadError(msg);
      showToast(msg, 'rose');
      return;
    }
    const reader = new FileReader();
    reader.onerror = () => {
      const msg = 'تعذّر قراءة ملف الصورة من جهازك.';
      setUploadError(msg);
      showToast(msg, 'rose');
    };
    reader.onload = async () => {
      if (typeof reader.result !== 'string') return;
      const dataUrl = reader.result;
      setUploadingImage(true);
      try {
        const uploaded = await apiClient.uploadImage(dataUrl, 'boshrakom/products');
        const kb = Math.max(1, Math.round((uploaded.sizeBytes || 0) / 1024));
        const dims = uploaded.width && uploaded.height ? `${uploaded.width}×${uploaded.height}` : '';
        setForm((prev) => ({ ...prev, image: uploaded.url }));
        setUploadPublicId(
          `WebP${dims ? ` · ${dims}` : ''} · ${kb} KB · Cloudinary · ${uploaded.publicId}`
        );
        showToast('تم تحويل الصورة إلى WebP ورفعها إلى Cloudinary بنجاح', 'gold');
      } catch (err) {
        const msg =
          err instanceof Error ? err.message : 'تعذّر تحويل أو رفع الصورة حالياً.';
        setUploadError(msg);
        showToast(msg, 'rose');
      } finally {
        setUploadingImage(false);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (saving) return;
    setFormError('');
    const numericPrice = Number(form.price);
    const numericOriginal = form.originalPrice ? Number(form.originalPrice) : undefined;
    if (uploadingImage || form.variantDrafts.some((v) => v.uploading)) {
      const msg = 'انتظر حتى يكتمل تحويل الصورة ورفعها.';
      setFormError(msg);
      showToast(msg, 'rose');
      return;
    }
    if (form.image.trim().startsWith('data:')) {
      const msg = 'يجب رفع الصورة أولاً قبل الحفظ.';
      setUploadError(msg);
      setFormError(msg);
      showToast(msg, 'rose');
      return;
    }
    if (!form.name.trim() || !Number.isFinite(numericPrice) || numericPrice <= 0) {
      const msg = 'يرجى إدخال اسم المنتج وسعر صحيح أكبر من صفر.';
      setFormError(msg);
      showToast(msg, 'rose');
      return;
    }
    if (numericOriginal !== undefined && (!Number.isFinite(numericOriginal) || numericOriginal <= numericPrice)) {
      const msg = 'يجب أن يكون السعر قبل الخصم أكبر من السعر الحالي، أو اتركه فارغاً.';
      setFormError(msg);
      showToast(msg, 'rose');
      return;
    }

    // Validate rich variant drafts when added
    const cleanVariantOptions: ProductVariant[] = [];
    const seenNames = new Set<string>();
    for (let i = 0; i < form.variantDrafts.length; i++) {
      const draft = form.variantDrafts[i];
      const vName = draft.name.trim();
      if (!vName) {
        showToast('يرجى إدخال اسم لكل متغير أو حذف الصف الفارغ', 'rose');
        return;
      }
      const lower = vName.toLowerCase();
      if (seenNames.has(lower)) {
        showToast(`اسم المتغير «${vName}» مكرر`, 'rose');
        return;
      }
      seenNames.add(lower);
      const stockNum = Number(draft.stock);
      if (!Number.isFinite(stockNum) || stockNum < 0) {
        showToast(`كمية المخزون للمتغير «${vName}» غير صالحة`, 'rose');
        return;
      }
      let optionalPrice: number | undefined;
      if (draft.price.trim()) {
        const parsed = Number(draft.price);
        if (!Number.isFinite(parsed) || parsed <= 0) {
          showToast(`سعر المتغير «${vName}» يجب أن يكون أكبر من صفر`, 'rose');
          return;
        }
        optionalPrice = parsed;
      }
      if (draft.image.trim().startsWith('data:')) {
        showToast(`يرجى انتظار رفع صورة المتغير «${vName}»`, 'rose');
        return;
      }
      cleanVariantOptions.push({
        id: draft.id,
        name: vName,
        image: draft.image.trim() || form.image.trim() || IMG_OUD,
        stock: Math.floor(stockNum),
        ...(optionalPrice !== undefined ? { price: optionalPrice } : {}),
        sortOrder: i,
      });
    }

    const variants = form.variantsText
      .split(/[،,]/)
      .map((s) => s.trim())
      .filter(Boolean);
    const notes = form.notesText
      .split(/[،,]/)
      .map((s) => s.trim())
      .filter(Boolean);

    const hasRich = cleanVariantOptions.length > 0;
    const payload = {
      name: form.name.trim(),
      slug: createSlug(form.name),
      shortDescription: form.shortDescription.trim() || form.name.trim(),
      description: form.description.trim() || form.shortDescription.trim() || form.name.trim(),
      price: numericPrice,
      originalPrice: numericOriginal && numericOriginal > numericPrice ? numericOriginal : undefined,
      categoryId: form.categoryId,
      brand: form.brand.trim() || 'BOSHRakom Privé',
      image: form.image.trim() || IMG_OUD,
      variants: hasRich
        ? cleanVariantOptions.map((v) => v.name)
        : variants.length > 0
        ? variants
        : ['قياسي'],
      variantOptions: cleanVariantOptions,
      notes: notes.length > 0 ? notes : undefined,
      inStock: hasRich ? cleanVariantOptions.some((v) => v.stock > 0) : form.inStock,
      isBestSeller: form.isBestSeller,
      isNew: form.isNew,
      isFeatured: form.isFeatured,
      isDemo: form.isDemo,
    };

    setSaving(true);
    try {
      const saved = editingId
        ? await updateProduct(editingId, payload)
        : await addProduct(payload);
      if (saved) {
        setFormOpen(false);
        setEditingId(null);
        setFormError('');
      } else {
        setFormError('تعذّر حفظ بيانات المنتج على الخادم. يرجى المحاولة مجدداً.');
      }
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-semibold text-[#29182B]">إدارة المنتجات</h2>
          <p className="mt-1 text-sm text-[#595456]">
            إضافة وتعديل وحذف المنتجات وتحديث الأسعار والتوفر والصور.
          </p>
        </div>
        <button
          type="button"
          onClick={openCreate}
          className="inline-flex h-10 items-center gap-2 rounded-lg bg-[#29182B] px-5 text-sm font-semibold text-white hover:bg-[#3C253F] whitespace-nowrap"
        >
          <Plus className="h-4 w-4" />
          <span>إضافة منتج جديد</span>
        </button>
      </div>

      {/* Add/Edit Form Panel */}
      {formOpen && (
        <form
          onSubmit={handleSubmit}
          className="space-y-5 rounded-xl border border-[#C5A059]/60 bg-[#FFFFFF] p-6"
        >
          <div className="flex items-center justify-between border-b border-[#EAEAEA] pb-3">
            <h3 className="text-base font-semibold text-[#29182B]">
              {editingId ? 'تعديل بيانات المنتج' : 'إضافة منتج جديد'}
            </h3>
            <button
              type="button"
              onClick={() => setFormOpen(false)}
              className="rounded-lg p-1.5 text-[#595456] hover:bg-white hover:text-[#29182B]"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            <label className="block">
              <span className="text-xs font-semibold text-[#29182B]">اسم المنتج *</span>
              <input
                type="text"
                value={form.name}
                onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
                className="mt-1.5 h-10 w-full rounded-lg border border-[#EAEAEA] bg-white px-3 text-sm focus:border-[#C5A059] focus:outline-none"
              />
            </label>

            <label className="block">
              <span className="text-xs font-semibold text-[#29182B]">العلامة التجارية</span>
              <input
                type="text"
                value={form.brand}
                onChange={(e) => setForm((p) => ({ ...p, brand: e.target.value }))}
                placeholder="مثال: BOSHRakom Privé"
                className="mt-1.5 h-10 w-full rounded-lg border border-[#EAEAEA] bg-white px-3 text-sm focus:border-[#C5A059] focus:outline-none"
              />
            </label>

            <label className="block">
              <span className="text-xs font-semibold text-[#29182B]">السعر ({siteContent.currency}) *</span>
              <input
                type="number"
                min={1}
                step="0.5"
                value={form.price}
                onChange={(e) => setForm((p) => ({ ...p, price: e.target.value }))}
                className="mt-1.5 h-10 w-full rounded-lg border border-[#EAEAEA] bg-white px-3 text-sm tabular-nums focus:border-[#C5A059] focus:outline-none"
              />
            </label>

            <label className="block">
              <span className="text-xs font-semibold text-[#29182B]">السعر قبل الخصم (اختياري)</span>
              <input
                type="number"
                min={0}
                step="0.5"
                value={form.originalPrice}
                onChange={(e) => setForm((p) => ({ ...p, originalPrice: e.target.value }))}
                className="mt-1.5 h-10 w-full rounded-lg border border-[#EAEAEA] bg-white px-3 text-sm tabular-nums focus:border-[#C5A059] focus:outline-none"
              />
            </label>

            <label className="block">
              <span className="text-xs font-semibold text-[#29182B]">التصنيف</span>
              <select
                value={form.categoryId}
                onChange={(e) => setForm((p) => ({ ...p, categoryId: e.target.value }))}
                className="mt-1.5 h-10 w-full rounded-lg border border-[#EAEAEA] bg-white px-3 text-sm focus:border-[#C5A059] focus:outline-none"
              >
                <option value="">— بدون تصنيف —</option>
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </label>

            <label className="block">
              <span className="text-xs font-semibold text-[#29182B]">الأحجام / الخيارات (مفصولة بفاصلة)</span>
              <input
                type="text"
                value={form.variantsText}
                onChange={(e) => setForm((p) => ({ ...p, variantsText: e.target.value }))}
                placeholder="50 مل، 100 مل"
                className="mt-1.5 h-10 w-full rounded-lg border border-[#EAEAEA] bg-white px-3 text-sm focus:border-[#C5A059] focus:outline-none"
              />
            </label>
          </div>

          <label className="block">
            <span className="text-xs font-semibold text-[#29182B]">وصف مختصر</span>
            <input
              type="text"
              value={form.shortDescription}
              onChange={(e) => setForm((p) => ({ ...p, shortDescription: e.target.value }))}
              className="mt-1.5 h-10 w-full rounded-lg border border-[#EAEAEA] bg-white px-3 text-sm focus:border-[#C5A059] focus:outline-none"
            />
          </label>

          <label className="block">
            <span className="text-xs font-semibold text-[#29182B]">وصف تفصيلي</span>
            <textarea
              rows={3}
              value={form.description}
              onChange={(e) => setForm((p) => ({ ...p, description: e.target.value }))}
              className="mt-1.5 w-full rounded-lg border border-[#EAEAEA] bg-white px-3 py-2 text-sm focus:border-[#C5A059] focus:outline-none"
            />
          </label>

          <div className="grid gap-4 md:grid-cols-2">
            <div>
              <span className="text-xs font-semibold text-[#29182B]">صورة المنتج</span>
              <div className="mt-1.5 flex items-center gap-3">
                <div className="h-14 w-16 shrink-0 overflow-hidden rounded-lg border border-[#EAEAEA] bg-white">
                  <SafeImage src={form.image} alt="معاينة الصورة" className="h-full w-full object-cover" />
                </div>
                <label className="inline-flex h-10 cursor-pointer items-center gap-2 rounded-lg border border-[#EAEAEA] bg-white px-4 text-xs font-medium text-[#29182B] hover:border-[#C5A059]">
                  <Upload className="h-3.5 w-3.5 text-[#C5A059]" />
                  <span>{uploadingImage ? 'جاري الرفع...' : 'رفع صورة من الجهاز'}</span>
                  <input
                    type="file"
                    accept="image/*"
                    disabled={uploadingImage}
                    onChange={handleImageUpload}
                    className="hidden"
                  />
                </label>
              </div>
              <input
                type="text"
                dir="ltr"
                value={form.image.startsWith('data:') ? '' : form.image}
                onChange={(e) => {
                  setUploadError('');
                  setForm((p) => ({ ...p, image: e.target.value }));
                }}
                placeholder="أو أدخل رابط الصورة..."
                className="mt-2 h-9 w-full rounded-lg border border-[#EAEAEA] bg-white px-3 text-xs focus:border-[#C5A059] focus:outline-none"
              />
              {uploadError && (
                <p
                  role="alert"
                  className="mt-2 rounded-lg border border-[#F0DFE3] bg-[#FDF7F8] px-3 py-2 text-xs font-medium text-[#8F3D4B]"
                >
                  فشل رفع الصورة: {uploadError}
                </p>
              )}
              {uploadPublicId && !uploadError && (
                <p className="mt-2 text-[11px] font-medium text-[#2E6A4A]" dir="ltr">
                  {uploadPublicId}
                </p>
              )}
            </div>

            <label className="block">
              <span className="text-xs font-semibold text-[#29182B]">المكونات / النفحات (مفصولة بفاصلة)</span>
              <input
                type="text"
                value={form.notesText}
                onChange={(e) => setForm((p) => ({ ...p, notesText: e.target.value }))}
                placeholder="البرغموت، العود، العنبر"
                className="mt-1.5 h-10 w-full rounded-lg border border-[#EAEAEA] bg-white px-3 text-sm focus:border-[#C5A059] focus:outline-none"
              />
            </label>
          </div>

          {/* Rich Product Variants Editor (Scents / Flavors with image, stock, optional price) */}
          <div className="space-y-3 rounded-xl border border-[#EAEAEA] bg-[#FAF8F9]/60 p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h4 className="text-sm font-semibold text-[#29182B]">
                  المتغيرات المتعددة (الروائح / النكهات)
                </h4>
                <p className="text-xs text-[#595456]">
                  اختياري: أضف صورة ومخزون وسعر خاص لكل رائحة. إذا تُركت فارغة يُعرض المنتج بشكل تقليدي.
                </p>
              </div>
              <button
                type="button"
                onClick={addVariantDraft}
                className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-[#C5A059] bg-white px-3.5 text-xs font-semibold text-[#29182B] hover:bg-[#FFFBF2] whitespace-nowrap"
              >
                <Plus className="h-3.5 w-3.5 text-[#C5A059]" />
                <span>إضافة متغير</span>
              </button>
            </div>

            {form.variantDrafts.length === 0 ? (
              <p className="rounded-lg border border-dashed border-[#D8D4D6] bg-white px-4 py-3 text-xs text-[#595456]">
                لا توجد متغيرات مخصّصة بعد. اضغط «إضافة متغير» لإضافة روائح أو نكهات بصورة ومخزون منفصل لكل خيار.
              </p>
            ) : (
              <div className="space-y-3">
                {form.variantDrafts.map((v, idx) => (
                  <div
                    key={v.id}
                    className="grid gap-3 rounded-xl border border-[#EAEAEA] bg-white p-3 sm:grid-cols-12 sm:items-end"
                  >
                    <div className="flex items-center gap-2.5 sm:col-span-3">
                      <div className="h-12 w-14 shrink-0 overflow-hidden rounded-lg border border-[#EAEAEA] bg-[#FAF8F9]">
                        <SafeImage
                          src={v.image || form.image}
                          alt={v.name || `متغير ${idx + 1}`}
                          className="h-full w-full object-cover"
                        />
                      </div>
                      <label className="inline-flex h-9 cursor-pointer items-center gap-1 rounded-lg border border-[#EAEAEA] bg-white px-2.5 text-[11px] font-medium text-[#29182B] hover:border-[#C5A059] whitespace-nowrap">
                        <Upload className="h-3 w-3 text-[#C5A059]" />
                        <span>{v.uploading ? 'جاري...' : 'صورة'}</span>
                        <input
                          type="file"
                          accept="image/*"
                          disabled={Boolean(v.uploading)}
                          onChange={(e) => handleVariantImageUpload(v.id, e)}
                          className="hidden"
                        />
                      </label>
                    </div>

                    <label className="block sm:col-span-3">
                      <span className="text-[11px] font-semibold text-[#29182B]">اسم المتغير *</span>
                      <input
                        type="text"
                        dir="auto"
                        value={v.name}
                        onChange={(e) => updateVariantDraft(v.id, { name: e.target.value })}
                        placeholder="مثال: Original"
                        className="mt-1 h-9 w-full rounded-lg border border-[#EAEAEA] bg-white px-2.5 text-xs focus:border-[#C5A059] focus:outline-none"
                      />
                    </label>

                    <label className="block sm:col-span-2">
                      <span className="text-[11px] font-semibold text-[#29182B]">المخزون *</span>
                      <input
                        type="number"
                        min={0}
                        step={1}
                        value={v.stock}
                        onChange={(e) => updateVariantDraft(v.id, { stock: e.target.value })}
                        className="mt-1 h-9 w-full rounded-lg border border-[#EAEAEA] bg-white px-2.5 text-xs tabular-nums focus:border-[#C5A059] focus:outline-none"
                      />
                    </label>

                    <label className="block sm:col-span-3">
                      <span className="text-[11px] font-semibold text-[#29182B]">
                        سعر خاص (اختياري)
                      </span>
                      <input
                        type="number"
                        min={1}
                        step="0.5"
                        value={v.price}
                        onChange={(e) => updateVariantDraft(v.id, { price: e.target.value })}
                        placeholder={`افتراضي: ${form.price || '—'}`}
                        className="mt-1 h-9 w-full rounded-lg border border-[#EAEAEA] bg-white px-2.5 text-xs tabular-nums focus:border-[#C5A059] focus:outline-none"
                      />
                    </label>

                    <div className="flex justify-end sm:col-span-1">
                      <button
                        type="button"
                        onClick={() => removeVariantDraft(v.id)}
                        aria-label={`حذف المتغير ${v.name || idx + 1}`}
                        className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[#EAEAEA] text-[#595456] hover:border-[#E7B8C0] hover:bg-[#FDF2F4] hover:text-[#9E3A4A]"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>

                    {v.uploadError && (
                      <p className="text-[11px] text-[#8F3D4B] sm:col-span-12">{v.uploadError}</p>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="space-y-2 pt-1">
            <div className="flex flex-wrap gap-6 text-sm">
              <label
                className={`flex items-center gap-2 ${
                  form.variantDrafts.length > 0 ? 'cursor-not-allowed opacity-60' : ''
                }`}
              >
                <input
                  type="checkbox"
                  disabled={form.variantDrafts.length > 0}
                  checked={
                    form.variantDrafts.length > 0
                      ? form.variantDrafts.some((v) => Number(v.stock) > 0)
                      : form.inStock
                  }
                  onChange={(e) => setForm((p) => ({ ...p, inStock: e.target.checked }))}
                  className="h-4 w-4 accent-[#29182B]"
                />
                <span>متوفر للطلب</span>
              </label>
              <label className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={form.isBestSeller}
                  onChange={(e) => setForm((p) => ({ ...p, isBestSeller: e.target.checked }))}
                  className="h-4 w-4 accent-[#29182B]"
                />
                <span>الأكثر مبيعاً</span>
              </label>
              <label className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={form.isNew}
                  onChange={(e) => setForm((p) => ({ ...p, isNew: e.target.checked }))}
                  className="h-4 w-4 accent-[#29182B]"
                />
                <span>منتج جديد</span>
              </label>
              <label className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={form.isFeatured}
                  onChange={(e) => setForm((p) => ({ ...p, isFeatured: e.target.checked }))}
                  className="h-4 w-4 accent-[#29182B]"
                />
                <span>منتج مميز</span>
              </label>
            </div>
            {form.variantDrafts.length > 0 && (
              <p className="text-xs text-[#595456]">
                يُحتسب توفر هذا المنتج تلقائياً بناءً على كميات المخزون في جدول المتغيرات أعلاه.
              </p>
            )}
          </div>

          {formError && (
            <p
              role="alert"
              className="rounded-lg border border-[#F0DFE3] bg-[#FDF7F8] px-3 py-2 text-xs font-medium text-[#8F3D4B]"
            >
              {formError}
            </p>
          )}

          <div className="flex items-center gap-3 pt-2">
            <button
              type="submit"
              disabled={uploadingImage || saving}
              className="rounded-lg bg-[#29182B] px-6 py-2.5 text-sm font-semibold text-white hover:bg-[#3C253F] disabled:opacity-60"
            >
              {uploadingImage
                ? 'جاري رفع الصورة...'
                : saving
                ? 'جاري الحفظ...'
                : editingId
                ? 'حفظ التعديلات'
                : 'إضافة المنتج'}
            </button>
            <button
              type="button"
              onClick={() => setFormOpen(false)}
              disabled={saving}
              className="rounded-lg border border-[#EAEAEA] bg-white px-5 py-2.5 text-sm text-[#595456] hover:text-[#29182B] disabled:opacity-50"
            >
              إلغاء
            </button>
          </div>
        </form>
      )}

      {/* Products Table */}
      <div className="min-w-0 overflow-hidden rounded-xl border border-[#EAEAEA] bg-white">
        <div className="overflow-x-auto pb-1 smooth-scroll">
          <table className="w-full min-w-[740px] text-right text-sm">
            <thead>
              <tr className="border-b border-[#EAEAEA] bg-[#FFFFFF] text-xs font-medium text-[#595456]">
                <th className="px-5 py-3.5 font-medium">المنتج</th>
                <th className="px-5 py-3.5 font-medium">التصنيف</th>
                <th className="px-5 py-3.5 font-medium">السعر</th>
                <th className="px-5 py-3.5 font-medium">التوفر</th>
                <th className="px-5 py-3.5 font-medium">الظهور</th>
                <th className="px-5 py-3.5 text-left font-medium">إجراءات</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EAEAEA]">
              {products.map((p) => {
                const cat = categories.find((c) => c.id === p.categoryId);
                return (
                  <tr key={p.id} className="transition-colors hover:bg-[#FFFFFF]/60">
                    <td className="px-5 py-3.5">
                      <div className="flex items-center gap-3">
                        <div className="h-12 w-14 shrink-0 overflow-hidden rounded-lg bg-[#FFFFFF]">
                          <SafeImage src={p.image} alt={p.name} className="h-full w-full object-cover" />
                        </div>
                        <div>
                          <div className="flex flex-wrap items-center gap-1.5">
                            <p className="font-semibold text-[#29182B]">{p.name}</p>
                            {p.isDemo && (
                              <span className="rounded border border-[#E6D9BE] bg-[#FBF8F1] px-1.5 py-0.5 text-[10px] font-semibold text-[#7A5D24]">
                                تجريبي
                              </span>
                            )}
                          </div>
                          <p className="text-xs text-[#595456]" dir="ltr">
                            {p.brand}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="px-5 py-3.5 text-xs text-[#595456]">
                      {cat ? (
                        cat.name
                      ) : (
                        <span className="inline-block rounded bg-[#FAF3E6] px-2 py-0.5 text-[11px] font-medium text-[#8B6A2B]">
                          بدون تصنيف
                        </span>
                      )}
                    </td>
                    <td className="px-5 py-3.5 tabular-nums">
                      <span className="font-semibold text-[#29182B]">
                        {formatPrice(p.price, siteContent.currency)}
                      </span>
                      {p.originalPrice && (
                        <span className="mr-2 text-xs text-[#595456] line-through">
                          {formatPrice(p.originalPrice, siteContent.currency)}
                        </span>
                      )}
                    </td>
                    <td className="px-5 py-3.5">
                      {hasRichVariants(p) ? (
                        <div className="space-y-0.5">
                          <span
                            className={`block text-xs font-semibold ${
                              p.inStock ? 'text-[#2E6A4A]' : 'text-[#9E4554]'
                            }`}
                          >
                            {p.inStock ? 'متوفر' : 'غير متوفر'}
                          </span>
                          <span className="block text-[11px] text-[#595456] tabular-nums">
                            {getVariantOptions(p).length} خيارات ·{' '}
                            {getVariantOptions(p).reduce((s, v) => s + v.stock, 0)} قطعة
                          </span>
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={() => updateProduct(p.id, { inStock: !p.inStock })}
                          className={`text-xs font-semibold underline-offset-4 hover:underline ${
                            p.inStock ? 'text-[#2E6A4A]' : 'text-[#9E4554]'
                          }`}
                        >
                          {p.inStock ? 'متوفر' : 'غير متوفر'}
                        </button>
                      )}
                    </td>
                    <td className="px-5 py-3.5">
                      <button
                        type="button"
                        onClick={() => updateProduct(p.id, { isBestSeller: !p.isBestSeller })}
                        className={`text-xs font-medium underline-offset-4 hover:underline ${
                          p.isBestSeller ? 'text-[#29182B]' : 'text-[#595456]'
                        }`}
                      >
                        {p.isBestSeller ? 'الأكثر مبيعاً' : 'إبراز كأكثر مبيعاً'}
                      </button>
                    </td>
                    <td className="px-5 py-3.5 text-left">
                      <div className="inline-flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => openEdit(p)}
                          aria-label={`تعديل ${p.name}`}
                          className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-[#1E1B1C] hover:bg-[#FFFFFF] hover:text-[#29182B]"
                        >
                          <Pencil className="h-4 w-4" strokeWidth={1.6} />
                        </button>
                        <button
                          type="button"
                          onClick={() => setPendingDelete(p)}
                          aria-label={`حذف ${p.name}`}
                          className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-[#595456] hover:bg-[#FFFFFF] hover:text-[#9E4554]"
                        >
                          <Trash2 className="h-4 w-4" strokeWidth={1.6} />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      <ConfirmDialog
        open={pendingDelete !== null}
        title="تأكيد حذف المنتج"
        description={
          pendingDelete
            ? `هل أنت متأكد من حذف «${pendingDelete.name}»؟ لا يمكن التراجع عن هذا الإجراء.`
            : ''
        }
        confirmLabel="نعم، حذف"
        cancelLabel="إلغاء"
        loading={deleting}
        loadingLabel="جاري الحذف..."
        onCancel={() => {
          if (!deleting) setPendingDelete(null);
        }}
        onConfirm={async () => {
          if (!pendingDelete || deleting) return;
          setDeleting(true);
          try {
            const ok = await deleteProduct(pendingDelete.id);
            if (ok) setPendingDelete(null);
          } finally {
            setDeleting(false);
          }
        }}
      />
    </div>
  );
}
