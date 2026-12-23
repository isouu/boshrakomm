/**
 * Normalize Arabic text for forgiving search:
 * - Unify alef forms (أ / إ / آ / ٱ -> ا)
 * - Unify taa marbuta (ة -> ه)
 * - Unify alef maqsura (ى -> ي)
 * - Strip tashkeel / diacritics
 */
export function normalizeArabic(input: string): string {
  if (typeof input !== 'string') return '';
  return input
    .toLowerCase()
    .replace(/[\u064B-\u065F\u0670\u0640]/g, '')
    .replace(/[أإآٱ]/g, 'ا')
    .replace(/ة/g, 'ه')
    .replace(/ى/g, 'ي')
    .replace(/\s+/g, ' ')
    .trim();
}

export function matchesArabicQuery(fields: string[], query: string): boolean {
  const normalizedQuery = normalizeArabic(query);
  if (!normalizedQuery) return true;
  const tokens = normalizedQuery.split(' ').filter(Boolean);
  const safeFields = Array.isArray(fields) ? fields.filter((f) => typeof f === 'string') : [];
  const haystack = normalizeArabic(safeFields.join(' '));
  return tokens.every((token) => haystack.includes(token));
}
