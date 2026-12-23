import type { Product } from '../types/store';

export const DEMO_DOVE_PRODUCT_ID = 'prod-demo-dove-deodorant';
export const DEMO_DOVE_SEED_FLAG_ID = 'demo_seed_dove_v1';

export const demoDoveProduct: Product = {
  id: DEMO_DOVE_PRODUCT_ID,
  name: 'مزيل عرق دوف (بيانات تجريبية)',
  slug: 'dove-deodorant-demo',
  shortDescription: 'منتج تجريبي لاستعراض ميزة اختيار الروائح وتحديث الصورة والمخزون لكل خيار.',
  description:
    'نموذج تجريبي (Demo) لعرض ميزة المتغيرات المتعددة في المتجر. اختر الرائحة المناسبة ليتحدّث تلقائياً مظهر العبوة والسعر وحالة التوفر لكل رائحة على حدة. جميع الأسعار والكميات المعروضة هنا قيم تجريبية قابلة للتعديل أو الحذف من لوحة الإدارة.',
  price: 12000,
  categoryId: 'cat-skincare',
  brand: 'Dove',
  image: '/src/assets/images/dove_original_demo.webp',
  variants: ['Original', 'Cucumber & Green Tea', 'Pomegranate', 'Pear & Aloe Vera'],
  variantOptions: [
    {
      id: 'var-dove-original',
      name: 'Original',
      image: '/src/assets/images/dove_original_demo.webp',
      stock: 15,
      sortOrder: 0,
    },
    {
      id: 'var-dove-cucumber',
      name: 'Cucumber & Green Tea',
      image: '/src/assets/images/dove_cucumber_demo.webp',
      stock: 8,
      price: 12500,
      sortOrder: 1,
    },
    {
      id: 'var-dove-pomegranate',
      name: 'Pomegranate',
      image: '/src/assets/images/dove_pomegranate_demo.webp',
      stock: 5,
      price: 13000,
      sortOrder: 2,
    },
    {
      id: 'var-dove-pear',
      name: 'Pear & Aloe Vera',
      image: '/src/assets/images/dove_pear_demo.webp',
      stock: 3,
      price: 12500,
      sortOrder: 3,
    },
  ],
  inStock: true,
  isBestSeller: false,
  isNew: true,
  isFeatured: true,
  isDemo: true,
  notes: ['Original', 'Cucumber & Green Tea', 'Pomegranate', 'Pear & Aloe Vera'],
  createdAt: '2026-12-23',
};
