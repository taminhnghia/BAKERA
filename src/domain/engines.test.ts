import { describe, expect, it } from 'vitest';
import {
  allocateFefoLots,
  calculateRecipeCost,
  canTransitionOrder,
  detectCircularBom,
  estimateCakeDesign,
  estimateDeliveryFeeVnd,
  executeIntelligenceEngine,
  haversineDistanceKm,
  isLotSafeForRescue,
  ORDER_STATES,
  PRODUCTION_STAGES,
  scaleRecipeIngredients,
  SIXTEEN_INTELLIGENCE_ENGINES,
} from './engines.ts';
import { BAKERA_ROLES, hasPermission } from './roles.ts';
import {
  calculateContributionMargin,
  calculateDiscountImpact,
  calculateDoughHydration,
  calculateGrossMargin,
  calculateIngredientWaste,
  calculateInventoryReorder,
  calculateInvestmentPayback,
  calculateMarketplaceCommission,
  calculateMarkupPrice,
  calculatePanAreaFactor,
  calculateRecipeYield,
  calculateWholesalePricing,
  convertIngredientUnit,
  FORTY_BAKERY_TOOLS,
} from './toolsEngine.ts';
import {
  findMissingTranslations,
  findTerminologyViolationsInVi,
  formatVnd,
  SUPPORTED_LOCALES,
  TRANSLATIONS,
} from './i18n.ts';

