import { describe, expect, it } from 'vitest';
import {
  getCategoryDiscovery360,
  getSmartCrossSells,
  getSmartUpsells,
  recommendProducts,
} from './commerceGraph.ts';
import {
  buildSystemConfigStatus,
  EXPERIENCE_ROLE_CARDS,
  resolveExperienceMode,
  runServiceSimulation,
  UNLOCKED_EXPERIENCE_MODULES,
} from './experienceConfig.ts';
import {
  appendLoyaltyEntry,
  computeLoyaltyBalance,
  getInitialDemoLoyaltyLedger,
  resolveLoyaltyTier,
} from './retention.ts';
import { getDemoFallbackBakeries, getDemoFallbackCatalog } from './demoCatalog.ts';
import { BAKERA_ROLES } from './roles.ts';

describe('SMP07 — Connected Commerce, Experience Mode & Retention', () => {
  const catalog = getDemoFallbackCatalog();
  const bakeries = getDemoFallbackBakeries();

  it('recommendProducts filters inactive, out-of-stock, and B2B items for retail users', () => {
    const cake = catalog.find((p) => !p.isB2B && /cake/i.test(p.category) && p.isActive && p.stockQty > 0)!;
    const recs = recommendProducts(cake, catalog, { city: cake.bakeryCity, limit: 8 });
    expect(recs.length).toBeGreaterThan(0);
    for (const r of recs) {
      expect(r.slug).not.toBe(cake.slug);
      expect(r.isActive).toBe(true);
      expect(r.stockQty).toBeGreaterThan(0);
      expect(r.isB2B).not.toBe(true);
    }
  });

  it('getSmartUpsells returns transparent price deltas without mutating source price', () => {
    const source = catalog.find((p) => !p.isB2B && p.priceVnd > 0)!;
    const originalPrice = source.priceVnd;
    const upsells = getSmartUpsells(source);
    expect(source.priceVnd).toBe(originalPrice);
    expect(upsells.length).toBeGreaterThan(0);
    for (const u of upsells) {
      expect(u.priceDeltaVnd).toBeGreaterThanOrEqual(0);
      expect(u.resultingPriceVnd).toBe(source.priceVnd + u.priceDeltaVnd);
    }
  });

  it('getSmartCrossSells returns contextual complements for cakes and croissants', () => {
    const cake = catalog.find((p) => !p.isB2B && /cake/i.test(p.category))!;
    const croissant = catalog.find((p) => !p.isB2B && /croissant|bread/i.test(p.category))!;
    expect(getSmartCrossSells(cake, catalog, 4).length).toBeGreaterThan(0);
    expect(getSmartCrossSells(croissant, catalog, 4).length).toBeGreaterThan(0);
  });

  it('getCategoryDiscovery360 returns structured discovery data', () => {
    const data = getCategoryDiscovery360('Celebration Cakes', catalog, bakeries);
    expect(data).toBeTruthy();
    expect(Array.isArray(data.occasions)).toBe(true);
    expect(Array.isArray(data.articles)).toBe(true);
    expect(Array.isArray(data.specializedBakeries)).toBe(true);
  });

  it('resolveExperienceMode defaults to EXPERIENCE and strictly enforces PRODUCTION', () => {
    expect(resolveExperienceMode({})).toBe('EXPERIENCE');
    expect(resolveExperienceMode({ BAKERA_MODE: 'STAGING' })).toBe('STAGING');
    expect(resolveExperienceMode({ BAKERA_MODE: 'PRODUCTION' })).toBe('PRODUCTION');
    expect(resolveExperienceMode({ COMMERCIAL_PRODUCTION: 'true' })).toBe('PRODUCTION');
  });

  it('EXPERIENCE_ROLE_CARDS use valid BakeraRoleId values and unlock 28 modules', () => {
    const validIds = new Set(BAKERA_ROLES.map((r) => r.id));
    expect(EXPERIENCE_ROLE_CARDS).toHaveLength(10);
    for (const card of EXPERIENCE_ROLE_CARDS) {
      expect(validIds.has(card.roleId)).toBe(true);
    }
    expect(UNLOCKED_EXPERIENCE_MODULES.length).toBe(28);
  });

  it('runServiceSimulation supports all 5 outcomes with explicit isSimulated: true', () => {
    const outcomes = ['success', 'failure', 'timeout', 'cancel', 'refund'] as const;
    for (const outcome of outcomes) {
      const res = runServiceSimulation('payment', outcome, 500000);
      expect(res.isSimulated).toBe(true);
      expect(res.outcome).toBe(outcome);
      expect(res.service).toBe('payment');
    }
  });

  it('buildSystemConfigStatus returns 13 services and NEVER leaks secret env values', () => {
    const secretVal = 'super-secret-value-xyz-999';
    const items = buildSystemConfigStatus({
      DATABASE_URL: `postgres://user:${secretVal}@db.example.com/bakera`,
      PAYOS_CLIENT_ID: secretVal,
      PAYOS_API_KEY: secretVal,
      RESEND_API_KEY: secretVal,
      GEMINI_API_KEY: secretVal,
    });
    expect(items).toHaveLength(13);
    const serialized = JSON.stringify(items);
    expect(serialized).not.toContain(secretVal);
  });

  it('appendLoyaltyEntry prevents duplicate idempotencyKey and negative balances', () => {
    const initial = getInitialDemoLoyaltyLedger();
    const startBal = computeLoyaltyBalance(initial);

    const added = appendLoyaltyEntry(initial, {
      idempotencyKey: 'unit-test-earn-1',
      type: 'earn',
      pointsDelta: 50,
      reasonVi: 'Thưởng kiểm thử',
      orderRef: 'TEST-1',
      isDemoValue: true,
    });
    expect(added.ok).toBe(true);
    expect(computeLoyaltyBalance(added.entries)).toBe(startBal + 50);

    // Duplicate idempotency key must be rejected
    const dup = appendLoyaltyEntry(added.entries, {
      idempotencyKey: 'unit-test-earn-1',
      type: 'earn',
      pointsDelta: 50,
      reasonVi: 'Thưởng lặp lại',
      orderRef: 'TEST-1',
      isDemoValue: true,
    });
    expect(dup.ok).toBe(false);
    expect(computeLoyaltyBalance(dup.entries)).toBe(startBal + 50);

    // Over-redeem must be blocked
    const overRedeem = appendLoyaltyEntry(added.entries, {
      idempotencyKey: 'unit-test-over-redeem',
      type: 'redeem',
      pointsDelta: -(startBal + 5000),
      reasonVi: 'Đổi vượt số dư',
      orderRef: 'TEST-OVER',
      isDemoValue: true,
    });
    expect(overRedeem.ok).toBe(false);
    expect(resolveLoyaltyTier(computeLoyaltyBalance(overRedeem.entries))).toBeTruthy();
  });
});
