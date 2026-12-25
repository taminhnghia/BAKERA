/**
 * Hardened Public GET API Client (SMP09 ULTRA)
 *
 * Security invariants:
 * - EXPLICIT PUBLIC ALLOWLIST ONLY (never denylist). Any route not matched is NEVER cached.
 * - Normalizes URL pathname & sorted query parameters before cache key lookup.
 * - Separates cache keys by authScope so authenticated contexts never share cached data.
 * - Supports TTL, invalidation, AbortController cancellation, concurrent GET deduplication,
 *   safe transient retry, and clean rejection handling.
 */

interface CacheEntry {
  data: unknown;
  expiresAt: number;
}

const responseCache = new Map<string, CacheEntry>();
const inFlightRequests = new Map<string, Promise<unknown>>();

const MAX_CACHE_ENTRIES = 160;

/** Strict allowlist of genuinely public, non-PII GET endpoints eligible for TTL caching. */
const PUBLIC_CACHE_ALLOWLIST: RegExp[] = [
  /^\/api\/health$/,
  /^\/api\/products(\/[a-z0-9-]+)?$/,
  /^\/api\/organizations(\/[a-z0-9-]+)?$/,
  /^\/api\/public\/(taxonomy|services|provinces|catalog|moments|office-combos|cake-templates|promotions|cms\/config)$/,
  /^\/api\/commerce-graph\/product\/[^/]+$/,
  /^\/api\/commerce-graph\/bakery\/[^/]+$/,
  /^\/api\/discovery\/suggest$/,
  /^\/api\/experience\/config$/,
];

export function normalizeApiCachePath(rawUrl: string): { pathname: string; normalizedUrl: string } {
  try {
    const parsed = new URL(rawUrl, 'http://bakera.local');
    const params = Array.from(parsed.searchParams.entries()).sort(([a], [b]) => a.localeCompare(b));
    const qs = new URLSearchParams(params).toString();
    const pathname = parsed.pathname.replace(/\/+$/, '') || '/';
    return {
      pathname,
      normalizedUrl: qs ? `${pathname}?${qs}` : pathname,
    };
  } catch {
    const [pathname] = rawUrl.split('?');
    return { pathname: pathname || '/', normalizedUrl: rawUrl };
  }
}

export function isAllowlistedPublicGet(rawUrl: string): boolean {
  const { pathname } = normalizeApiCachePath(rawUrl);
  return PUBLIC_CACHE_ALLOWLIST.some((pattern) => pattern.test(pathname));
}

export interface FetchJsonOptions {
  ttlMs?: number;
  signal?: AbortSignal;
  forceRefresh?: boolean;
  authScope?: string;
  retries?: number;
}

async function fetchWithRetry(url: string, signal: AbortSignal | undefined, retries: number): Promise<Response> {
  let lastError: unknown;
  for (let attempt = 0; attempt <= retries; attempt++) {
    try {
      const res = await fetch(url, { signal });
      if (res.ok || (res.status < 500 && res.status !== 429) || attempt === retries) {
        return res;
      }
      lastError = new Error(`HTTP ${res.status} on ${url}`);
    } catch (err) {
      if (signal?.aborted) throw err;
      lastError = err;
      if (attempt === retries) throw err;
    }
    await new Promise((r) => setTimeout(r, 180 * (attempt + 1)));
  }
  throw lastError instanceof Error ? lastError : new Error('Network request failed');
}

export async function fetchPublicJson<T>(url: string, options: FetchJsonOptions = {}): Promise<T> {
  const ttlMs = options.ttlMs ?? 60_000;
  const authScope = options.authScope ?? 'anon';
  const { normalizedUrl } = normalizeApiCachePath(url);
  const cacheable = isAllowlistedPublicGet(normalizedUrl) && ttlMs > 0;
  const cacheKey = `${authScope}::${normalizedUrl}`;

  if (cacheable && !options.forceRefresh) {
    const hit = responseCache.get(cacheKey);
    if (hit && hit.expiresAt > Date.now()) {
      return hit.data as T;
    }
    if (hit) responseCache.delete(cacheKey);
  }

  if (cacheable && !options.signal && !options.forceRefresh) {
    const existing = inFlightRequests.get(cacheKey);
    if (existing) {
      return existing as Promise<T>;
    }
  }

  const reqPromise = fetchWithRetry(url, options.signal, options.retries ?? 0).then(async (res) => {
    if (!res.ok) {
      const err = new Error(`HTTP ${res.status} on ${url}`) as Error & { status?: number };
      err.status = res.status;
      throw err;
    }
    const json = (await res.json()) as T;
    if (cacheable) {
      if (responseCache.size >= MAX_CACHE_ENTRIES) {
        const oldestKey = responseCache.keys().next().value;
        if (oldestKey) responseCache.delete(oldestKey);
      }
      responseCache.set(cacheKey, { data: json, expiresAt: Date.now() + ttlMs });
    }
    return json;
  });

  if (cacheable && !options.signal) {
    inFlightRequests.set(cacheKey, reqPromise);
    reqPromise.finally(() => {
      inFlightRequests.delete(cacheKey);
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
    const [, urlPart] = key.split('::');
    if (urlPart && urlPart.startsWith(prefix)) {
      responseCache.delete(key);
    }
  }
}

export function getPublicApiCacheSize(): number {
  return responseCache.size;
}
