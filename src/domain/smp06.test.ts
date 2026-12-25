import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import {
  ALL_SUBCATEGORIES_160,
  MARKETPLACE_GROUPS_32,
  resolveProvinceCoords,
  VIETNAM_PROVINCES_34,
} from './taxonomy.ts';
import { getDemoFallbackBakeries, getDemoFallbackCatalog } from './demoCatalog.ts';
import {
  evaluatePromoCode,
  expandDiscoveryQuery,
  getCakeDesignTemplates,
  getOccasionCollections,
  getOfficeCombos,
  getPromoPrograms,
  MOMENT_OCCASIONS,
} from './consumerCollections.ts';

function collectSrcFiles(dir: string): string[] {
  const results: string[] = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      results.push(...collectSrcFiles(full));
    } else if (/\.(ts|tsx|js|jsx|mjs)$/.test(entry.name) && !entry.name.endsWith('.test.ts')) {
      results.push(full);
    }
  }
  return results;
}

describe('SMP06 Consumer-First Marketplace Revolution', () => {
  it('defines exactly 32 product groups and 160 sub-categories split between B2C and B2B', () => {
    expect(MARKETPLACE_GROUPS_32).toHaveLength(32);
    expect(ALL_SUBCATEGORIES_160).toHaveLength(160);
    const consumerGroups = MARKETPLACE_GROUPS_32.filter((g) => g.audience === 'consumer');
    const b2bGroups = MARKETPLACE_GROUPS_32.filter((g) => g.audience === 'b2b');
    expect(consumerGroups.length).toBeGreaterThanOrEqual(20);
    expect(b2bGroups.length).toBeGreaterThanOrEqual(4);
    expect(consumerGroups.length + b2bGroups.length).toBe(32);
    const uniqueSubCodes = new Set(ALL_SUBCATEGORIES_160.map((sc) => sc.code));
    expect(uniqueSubCodes.size).toBe(160);
  });

  it('generates 500 deterministic demo bakeries across all 34 provinces with home_baker privacy masking', () => {
    const bakeries = getDemoFallbackBakeries();
    expect(bakeries).toHaveLength(500);
    const coveredCities = new Set(bakeries.map((b) => b.city));
    expect(coveredCities.size).toBe(VIETNAM_PROVINCES_34.length);

    const homeBakers = bakeries.filter((b) => b.businessType === 'home_baker');
    expect(homeBakers.length).toBeGreaterThan(0);
    for (const hb of homeBakers) {
      expect(hb.hideExactAddress).toBe(true);
      expect(hb.address).not.toMatch(/^\d+\s/);
      expect(hb.lat).toBeGreaterThanOrEqual(8);
      expect(hb.lat).toBeLessThanOrEqual(24);
      expect(hb.lng).toBeGreaterThanOrEqual(102);
      expect(hb.lng).toBeLessThanOrEqual(110);
    }
  });

  it('generates 3,000 demo products with retail MOQ = 1 for consumers and /images/ URLs only', () => {
    const catalog = getDemoFallbackCatalog();
    expect(catalog).toHaveLength(3000);
    expect(catalog.every((p) => p.imageUrl.startsWith('/images/'))).toBe(true);
    expect(catalog.every((p) => p.retailMoq === 1)).toBe(true);

    const consumerProducts = catalog.filter((p) => !p.isB2B);
    expect(consumerProducts.length).toBeGreaterThan(2000);
    expect(consumerProducts.every((p) => p.moq === 1)).toBe(true);

    const distinctGroups = new Set(catalog.map((p) => p.groupId));
    expect(distinctGroups.size).toBe(32);
  });

  it('provides 20 occasions, 50 collections, 100 office combos, 200 cake templates, and 50 promo programs', () => {
    expect(MOMENT_OCCASIONS).toHaveLength(20);
    expect(getOccasionCollections()).toHaveLength(50);
    expect(getOfficeCombos()).toHaveLength(100);
    expect(getCakeDesignTemplates()).toHaveLength(200);
    expect(getPromoPrograms()).toHaveLength(50);
  });

  it('evaluates promo codes transparently with real min-order and code validation', () => {
    const ok = evaluatePromoCode('BAKERA50', 300000, 25000);
    expect(ok.valid).toBe(true);
    expect(ok.discountVnd).toBe(50000);

    const tooLow = evaluatePromoCode('BAKERA50', 150000, 25000);
    expect(tooLow.valid).toBe(false);
    expect(tooLow.discountVnd).toBe(0);

    const invalid = evaluatePromoCode('NOT_REAL_CODE', 500000, 25000);
    expect(invalid.valid).toBe(false);
    expect(invalid.discountVnd).toBe(0);

    const freeship = evaluatePromoCode('FREESHIP30', 350000, 22000);
    expect(freeship.valid).toBe(true);
    expect(freeship.discountVnd).toBe(22000);
  });

  it('expands Vietnamese discovery queries with synonyms and accent-insensitive normalization', () => {
    const cakeTerms = expandDiscoveryQuery('bánh kem sinh nhật');
    expect(cakeTerms).toContain('banh kem sinh nhat');
    expect(cakeTerms).toContain('celebration cakes');

    const ketoTerms = expandDiscoveryQuery('ăn kiêng');
    expect(ketoTerms).toContain('healthy');
    expect(ketoTerms).toContain('vegan');
  });

  it('resolves coordinates across major Vietnamese provinces accurately', () => {
    const hn = resolveProvinceCoords('Hà Nội');
    const dn = resolveProvinceCoords('Đà Nẵng');
    const hcm = resolveProvinceCoords('TP. Hồ Chí Minh');
    const dl = resolveProvinceCoords('Lâm Đồng');

    expect(hn.lat).toBeGreaterThan(20);
    expect(dn.lat).toBeGreaterThan(15);
    expect(dn.lat).toBeLessThan(17);
    expect(hcm.lat).toBeLessThan(12);
    expect(dl.lat).toBeGreaterThan(11);
    expect(dl.lat).toBeLessThan(13);
  });

  it('contains zero legacy /src/assets/images/ literal strings in application source files', () => {
    const srcDir = path.resolve(process.cwd(), 'src');
    const files = collectSrcFiles(srcDir);
    const offenders: string[] = [];
    for (const file of files) {
      const content = fs.readFileSync(file, 'utf8');
      if (content.includes('/src/assets/images/')) {
        offenders.push(path.relative(process.cwd(), file));
      }
    }
    expect(offenders).toEqual([]);
  });
});
