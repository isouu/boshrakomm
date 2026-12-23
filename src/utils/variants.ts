import type { Product, ProductVariant } from '../types/store';

export function getVariantOptions(product: Product): ProductVariant[] {
  return Array.isArray(product.variantOptions) ? product.variantOptions : [];
}

export function hasRichVariants(product: Product): boolean {
  return getVariantOptions(product).length > 0;
}

export function findVariantByName(
  product: Product,
  variantName?: string
): ProductVariant | undefined {
  const options = getVariantOptions(product);
  if (options.length === 0) return undefined;
  const trimmed = (variantName || '').trim();
  if (!trimmed) return options[0];
  return options.find((v) => v.name === trimmed) ?? options[0];
}

export function getEffectiveUnitPrice(product: Product, variantName?: string): number {
  const variant = findVariantByName(product, variantName);
  if (variant && typeof variant.price === 'number' && Number.isFinite(variant.price) && variant.price > 0) {
    return variant.price;
  }
  return product.price;
}

export function getEffectiveImage(product: Product, variantName?: string): string {
  const variant = findVariantByName(product, variantName);
  if (variant && variant.image && variant.image.trim()) {
    return variant.image.trim();
  }
  return product.image;
}

export function getEffectiveStock(product: Product, variantName?: string): number | null {
  const variant = findVariantByName(product, variantName);
  if (!variant) return null;
  return Math.max(0, Math.floor(variant.stock));
}

export function isVariantAvailable(product: Product, variantName?: string): boolean {
  const options = getVariantOptions(product);
  if (options.length > 0) {
    const variant = findVariantByName(product, variantName);
    return Boolean(variant && variant.stock > 0);
  }
  return product.inStock;
}

export function isProductOrderable(product: Product): boolean {
  const options = getVariantOptions(product);
  if (options.length > 0) {
    return options.some((v) => v.stock > 0);
  }
  return product.inStock;
}

export function getPriceRange(product: Product): { min: number; max: number } {
  const options = getVariantOptions(product);
  if (options.length === 0) {
    return { min: product.price, max: product.price };
  }
  const prices = options.map((v) =>
    typeof v.price === 'number' && Number.isFinite(v.price) && v.price > 0 ? v.price : product.price
  );
  return {
    min: Math.min(...prices),
    max: Math.max(...prices),
  };
}

export function getFirstAvailableVariantName(product: Product): string {
  const options = getVariantOptions(product);
  if (options.length > 0) {
    const inStockVariant = options.find((v) => v.stock > 0);
    return (inStockVariant ?? options[0]).name;
  }
  return product.variants?.[0] || 'قياسي';
}
