/**
 * Lightweight GET request deduplication, TTL caching, and AbortController helper.
 *
 * Security invariant:
 * - NEVER caches private, user-specific, cart, order, payment, auth, or admin endpoints.
 */

interface CacheEntry {
  data: unknown;
  expiresAt: number;
}

const responseCache = new Map<string, CacheEntry>();
const inFlightRequests = new Map<string, Promise<unknown>>();

const PRIVATE_PREFIXES = [
  '/api/me',
  '/api/orders',
  '/api/admin',
  '/api/workspace',
  '/api/pos',
  '/api/finance',
  '/api/inventory',
  '/api/production',
  '/api/payments',
  '/api/auth',
];

function isCacheablePublicUrl(url: string): boolean {
  const path = url.split('?')[0];
  return !PRIVATE_PREFIXES.some((prefix) => path.startsWith(prefix));
}

export interface FetchJsonOptions {
  ttlMs?: number;
  signal?: AbortSignal;
  forceRefresh?: boolean;
}

export async function fetchPublicJson<T>(url: string, options: FetchJsonOptions = {}): Promise<T> {
  const ttlMs = options.ttlMs ?? 60_000;
  const cacheable = isCacheablePublicUrl(url) && ttlMs > 0;

  if (cacheable && !options.forceRefresh) {
    const hit = responseCache.get(url);
    if (hit && hit.expiresAt > Date.now()) {
      return hit.data as T;
    }
  }

  // Deduplicate concurrent identical GET requests (when caller does not attach custom AbortSignal)
  if (cacheable && !options.signal && !options.forceRefresh) {
    const existing = inFlightRequests.get(url);
    if (existing) {
      return existing as Promise<T>;
    }
  }

  const reqPromise = fetch(url, { signal: options.signal }).then(async (res) => {
    if (!res.ok) {
      const err = new Error(`HTTP ${res.status} on ${url}`) as Error & { status?: number };
      err.status = res.status;
      throw err;
    }
    const json = (await res.json()) as T;
    if (cacheable) {
      if (responseCache.size > 120) {
        const oldestKey = responseCache.keys().next().value;
        if (oldestKey) responseCache.delete(oldestKey);
      }
      responseCache.set(url, { data: json, expiresAt: Date.now() + ttlMs });
    }
    return json;
  });

  if (cacheable && !options.signal) {
    inFlightRequests.set(url, reqPromise);
    reqPromise.finally(() => {
      inFlightRequests.delete(url);
    });
  }

  return reqPromise;
}

export function clearPublicApiCache(prefix?: string): void {
  if (!prefix) {
    responseCache.clear();
    return;
  }
  for (const key of responseCache.keys()) {
    if (key.startsWith(prefix)) responseCache.delete(key);
  }
}

export function getPublicApiCacheSize(): number {
  return responseCache.size;
}
