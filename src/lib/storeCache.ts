import crypto from 'node:crypto';

export type CacheTag = 'products' | 'categories' | 'site-content' | 'storefront';

interface CacheEntry<T> {
  value: T;
  etag: string;
  expiresAt: number;
  cachedAt: number;
}

const DEFAULT_TTL_MS = 5 * 60 * 1000; // 5 minutes safety bound
const entries = new Map<CacheTag, CacheEntry<unknown>>();
const inflightLoads = new Map<CacheTag, Promise<unknown>>();
const tagVersions = new Map<CacheTag, number>([
  ['products', 1],
  ['categories', 1],
  ['site-content', 1],
  ['storefront', 1],
]);

function computeEtag(payload: unknown): string {
  const json = JSON.stringify(payload);
  const digest = crypto.createHash('sha256').update(json).digest('base64url').slice(0, 22);
  return `"${digest}"`;
}

export function getTagVersion(tag: CacheTag): number {
  return tagVersions.get(tag) ?? 1;
}

export function revalidateTag(tag: CacheTag): void {
  entries.delete(tag);
  inflightLoads.delete(tag);
  tagVersions.set(tag, (tagVersions.get(tag) ?? 1) + 1);

  if (tag !== 'storefront') {
    entries.delete('storefront');
    inflightLoads.delete('storefront');
    tagVersions.set('storefront', (tagVersions.get('storefront') ?? 1) + 1);
  }
}

export function revalidateTags(tags: CacheTag[]): void {
  for (const tag of tags) {
    revalidateTag(tag);
  }
}

export function revalidatePath(path: string): void {
  const normalized = path.trim().toLowerCase();
  if (normalized === '/' || normalized === '/api/storefront' || normalized === '/products') {
    revalidateTags(['products', 'categories', 'site-content']);
  } else if (normalized.startsWith('/api/products')) {
    revalidateTag('products');
  } else if (normalized.startsWith('/api/categories')) {
    revalidateTag('categories');
  } else if (normalized.startsWith('/api/site-content')) {
    revalidateTag('site-content');
  } else {
    revalidateTags(['products', 'categories', 'site-content']);
  }
}

export async function getCachedByTag<T>(
  tag: CacheTag,
  loader: () => Promise<T>,
  ttlMs = DEFAULT_TTL_MS
): Promise<{ data: T; etag: string; cacheStatus: 'HIT' | 'MISS' | 'BYPASS' }> {
  const startVersion = getTagVersion(tag);
  const now = Date.now();

  try {
    const existing = entries.get(tag) as CacheEntry<T> | undefined;
    if (existing && existing.expiresAt > now) {
      return { data: existing.value, etag: existing.etag, cacheStatus: 'HIT' };
    }

    const pending = inflightLoads.get(tag) as Promise<{ data: T; etag: string }> | undefined;
    if (pending) {
      const resolved = await pending;
      return { data: resolved.data, etag: resolved.etag, cacheStatus: 'HIT' };
    }

    const loadPromise = (async () => {
      const fresh = await loader();
      const etag = computeEtag(fresh);
      // Only commit to cache if no invalidation occurred while DB query was in flight
      if (getTagVersion(tag) === startVersion) {
        entries.set(tag, {
          value: fresh,
          etag,
          expiresAt: Date.now() + ttlMs,
          cachedAt: Date.now(),
        });
      }
      return { data: fresh, etag };
    })();

    inflightLoads.set(tag, loadPromise);
    try {
      const result = await loadPromise;
      return { data: result.data, etag: result.etag, cacheStatus: 'MISS' };
    } finally {
      if (inflightLoads.get(tag) === loadPromise) {
        inflightLoads.delete(tag);
      }
    }
  } catch (cacheErr) {
    // Fallback strictly to direct database read if cache layer encounters any unexpected issue
    console.warn(`[StoreCache:${tag}] Fallback to direct DB query:`, cacheErr instanceof Error ? cacheErr.message : 'Error');
    const fresh = await loader();
    return { data: fresh, etag: computeEtag(fresh), cacheStatus: 'BYPASS' };
  }
}

export function getStoreCacheStats() {
  const now = Date.now();
  const activeTags: string[] = [];
  for (const [k, v] of entries.entries()) {
    if (v.expiresAt > now) activeTags.push(k);
  }
  return {
    activeTags,
    inflightCount: inflightLoads.size,
  };
}
