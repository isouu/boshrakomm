import type { Category, Product } from '../types/store';
import { initialCategories, initialProducts } from './mockData';

export function getProducts(): Product[] {
  return initialProducts;
}

export function getProductBySlug(slug: string): Product | undefined {
  return initialProducts.find((p) => p.slug === slug);
}

export function getCategories(): Category[] {
  return initialCategories;
}

export function getCategoryBySlug(slug: string): Category | undefined {
  return initialCategories.find((c) => c.slug === slug);
}
