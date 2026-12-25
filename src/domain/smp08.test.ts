import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  DEFAULT_HOMEPAGE_SECTIONS,
  isSectionVisibleForContext,
  type HomepageSectionConfig,
} from './homepageConfig.ts';
import { getDefaultMegaMenuGroups, localizeMenuLabel } from './navigationConfig.ts';
import {
  clearPublicApiCache,
  fetchPublicJson,
  getPublicApiCacheSize,
} from '../lib/apiClient.ts';

describe('Dynamic Mega Menu Engine (navigationConfig)', () => {
  it('defines 7 primary consumer-first menu groups with valid internal paths', () => {
    const groups = getDefaultMegaMenuGroups();
    expect(groups).toHaveLength(7);
    const ids = groups.map((g) => g.id);
    expect(ids).toEqual([
      'market',
      'promotions',
      'occasions',
      'office',
      'services',
      'discover',
      'partners',
    ]);
    for (const g of groups) {
      expect(g.to.startsWith('/')).toBe(true);
      expect(g.children.length).toBeGreaterThan(0);
      for (const child of g.children) {
        expect(child.to.startsWith('/')).toBe(true);
        expect(child.labelVi.length).toBeGreaterThan(0);
      }
    }
  });

  it('localizes menu labels for Vietnamese and English', () => {
    const sample = { labelVi: 'Chợ bánh', labelEn: 'Market' };
    expect(localizeMenuLabel(sample, 'vi')).toBe('Chợ bánh');
    expect(localizeMenuLabel(sample, 'en')).toBe('Market');
  });
});

describe('Dynamic Homepage Section Manager (homepageConfig)', () => {
  it('includes key consumer-first sections in default configuration', () => {
    const ids = DEFAULT_HOMEPAGE_SECTIONS.map((s) => s.id);
    expect(ids).toContain('promotions');
    expect(ids).toContain('same_day');
    expect(ids).toContain('occasions_compact');
    expect(ids).toContain('cake_studio_secondary');
    expect(ids).toContain('partner_cta');
  });

  it('respects enabled, regionFilter, startDate, and endDate rules', () => {
    const base: HomepageSectionConfig = {
      id: 'promotions',
      titleVi: 'Ưu đãi',
      descriptionVi: 'Test',
      enabled: true,
      order: 1,
      audience: 'consumer',
    };
    const midDate = new Date('2026-06-15T12:00:00Z');

    expect(isSectionVisibleForContext(base, 'TP. Hồ Chí Minh', midDate)).toBe(true);
    expect(isSectionVisibleForContext({ ...base, enabled: false }, 'TP. Hồ Chí Minh', midDate)).toBe(false);
    expect(isSectionVisibleForContext({ ...base, regionFilter: 'Hà Nội' }, 'TP. Hồ Chí Minh', midDate)).toBe(false);
    expect(isSectionVisibleForContext({ ...base, regionFilter: 'Hà Nội' }, 'Hà Nội', midDate)).toBe(true);
    expect(isSectionVisibleForContext({ ...base, startDate: '2026-07-01' }, 'TP. Hồ Chí Minh', midDate)).toBe(false);
    expect(isSectionVisibleForContext({ ...base, endDate: '2026-06-10' }, 'TP. Hồ Chí Minh', midDate)).toBe(false);
    expect(
      isSectionVisibleForContext(
        { ...base, startDate: '2026-06-01', endDate: '2026-06-30' },
        'TP. Hồ Chí Minh',
        midDate,
      ),
    ).toBe(true);
  });
});

describe('Public API Client (apiClient)', () => {
  const originalFetch = globalThis.fetch;

  beforeEach(() => {
    clearPublicApiCache();
  });

  afterEach(() => {
    globalThis.fetch = originalFetch;
    vi.restoreAllMocks();
  });

  it('never caches private, auth, order, or admin endpoints', async () => {
    const mockFetch = vi.fn(async () => ({
      ok: true,
      json: async () => ({ ok: true }),
    })) as unknown as typeof fetch;
    globalThis.fetch = mockFetch;

    await fetchPublicJson('/api/me');
    await fetchPublicJson('/api/orders');
    await fetchPublicJson('/api/admin/overview');
    await fetchPublicJson('/api/workspace/dashboard');
    await fetchPublicJson('/api/auth/session');

    expect(getPublicApiCacheSize()).toBe(0);
    expect(mockFetch).toHaveBeenCalledTimes(5);
  });

  it('caches public GET responses and deduplicates concurrent requests', async () => {
    const mockFetch = vi.fn(async () => ({
      ok: true,
      json: async () => ({ items: [1, 2, 3] }),
    })) as unknown as typeof fetch;
    globalThis.fetch = mockFetch;

    const [a, b] = await Promise.all([
      fetchPublicJson<{ items: number[] }>('/api/marketplace/products?limit=8'),
      fetchPublicJson<{ items: number[] }>('/api/marketplace/products?limit=8'),
    ]);
    expect(a.items).toEqual([1, 2, 3]);
    expect(b.items).toEqual([1, 2, 3]);
    expect(mockFetch).toHaveBeenCalledTimes(1);
    expect(getPublicApiCacheSize()).toBe(1);

    const c = await fetchPublicJson<{ items: number[] }>('/api/marketplace/products?limit=8');
    expect(c.items).toEqual([1, 2, 3]);
    expect(mockFetch).toHaveBeenCalledTimes(1);
  });
});
