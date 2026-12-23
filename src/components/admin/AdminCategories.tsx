import React, { useState } from 'react';
import { Pencil, Plus, Trash2, Upload, X } from 'lucide-react';
import { SafeImage } from '../SafeImage';
import { useStore } from '../../context/StoreContext';
import { IMG_ROSE } from '../../data/mockData';
import type { Category } from '../../types/store';
import { createSlug } from '../../utils/format';

export function AdminCategories() {
  const { categories, products, addCategory, updateCategory, deleteCategory, showToast } =
    useStore();

  const [formOpen, setFormOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [name, setName] = useState('');
  const [englishName, setEnglishName] = useState('');
  const [description, setDescription] = useState('');
  const [image, setImage] = useState(IMG_ROSE);

  const openCreate = () => {
    setEditingId(null);
    setName('');
    setEnglishName('');
    setDescription('');
    setImage(IMG_ROSE);
    setFormOpen(true);
  };

  const openEdit = (cat: Category) => {
    setEditingId(cat.id);
    setName(cat.name);
    setEnglishName(cat.englishName);
    setDescription(cat.description);
    setImage(cat.image);
    setFormOpen(true);
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !file.type.startsWith('image/')) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') setImage(reader.result);
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      showToast('يرجى إدخال اسم التصنيف', 'rose');
      return;
    }
    const payload = {
      name: name.trim(),
      englishName: englishName.trim() || 'Collection',
      slug: createSlug(englishName || name),
      description: description.trim() || name.trim(),
      image: image.trim() || IMG_ROSE,
    };
    if (editingId) updateCategory(editingId, payload);
    else addCategory(payload);
    setFormOpen(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-semibold text-[#29182B]">إدارة التصنيفات</h2>
          <p className="mt-1 text-sm text-[#595456]">إضافة وتعديل وحذف أقسام المتجر الرئيسية.</p>
        </div>
        <button
          type="button"
          onClick={openCreate}
          className="inline-flex h-10 items-center gap-2 rounded-lg bg-[#29182B] px-5 text-sm font-semibold text-white hover:bg-[#3C253F]"
        >
          <Plus className="h-4 w-4" />
          <span>إضافة تصنيف</span>
        </button>
      </div>

      {formOpen && (
        <form
          onSubmit={handleSubmit}
          className="space-y-4 rounded-xl border border-[#C5A059]/60 bg-[#FFFFFF] p-6"
        >
          <div className="flex items-center justify-between border-b border-[#EAEAEA] pb-3">
            <h3 className="text-base font-semibold text-[#29182B]">
              {editingId ? 'تعديل التصنيف' : 'تصنيف جديد'}
            </h3>
            <button
              type="button"
              onClick={() => setFormOpen(false)}
              className="rounded-lg p-1.5 text-[#595456] hover:bg-white"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="block">
              <span className="text-xs font-semibold text-[#29182B]">الاسم بالعربية *</span>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="mt-1.5 h-10 w-full rounded-lg border border-[#EAEAEA] bg-white px-3 text-sm focus:border-[#C5A059] focus:outline-none"
              />
            </label>
            <label className="block">
              <span className="text-xs font-semibold text-[#29182B]">الاسم بالإنجليزية</span>
              <input
                type="text"
                dir="ltr"
                value={englishName}
                onChange={(e) => setEnglishName(e.target.value)}
                className="mt-1.5 h-10 w-full rounded-lg border border-[#EAEAEA] bg-white px-3 text-sm focus:border-[#C5A059] focus:outline-none"
              />
            </label>
          </div>
          <label className="block">
            <span className="text-xs font-semibold text-[#29182B]">الوصف المختصر</span>
            <input
              type="text"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="mt-1.5 h-10 w-full rounded-lg border border-[#EAEAEA] bg-white px-3 text-sm focus:border-[#C5A059] focus:outline-none"
            />
          </label>
          <div className="flex items-center gap-3">
            <div className="h-14 w-16 overflow-hidden rounded-lg border border-[#EAEAEA] bg-white">
              <SafeImage src={image} alt="صورة التصنيف" className="h-full w-full object-cover" />
            </div>
            <label className="inline-flex h-10 cursor-pointer items-center gap-2 rounded-lg border border-[#EAEAEA] bg-white px-4 text-xs font-medium text-[#29182B] hover:border-[#C5A059]">
              <Upload className="h-3.5 w-3.5 text-[#C5A059]" />
              <span>رفع صورة</span>
              <input type="file" accept="image/*" onChange={handleImageUpload} className="hidden" />
            </label>
          </div>
          <div className="flex items-center gap-3 pt-2">
            <button
              type="submit"
              className="rounded-lg bg-[#29182B] px-6 py-2.5 text-sm font-semibold text-white hover:bg-[#3C253F]"
            >
              {editingId ? 'حفظ التعديلات' : 'إضافة التصنيف'}
            </button>
            <button
              type="button"
              onClick={() => setFormOpen(false)}
              className="rounded-lg border border-[#EAEAEA] bg-white px-5 py-2.5 text-sm text-[#595456]"
            >
              إلغاء
            </button>
          </div>
        </form>
      )}

      <div className="grid gap-5 sm:grid-cols-2">
        {categories.map((cat) => {
          const count = products.filter((p) => p.categoryId === cat.id).length;
          return (
            <div
              key={cat.id}
              className="flex items-center gap-4 rounded-xl border border-[#EAEAEA] bg-white p-4"
            >
              <div className="h-20 w-24 shrink-0 overflow-hidden rounded-lg bg-[#FFFFFF]">
                <SafeImage src={cat.image} alt={cat.name} className="h-full w-full object-cover" />
              </div>
              <div className="min-w-0 flex-1">
                <p className="font-semibold text-[#29182B]">{cat.name}</p>
                <p className="text-xs text-[#595456]" dir="ltr">
                  {cat.englishName}
                </p>
                <p className="mt-1 text-xs text-[#595456] tabular-nums">{count} منتج</p>
              </div>
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => openEdit(cat)}
                  aria-label={`تعديل ${cat.name}`}
                  className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-[#1E1B1C] hover:bg-[#FFFFFF]"
                >
                  <Pencil className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => deleteCategory(cat.id)}
                  aria-label={`حذف ${cat.name}`}
                  className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-[#595456] hover:bg-[#FFFFFF] hover:text-[#9E4554]"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
