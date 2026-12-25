import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  MEDIA_ASSET_REGISTRY,
  detectExactDuplicates,
  hammingDistanceHex,
  getProductImageGallery,
} from './mediaAssets.ts';
import { getDemoFallbackCatalog } from './demoCatalog.ts';
import {
  createDemoMultiVendorOrder,
  transitionDemoOrderStatus,
  clearDemoOrders,
  loadDemoOrders,
} from './demoTransactionAdapter.ts';
import {
  isAllowlistedPublicGet,
  normalizeApiCachePath,
  fetchPublicJson,
  clearPublicApiCache,
  getPublicApiCacheSize,
} from '../lib/apiClient.ts';
import {
  getPublicCmsConfig,
  saveCmsDraft,
  publishCmsDraft,
  rollbackCmsVersion,
} from '../server/cmsStore.ts';

describe('Media Asset Management Registry (SMP09)', () => {
  it('contains 26 verified real assets with zero exact SHA-256 duplicates', () => {
    expect(MEDIA_ASSET_REGISTRY).toHaveLength(26);
    const audit = detectExactDuplicates(MEDIA_ASSET_REGISTRY);
    expect(audit.totalAssets).toBe(26);
    expect(audit.uniqueHashes).toBe(26);
    expect(audit.duplicateGroups).toHaveLength(0);
  });

  it('computes perceptual Hamming distance accurately', () => {
    expect(hammingDistanceHex('0000', '0000')).toBe(0);
    expect(hammingDistanceHex('000f', '0000')).toBe(4);
    expect(hammingDistanceHex('abcd', 'ab')).toBe(-1);
  });

  it('rotates primary product thumbnails across adjacent products and supplies multi-image galleries', () => {
    const a = getProductImageGallery('birthday-cakes', '/images/cake-celebration.jpg', 0, 1);
    const b = getProductImageGallery('birthday-cakes', '/images/cake-celebration.jpg', 1, 2);
    expect(a.primary).not.toBe(b.primary);
    expect(a.gallery.length).toBeGreaterThanOrEqual(3);
    expect(new Set(a.gallery).size).toBe(a.gallery.length);
  });

  it('populates Product Master Data 360 without fabricated ratings', () => {
    const catalog = getDemoFallbackCatalog();
    expect(catalog).toHaveLength(3000);
    const sampleBirthday = catalog.find((p) => p.groupId === 'birthday-cakes')!;
    expect(sampleBirthday.gallery?.length).toBeGreaterThanOrEqual(3);
    expect(sampleBirthday.requiresConfig).toBe(true);
    expect(sampleBirthday.nutritionVerified).toBe(false);
    expect(sampleBirthday.rating).toBe(0);
    expect(sampleBirthday.weightGrams).toBeGreaterThan(0);
    expect(sampleBirthday.prepTimeMinutes).toBeGreaterThan(0);
  });
});