describe('BAKERA Domain Engines, 6 Languages, 40 Tools & 16 Intelligence Engines', () => {
  it('enforces the 16-state order state machine accurately', () => {
    expect(ORDER_STATES).toHaveLength(16);
    expect(canTransitionOrder('draft', 'pending_confirmation')).toBe(true);
    expect(canTransitionOrder('confirmed', 'in_production')).toBe(true);
    expect(canTransitionOrder('in_production', 'quality_inspection')).toBe(true);
    expect(canTransitionOrder('quality_inspection', 'ready_for_delivery')).toBe(true);
    expect(canTransitionOrder('refunded', 'confirmed')).toBe(false);
    expect(canTransitionOrder('draft', 'delivered')).toBe(false);
  });

  it('defines all 12 smart factory production stages and 30 RBAC roles', () => {
    expect(PRODUCTION_STAGES).toHaveLength(12);
    expect(BAKERA_ROLES).toHaveLength(30);
    expect(hasPermission('guest', 'orders:manage')).toBe(false);
    expect(hasPermission('consumer', 'orders:manage')).toBe(false);
    expect(hasPermission('cashier', 'pos:operate')).toBe(true);
    expect(hasPermission('cashier', 'quality:recall')).toBe(false);
    expect(hasPermission('quality_controller', 'quality:recall')).toBe(true);
    expect(hasPermission('bakery_owner', 'recipes:edit')).toBe(true);
    expect(hasPermission('super_administrator', 'admin:audit')).toBe(true);
  });

  it('calculates recipe COGS, waste, Baker% and distinguishes Gross Margin from Markup', () => {
    const result = calculateRecipeCost({
      yieldQty: 10,
      ingredients: [
        { name: 'Bread Flour', quantity: 1000, unit: 'g', unitCostVnd: 38, isFlour: true },
        { name: 'Water', quantity: 700, unit: 'ml', unitCostVnd: 1 },
        { name: 'Butter', quantity: 200, unit: 'g', unitCostVnd: 360 },
      ],
      laborMinutes: 60,
      laborRatePerHourVnd: 90000,
      energyCostVnd: 20000,
      packagingCostVnd: 30000,
      overheadPercent: 10,
      expectedWastePercent: 5,
      targetMarginPercent: 60,
      taxPercent: 8,
    });

    expect(result.rawMaterialCostVnd).toBe(110700);
    expect(result.unitCostVnd).toBeGreaterThan(25000);
    expect(result.grossMarginPercent).toBeCloseTo(60, 0);
    expect(result.markupPercent).toBeGreaterThan(145);
    expect(result.markupPercent).toBeLessThan(155);
    expect(result.suggestedPriceWithTaxVnd).toBeGreaterThan(result.suggestedPriceBeforeTaxVnd);
    expect(result.bakersPercentages[0].bakerPct).toBe(100);
    expect(result.bakersPercentages[1].bakerPct).toBe(70);
  });

  it('scales recipe ingredients proportionally and detects circular BOM references', () => {
    const scaled = scaleRecipeIngredients(
      [
        { name: 'Flour', quantity: 500, unit: 'g', unitCostVnd: 40 },
        { name: 'Salt', quantity: 10, unit: 'g', unitCostVnd: 15 },
      ],
      10,
      25,
    );
    expect(scaled[0].quantity).toBe(1250);
    expect(scaled[1].quantity).toBe(25);

    expect(detectCircularBom('A', { A: ['B'], B: ['C'], C: ['A'] })).toBe(true);
    expect(detectCircularBom('A', { A: ['B'], B: ['C'], C: [] })).toBe(false);
  });

  it('estimates 3D Cake Studio pricing, 40% deposit, lead hours, and structural review flags', () => {
    const simpleCake = estimateCakeDesign({
      shape: 'round',
      sizeCm: 18,
      tiers: 1,
      sponge: 'vanilla_bean',
      filling: 'strawberry_chantilly',
      frosting: 'swiss_meringue',
      decoration: 'minimal_ribbon',
      fulfillmentType: 'pickup',
    });
    const tallCake = estimateCakeDesign({
      shape: 'hexagon',
      sizeCm: 24,
      tiers: 3,
      sponge: 'valrhona_dark',
      filling: 'pistachio_praline',
      frosting: 'fondant',
      decoration: 'sugar_flowers',
      dietaryFlags: ['gluten_free'],
      fulfillmentType: 'delivery',
    });

    expect(simpleCake.feasibility).toBe('feasible_pending_bakery_approval');
    expect(tallCake.feasibility).toBe('requires_structural_dowel_review');
    expect(tallCake.estimatedPriceVnd).toBeGreaterThan(simpleCake.estimatedPriceVnd);
    expect(tallCake.deposit40Vnd).toBe(Math.round(tallCake.estimatedPriceVnd * 0.4));
    expect(tallCake.estimatedLeadHours).toBeGreaterThan(simpleCake.estimatedLeadHours);
  });

  it('enforces FEFO lot ordering and blocks expired or quarantined stock from allocation & rescue', () => {
    const lots = [
      { id: 1, batchCode: 'EXPIRED', qtyOnHand: 20, qtyReserved: 0, expiresAt: '2026-01-01', qualityStatus: 'approved' },
      { id: 2, batchCode: 'LATER', qtyOnHand: 15, qtyReserved: 5, expiresAt: '2026-12-30', qualityStatus: 'approved' },
      { id: 3, batchCode: 'SOONER', qtyOnHand: 8, qtyReserved: 2, expiresAt: '2026-07-05', qualityStatus: 'approved' },
      { id: 4, batchCode: 'HOLD', qtyOnHand: 50, qtyReserved: 0, expiresAt: '2026-07-02', qualityStatus: 'quarantined' },
    ];
    const allocation = allocateFefoLots(lots, 10, '2026-07-01');
    expect(allocation.shortfall).toBe(0);
    expect(allocation.allocated).toEqual([
      { lotId: 3, batchCode: 'SOONER', qty: 6 },
      { lotId: 2, batchCode: 'LATER', qty: 4 },
    ]);

    expect(isLotSafeForRescue({ expiresAt: '2026-06-30', qualityStatus: 'approved' }, '2026-07-01')).toBe(false);
    expect(isLotSafeForRescue({ expiresAt: '2026-07-01', qualityStatus: 'approved' }, '2026-07-01')).toBe(true);
    expect(isLotSafeForRescue({ expiresAt: '2026-07-05', qualityStatus: 'recalled' }, '2026-07-01')).toBe(false);
  });

  it('provides all 40 validated bakery calculators and accurate pure formulas', () => {
    expect(FORTY_BAKERY_TOOLS).toHaveLength(40);
    const uniqueSlugs = new Set(FORTY_BAKERY_TOOLS.map((t) => t.slug));
    expect(uniqueSlugs.size).toBe(40);

    const dist = haversineDistanceKm(10.7769, 106.7009, 10.8031, 106.7318);
    expect(dist).toBeGreaterThan(3.5);
    expect(dist).toBeLessThan(6);

    const standardFee = estimateDeliveryFeeVnd(2, false, false);
    const cakeColdFee = estimateDeliveryFeeVnd(8, true, true);
    expect(standardFee).toBe(22000);
    expect(cakeColdFee).toBeGreaterThan(standardFee + 40000);

    expect(convertIngredientUnit(1, 'cup', 'g', 'bread_flour')).toBe(128);
    expect(convertIngredientUnit(1, 'kg', 'g', 'granulated_sugar')).toBe(1000);
    expect(calculatePanAreaFactor('round', 16, 'round', 24)).toBe(2.25);

    const hydration = calculateDoughHydration({
      flourG: 1000,
      waterG: 700,
      starterG: 200,
      starterHydrationPct: 100,
    });
    expect(hydration.hydrationPct).toBeCloseTo(72.7, 1);

    // Tools 21-40 math verification
    expect(calculateRecipeYield(1000, 850).yieldPct).toBe(85);
    expect(calculateIngredientWaste(100000000, 5).monthlyLossVnd).toBe(5000000);
    expect(calculateGrossMargin(100000, 40000).grossMarginPct).toBe(60);
    expect(calculateContributionMargin(100000, 40000, 10).contributionVnd).toBe(50000);
    expect(calculateMarkupPrice(40000, 150).priceVnd).toBe(100000);
    expect(calculateDiscountImpact(60, 15).newMarginPct).toBe(45);
    expect(calculateWholesalePricing(30000, 40, 50).wholesaleUnitPriceVnd).toBe(50000);
    expect(calculateMarketplaceCommission(100000, 20, 5).netPayoutVnd).toBe(75000);
    expect(calculateInventoryReorder(10, 3, 2)).toEqual({ safetyStock: 20, reorderPoint: 50 });
    expect(calculateInvestmentPayback(120000000, 20000000)).toEqual({ paybackMonths: 6, annualRoiPct: 200 });
  });

  it('provides 16 executable intelligence engines including #16 BAKERA LINGUA', () => {
    expect(SIXTEEN_INTELLIGENCE_ENGINES).toHaveLength(16);
    const lingua = SIXTEEN_INTELLIGENCE_ENGINES.find((e) => e.code === 'BAKERA LINGUA');
    expect(lingua).toBeDefined();

    for (const engine of SIXTEEN_INTELLIGENCE_ENGINES) {
      const result = executeIntelligenceEngine(engine.code, { targetLocale: 'es' });
      expect(result.engine).toBe(engine.code);
      expect(result.summary).toBeTruthy();
    }
  });

  it('maintains 100% translation parity across all 6 pure languages (vi, en, zh-CN, ja, ko, es) and pure Vietnamese terminology', () => {
    expect(SUPPORTED_LOCALES).toEqual(['vi', 'en', 'zh-CN', 'ja', 'ko', 'es']);
    expect(findMissingTranslations()).toEqual([]);
    expect(findTerminologyViolationsInVi()).toEqual([]);
    expect(TRANSLATIONS.vi.navCakeStudio).toBe('Thiết kế bánh 3D');
    expect(TRANSLATIONS.vi.dashboardTitle).toBe('Tổng quan');
    expect(TRANSLATIONS.vi.navWorkspace).toBe('Không gian làm việc');
    expect(TRANSLATIONS.vi.checkoutNow).toContain('Thanh toán');
    expect(TRANSLATIONS.vi.inventoryTitle).toContain('Quản lý kho');
    expect(TRANSLATIONS.vi.productionTitle).toContain('Sản xuất');
    expect(TRANSLATIONS.es.navCakeStudio).toBe('Diseño 3D');
    expect(formatVnd(125000, 'es')).toContain('125');
  });
});
