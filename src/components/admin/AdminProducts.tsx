import React, { useState } from 'react';
import { Pencil, Plus, Trash2, Upload, X } from 'lucide-react';
import { SafeImage } from '../SafeImage';
import { useStore } from '../../context/StoreContext';
import { IMG_OUD } from '../../data/mockData';
import type { Product } from '../../types/store';
import { createSlug, formatPrice } from '../../utils/format';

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
});

export function AdminProducts() {
  const { products, categories, addProduct, updateProduct, deleteProduct, siteContent, showToast } =
    useStore();

  const [editingId, setEditingId] = useState<string | null>(null);
  const [formOpen, setFormOpen] = useState(false);
  const [form, setForm] = useState<ProductFormState>(() => emptyForm(categories[0]?.id || ''));

  const openCreate = () => {
    setEditingId(null);
    setForm(emptyForm(categories[0]?.id || ''));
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
    });
    setFormOpen(true);
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      showToast('يرجى اختيار ملف صورة صالح', 'rose');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setForm((prev) => ({ ...prev, image: reader.result as string }));
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const numericPrice = Number(form.price);
    const numericOriginal = form.originalPrice ? Number(form.originalPrice) : undefined;
    if (!form.name.trim() || Number.isNaN(numericPrice) || numericPrice <= 0) {
      showToast('يرجى إدخال اسم المنتج وسعر صحيح', 'rose');
      return;
    }

    const variants = form.variantsText
      .split(/[،,]/)
      .map((s) => s.trim())
      .filter(Boolean);
    const notes = form.notesText
      .split(/[،,]/)
      .map((s) => s.trim())
      .filter(Boolean);

    const payload = {
      name: form.name.trim(),
      slug: createSlug(form.name),
      shortDescription: form.shortDescription.trim() || form.name.trim(),
      description: form.description.trim() || form.shortDescription.trim() || form.name.trim(),
      price: numericPrice,
      originalPrice: numericOriginal && numericOriginal > numericPrice ? numericOriginal : undefined,
      categoryId: form.categoryId || categories[0]?.id || '',
      brand: form.brand.trim() || 'BOSHRakom Privé',
      image: form.image.trim() || IMG_OUD,
      variants: variants.length > 0 ? variants : ['قياسي'],
      notes: notes.length > 0 ? notes : undefined,
      inStock: form.inStock,
      isBestSeller: form.isBestSeller,
      isNew: form.isNew,
      isFeatured: form.isFeatured,
    };

    if (editingId) {
      updateProduct(editingId, payload);
    } else {
      addProduct(payload);
    }
    setFormOpen(false);
    setEditingId(null);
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
                  <span>رفع صورة من الجهاز</span>
                  <input type="file" accept="image/*" onChange={handleImageUpload} className="hidden" />
                </label>
              </div>
              <input
                type="text"
                dir="ltr"
                value={form.image.startsWith('data:') ? '' : form.image}
                onChange={(e) => setForm((p) => ({ ...p, image: e.target.value }))}
                placeholder="أو أدخل رابط الصورة..."
                className="mt-2 h-9 w-full rounded-lg border border-[#EAEAEA] bg-white px-3 text-xs focus:border-[#C5A059] focus:outline-none"
              />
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

          <div className="flex flex-wrap gap-6 pt-1 text-sm">
            <label className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={form.inStock}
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

          <div className="flex items-center gap-3 pt-2">
            <button
              type="submit"
              className="rounded-lg bg-[#29182B] px-6 py-2.5 text-sm font-semibold text-white hover:bg-[#3C253F]"
            >
              {editingId ? 'حفظ التعديلات' : 'إضافة المنتج'}
            </button>
            <button
              type="button"
              onClick={() => setFormOpen(false)}
              className="rounded-lg border border-[#EAEAEA] bg-white px-5 py-2.5 text-sm text-[#595456] hover:text-[#29182B]"
            >
              إلغاء
            </button>
          </div>
        </form>
      )}

      {/* Products Table */}
      <div className="overflow-hidden rounded-xl border border-[#EAEAEA] bg-white">
        <div className="overflow-x-auto smooth-scroll">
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
                          <p className="font-semibold text-[#29182B]">{p.name}</p>
                          <p className="text-xs text-[#595456]" dir="ltr">
                            {p.brand}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="px-5 py-3.5 text-xs text-[#595456]">{cat?.name || '—'}</td>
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
                      <button
                        type="button"
                        onClick={() => updateProduct(p.id, { inStock: !p.inStock })}
                        className={`text-xs font-semibold underline-offset-4 hover:underline ${
                          p.inStock ? 'text-[#2E6A4A]' : 'text-[#9E4554]'
                        }`}
                      >
                        {p.inStock ? 'متوفر' : 'غير متوفر'}
                      </button>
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
                          onClick={() => deleteProduct(p.id)}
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
    </div>
  );
}