describe('Demo Transaction Adapter (SMP09)', () => {
  beforeEach(() => {
    const store = new Map<string, string>();
    vi.stubGlobal('window', {
      localStorage: {
        getItem: (k: string) => store.get(k) ?? null,
        setItem: (k: string, v: string) => void store.set(k, v),
        removeItem: (k: string) => void store.delete(k),
      },
      dispatchEvent: () => true,
    });
    clearDemoOrders();
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('splits multi-vendor orders, prevents duplicates via idempotency key, and enforces lifecycle transitions', () => {
    const input = {
      idempotencyKey: 'idem-smp09-test-1',
      customerName: 'Nguyễn An',
      customerPhone: '0901234567',
      deliveryAddress: '123 Lê Lợi, Q.1',
      deliveryCity: 'TP. Hồ Chí Minh',
      deliverySlot: '14:00 – 17:00',
      discountVnd: 50000,
      paymentOutcome: 'success' as const,
      items: [
        {
          productId: 10001,
          organizationId: 101,
          name: 'Bánh kem dâu',
          bakeryName: 'Tiệm Ánh Kem',
          variantSummary: 'Size 18cm',
          unitPriceVnd: 350000,
          quantity: 1,
          imageUrl: '/images/strawberry-shortcake.jpg',
        },
        {
          productId: 10055,
          organizationId: 102,
          name: 'Croissant bơ Pháp',
          bakeryName: 'Maison Bơ Vàng',
          variantSummary: 'Tiêu chuẩn',
          unitPriceVnd: 45000,
          quantity: 2,
          imageUrl: '/images/croissant-butter.jpg',
        },
      ],
    };

    const first = createDemoMultiVendorOrder(input);
    expect(first.ok).toBe(true);
    expect(first.order?.vendorOrders).toHaveLength(2);
    expect(first.order?.isSimulated).toBe(true);
    expect(first.order?.paymentStatus).toBe('paid_simulated');

    const dup = createDemoMultiVendorOrder(input);
    expect(dup.ok).toBe(true);
    expect(dup.duplicate).toBe(true);
    expect(loadDemoOrders()).toHaveLength(1);

    const code = first.order!.parentOrderCode;
    expect(transitionDemoOrderStatus(code, 'confirmed').ok).toBe(true);
    expect(transitionDemoOrderStatus(code, 'preparing').ok).toBe(true);
    // Invalid jump straight from preparing to completed should fail
    expect(transitionDemoOrderStatus(code, 'completed').ok).toBe(false);
    expect(transitionDemoOrderStatus(code, 'shipping').ok).toBe(true);
    expect(transitionDemoOrderStatus(code, 'completed').ok).toBe(true);
  });

  it('rejects checkout with missing organizationId or handles failure payment scenario safely', () => {
    const missingOrg = createDemoMultiVendorOrder({
      idempotencyKey: 'idem-bad-org',
      customerName: 'Test',
      customerPhone: '0900000000',
      deliveryAddress: 'ABC',
      deliveryCity: 'Hà Nội',
      deliverySlot: 'Sáng',
      items: [
        {
          productId: 1,
          organizationId: 0,
          name: 'Bánh',
          bakeryName: 'Tiệm',
          variantSummary: '1',
          unitPriceVnd: 50000,
          quantity: 1,
          imageUrl: '/images/croissant-butter.jpg',
        },
      ],
    });
    expect(missingOrg.ok).toBe(false);

    const failed = createDemoMultiVendorOrder({
      idempotencyKey: 'idem-fail-1',
      customerName: 'Test',
      customerPhone: '0900000000',
      deliveryAddress: 'ABC',
      deliveryCity: 'Hà Nội',
      deliverySlot: 'Sáng',
      paymentOutcome: 'failure',
      items: [
        {
          productId: 2,
          organizationId: 201,
          name: 'Donut',
          bakeryName: 'Bếp Bánh',
          variantSummary: '1',
          unitPriceVnd: 45000,
          quantity: 1,
          imageUrl: '/images/donuts-artisan.jpg',
        },
      ],
    });
    expect(failed.ok).toBe(true);
    expect(failed.order?.paymentStatus).toBe('failed_simulated');
    expect(failed.order?.status).toBe('cancelled');
  });
});

describe('Strict Public API Cache Allowlist (SMP09)', () => {
  const originalFetch = globalThis.fetch;

  beforeEach(() => clearPublicApiCache());
  afterEach(() => {
    globalThis.fetch = originalFetch;
    vi.restoreAllMocks();
  });

  it('allowlists only known public endpoints and blocks all unknown/private routes', () => {
    expect(isAllowlistedPublicGet('/api/products?limit=6&sort=rating')).toBe(true);
    expect(isAllowlistedPublicGet('/api/public/cms/config')).toBe(true);
    expect(isAllowlistedPublicGet('/api/orders')).toBe(false);
    expect(isAllowlistedPublicGet('/api/admin/system-config')).toBe(false);
    expect(isAllowlistedPublicGet('/api/cms/admin')).toBe(false);
    expect(isAllowlistedPublicGet('/api/unknown/future-private-endpoint')).toBe(false);
  });

  it('normalizes sorted query params and isolates authScope cache keys', async () => {
    const normA = normalizeApiCachePath('/api/products?limit=6&city=HCMC');
    const normB = normalizeApiCachePath('/api/products?city=HCMC&limit=6');
    expect(normA.normalizedUrl).toBe(normB.normalizedUrl);

    const mockFetch = vi.fn(async () => ({
      ok: true,
      json: async () => ({ products: [] }),
    })) as unknown as typeof fetch;
    globalThis.fetch = mockFetch;

    await fetchPublicJson('/api/products?limit=6&city=HCMC', { authScope: 'userA' });
    await fetchPublicJson('/api/products?city=HCMC&limit=6', { authScope: 'userA' });
    await fetchPublicJson('/api/products?city=HCMC&limit=6', { authScope: 'userB' });

    expect(mockFetch).toHaveBeenCalledTimes(2);
    expect(getPublicApiCacheSize()).toBe(2);
  });
});

describe('Central CMS Store (SMP09)', () => {
  it('supports draft, preview, publish, version history, and rollback', () => {
    const initialPub = getPublicCmsConfig(false);
    const baseVersion = initialPub.version;

    saveCmsDraft({ heroBanner: { titleVi: 'Bánh Trung Thu 2026', subtitleVi: 'Mùa đoàn viên', ctaLabelVi: 'Mua ngay', ctaTo: '/moments', imageUrl: '/images/mooncake-artisan.jpg' } }, 'admin-test', 'Test draft');
    expect(getPublicCmsConfig(true).heroBanner?.titleVi).toBe('Bánh Trung Thu 2026');
    expect(getPublicCmsConfig(false).heroBanner?.titleVi).not.toBe('Bánh Trung Thu 2026');

    const published = publishCmsDraft('admin-test', 'Publish mooncake banner');
    expect(published.publishedVersion).toBe(baseVersion + 1);
    expect(getPublicCmsConfig(false).heroBanner?.titleVi).toBe('Bánh Trung Thu 2026');

    const rolled = rollbackCmsVersion(baseVersion, 'admin-test');
    expect(rolled.ok).toBe(true);
    expect(getPublicCmsConfig(false).heroBanner?.titleVi).toBe(initialPub.heroBanner?.titleVi);
  });
});
