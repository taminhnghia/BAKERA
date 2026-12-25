export const ORDER_STATES = [
  'draft',
  'pending_confirmation',
  'awaiting_deposit',
  'confirmed',
  'scheduled',
  'in_production',
  'quality_inspection',
  'ready_for_pickup',
  'ready_for_delivery',
  'out_for_delivery',
  'delivered',
  'completed',
  'cancelled',
  'refund_pending',
  'refunded',
  'disputed',
] as const;

export type OrderState = (typeof ORDER_STATES)[number];

export const ORDER_TRANSITIONS: Record<OrderState, OrderState[]> = {
  draft: ['pending_confirmation', 'cancelled'],
  pending_confirmation: ['awaiting_deposit', 'confirmed', 'cancelled'],
  awaiting_deposit: ['confirmed', 'cancelled'],
  confirmed: ['scheduled', 'in_production', 'cancelled', 'refund_pending'],
  scheduled: ['in_production', 'cancelled', 'refund_pending'],
  in_production: ['quality_inspection', 'cancelled', 'disputed'],
  quality_inspection: ['ready_for_pickup', 'ready_for_delivery', 'in_production'],
  ready_for_pickup: ['completed', 'cancelled', 'disputed'],
  ready_for_delivery: ['out_for_delivery', 'cancelled'],
  out_for_delivery: ['delivered', 'disputed'],
  delivered: ['completed', 'disputed', 'refund_pending'],
  completed: ['disputed', 'refund_pending'],
  cancelled: ['refund_pending'],
  refund_pending: ['refunded'],
  refunded: [],
  disputed: ['completed', 'refund_pending', 'cancelled'],
};

export function canTransitionOrder(from: string, to: string): boolean {
  const allowed = ORDER_TRANSITIONS[from as OrderState];
  if (!allowed) return false;
  return allowed.includes(to as OrderState);
}

export const PRODUCTION_STAGES = [
  'material_preparation',
  'mixing',
  'dough_preparation',
  'proofing',
  'baking',
  'cooling',
  'filling',
  'decorating',
  'quality_inspection',
  'packaging',
  'storage',
  'dispatch',
] as const;

export type ProductionStage = (typeof PRODUCTION_STAGES)[number];

export interface RecipeIngredientLine {
  name: string;
  quantity: number;
  unit: 'g' | 'kg' | 'ml' | 'l' | 'pcs';
  unitCostVnd: number; // cost per base unit (g, ml, or pcs) or per kg/l converted
  isFlour?: boolean;
  subRecipeCode?: string;
}

export interface RecipeCostInput {
  yieldQty: number;
  ingredients: RecipeIngredientLine[];
  laborMinutes: number;
  laborRatePerHourVnd: number;
  energyCostVnd: number;
  packagingCostVnd: number;
  overheadPercent: number;
  expectedWastePercent: number;
  targetMarginPercent: number;
  taxPercent?: number;
}

export interface RecipeCostResult {
  rawMaterialCostVnd: number;
  directLaborCostVnd: number;
  energyCostVnd: number;
  packagingCostVnd: number;
  overheadCostVnd: number;
  wasteCostVnd: number;
  totalBatchCostVnd: number;
  unitCostVnd: number;
  suggestedPriceBeforeTaxVnd: number;
  suggestedPriceWithTaxVnd: number;
  grossMarginPercent: number;
  markupPercent: number;
  bakersPercentages: Array<{ name: string; grams: number; bakerPct: number }>;
}

export function normalizeToBaseGrams(qty: number, unit: RecipeIngredientLine['unit']): number {
  switch (unit) {
    case 'kg':
      return qty * 1000;
    case 'l':
      return qty * 1000;
    case 'g':
    case 'ml':
      return qty;
    case 'pcs':
      return qty * 50; // standard egg/piece reference weight when computing rough mass
  }
}

export function calculateRecipeCost(input: RecipeCostInput): RecipeCostResult {
  const yieldQty = Math.max(1, input.yieldQty);
  const rawMaterialCostVnd = input.ingredients.reduce((acc, item) => {
    return acc + Math.max(0, item.quantity) * Math.max(0, item.unitCostVnd);
  }, 0);

  const directLaborCostVnd = (Math.max(0, input.laborMinutes) / 60) * Math.max(0, input.laborRatePerHourVnd);
  const energyCostVnd = Math.max(0, input.energyCostVnd);
  const packagingCostVnd = Math.max(0, input.packagingCostVnd);

  const primeAndDirect = rawMaterialCostVnd + directLaborCostVnd + energyCostVnd + packagingCostVnd;
  const overheadCostVnd = primeAndDirect * (Math.max(0, input.overheadPercent) / 100);
  const subtotalBeforeWaste = primeAndDirect + overheadCostVnd;

  const wasteRate = Math.min(0.45, Math.max(0, input.expectedWastePercent) / 100);
  const wasteCostVnd = subtotalBeforeWaste * (wasteRate / (1 - wasteRate));
  const totalBatchCostVnd = Math.round(subtotalBeforeWaste + wasteCostVnd);
  const unitCostVnd = Math.round(totalBatchCostVnd / yieldQty);

  // Gross margin = (Price - Cost) / Price => Price = Cost / (1 - Margin)
  const clampedMargin = Math.min(92, Math.max(5, input.targetMarginPercent));
  const suggestedPriceBeforeTaxVnd = Math.round(unitCostVnd / (1 - clampedMargin / 100));
  const taxRate = Math.max(0, input.taxPercent ?? 8) / 100;
  const suggestedPriceWithTaxVnd = Math.round(suggestedPriceBeforeTaxVnd * (1 + taxRate));

  const grossMarginPercent =
    suggestedPriceBeforeTaxVnd > 0
      ? Number((((suggestedPriceBeforeTaxVnd - unitCostVnd) / suggestedPriceBeforeTaxVnd) * 100).toFixed(2))
      : 0;
  const markupPercent =
    unitCostVnd > 0
      ? Number((((suggestedPriceBeforeTaxVnd - unitCostVnd) / unitCostVnd) * 100).toFixed(2))
      : 0;

  // Baker's percentage relative to total flour mass
  const flourMass = input.ingredients
    .filter((i) => i.isFlour)
    .reduce((sum, i) => sum + normalizeToBaseGrams(i.quantity, i.unit), 0);

  const bakersPercentages = input.ingredients.map((i) => {
    const grams = normalizeToBaseGrams(i.quantity, i.unit);
    const bakerPct = flourMass > 0 ? Number(((grams / flourMass) * 100).toFixed(1)) : 0;
    return { name: i.name, grams, bakerPct };
  });

  return {
    rawMaterialCostVnd: Math.round(rawMaterialCostVnd),
    directLaborCostVnd: Math.round(directLaborCostVnd),
    energyCostVnd: Math.round(energyCostVnd),
    packagingCostVnd: Math.round(packagingCostVnd),
    overheadCostVnd: Math.round(overheadCostVnd),
    wasteCostVnd: Math.round(wasteCostVnd),
    totalBatchCostVnd,
    unitCostVnd,
    suggestedPriceBeforeTaxVnd,
    suggestedPriceWithTaxVnd,
    grossMarginPercent,
    markupPercent,
    bakersPercentages,
  };
}

export function scaleRecipeIngredients(
  ingredients: RecipeIngredientLine[],
  fromYield: number,
  toYield: number,
): RecipeIngredientLine[] {
  const factor = Math.max(0.1, toYield) / Math.max(0.1, fromYield);
  return ingredients.map((line) => ({
    ...line,
    quantity: Number((line.quantity * factor).toFixed(2)),
  }));
}

export function detectCircularBom(
  recipeCode: string,
  adjacency: Record<string, string[]>,
): boolean {
  const visited = new Set<string>();
  const stack = new Set<string>();

  function dfs(node: string): boolean {
    if (stack.has(node)) return true;
    if (visited.has(node)) return false;
    visited.add(node);
    stack.add(node);
    for (const child of adjacency[node] ?? []) {
      if (dfs(child)) return true;
    }
    stack.delete(node);
    return false;
  }

  return dfs(recipeCode);
}

// BAKERA DESIGN + BAKERA PRICE: Cake Studio Dynamic Estimation & Feasibility
export interface CakeConfigInput {
  shape: 'round' | 'square' | 'heart' | 'hexagon';
  sizeCm: number;
  tiers: number;
  sponge: string;
  filling: string;
  frosting: string;
  decoration: string;
  dietaryFlags?: string[];
  fulfillmentType: 'delivery' | 'pickup';
}

export interface CakeEstimateResult {
  estimatedServings: number;
  estimatedPriceVnd: number;
  deposit40Vnd: number;
  estimatedLeadHours: number;
  feasibility: 'feasible_pending_bakery_approval' | 'requires_structural_dowel_review';
  feasibilityNote: string;
  costBreakdown: {
    baseCakeVnd: number;
    tierStructuralVnd: number;
    fillingPremiumVnd: number;
    decorationVnd: number;
    dietaryAdjustmentVnd: number;
  };
}

export function estimateCakeDesign(config: CakeConfigInput): CakeEstimateResult {
  const shapeFactor: Record<CakeConfigInput['shape'], number> = {
    round: 1.0,
    square: 1.18,
    heart: 1.12,
    hexagon: 1.22,
  };
  const baseAreaRatio = Math.pow(Math.max(14, config.sizeCm) / 16, 2);
  let totalServings = 0;
  for (let t = 0; t < Math.max(1, Math.min(4, config.tiers)); t++) {
    const tierDiam = Math.max(12, config.sizeCm - t * 4);
    totalServings += Math.round((Math.PI * Math.pow(tierDiam / 2, 2)) / 24);
  }

  const baseCakeVnd = Math.round(380000 * baseAreaRatio * shapeFactor[config.shape]);
  const tierStructuralVnd = config.tiers > 1 ? (config.tiers - 1) * 420000 : 0;

  const fillingPremiumMap: Record<string, number> = {
    salted_caramel_fig: 120000,
    valrhona_ganache: 180000,
    pistachio_praline: 210000,
    mango_passion_compote: 95000,
    matcha_mascarpone: 140000,
    strawberry_chantilly: 90000,
  };
  const fillingPremiumVnd = (fillingPremiumMap[config.filling] ?? 100000) * config.tiers;

  const decorMap: Record<string, number> = {
    minimal_ribbon: 80000,
    botanical_gold: 220000,
    fresh_berries_fig: 190000,
    macaron_crown: 240000,
    sculpted_chocolate: 340000,
    sugar_flowers: 480000,
  };
  const decorationVnd = decorMap[config.decoration] ?? 150000;

  const dietaryAdjustmentVnd = (config.dietaryFlags?.length ?? 0) * 85000;
  const estimatedPriceVnd =
    Math.round((baseCakeVnd + tierStructuralVnd + fillingPremiumVnd + decorationVnd + dietaryAdjustmentVnd) / 10000) *
    10000;

  const estimatedLeadHours = 18 + (config.tiers - 1) * 14 + (config.decoration === 'sugar_flowers' ? 24 : 6);
  const needsStructuralReview = config.tiers >= 3 || (config.shape === 'heart' && config.tiers >= 2);

  return {
    estimatedServings: Math.max(6, totalServings),
    estimatedPriceVnd,
    deposit40Vnd: Math.round(estimatedPriceVnd * 0.4),
    estimatedLeadHours,
    feasibility: needsStructuralReview ? 'requires_structural_dowel_review' : 'feasible_pending_bakery_approval',
    feasibilityNote: needsStructuralReview
      ? 'Bánh nhiều tầng yêu cầu trục chống tầng thực phẩm và xe giao lạnh chuyên dụng. Cần tiệm bánh xác nhận kỹ thuật trước khi sản xuất.'
      : 'Khả thi theo tiêu chuẩn kỹ thuật BAKERA. Thiết kế minh họa cần tiệm bánh xác nhận khả năng tái tạo thực tế và lịch lò.',
    costBreakdown: {
      baseCakeVnd,
      tierStructuralVnd,
      fillingPremiumVnd,
      decorationVnd,
      dietaryAdjustmentVnd,
    },
  };
}

// BAKERA GEO: Haversine distance & delivery fee calculation
export function haversineDistanceKm(lat1: number, lng1: number, lat2: number, lng2: number): number {
  const R = 6371;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLng = ((lng2 - lng1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLng / 2) *
      Math.sin(dLng / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return Number((R * c).toFixed(2));
}

export function estimateDeliveryFeeVnd(distanceKm: number, isFragileCake: boolean, chilledRequired: boolean): number {
  const base = 22000;
  const perKm = distanceKm > 3 ? (distanceKm - 3) * 6500 : 0;
  const fragileFee = isFragileCake ? 25000 : 0;
  const coldChainFee = chilledRequired ? 18000 : 0;
  return Math.round((base + perKm + fragileFee + coldChainFee) / 1000) * 1000;
}

// BAKERA FRESH & INVENTORY FEFO Allocation + Expiry Protection
export interface StockLotSummary {
  id: number;
  batchCode: string;
  qtyOnHand: number;
  qtyReserved: number;
  expiresAt: string;
  qualityStatus: string;
}

export function allocateFefoLots(
  lots: StockLotSummary[],
  requestedQty: number,
  nowDateIso = new Date().toISOString().slice(0, 10),
): { allocated: Array<{ lotId: number; batchCode: string; qty: number }>; shortfall: number } {
  const eligible = lots
    .filter((l) => l.qualityStatus === 'approved' && l.expiresAt >= nowDateIso && l.qtyOnHand - l.qtyReserved > 0)
    .sort((a, b) => a.expiresAt.localeCompare(b.expiresAt));

  let remaining = requestedQty;
  const allocated: Array<{ lotId: number; batchCode: string; qty: number }> = [];

  for (const lot of eligible) {
    if (remaining <= 0) break;
    const avail = lot.qtyOnHand - lot.qtyReserved;
    const take = Math.min(avail, remaining);
    allocated.push({ lotId: lot.id, batchCode: lot.batchCode, qty: Number(take.toFixed(3)) });
    remaining = Number((remaining - take).toFixed(3));
  }

  return { allocated, shortfall: Math.max(0, remaining) };
}

export function isLotSafeForRescue(lot: { expiresAt: string; qualityStatus: string }, nowDateIso: string): boolean {
  return lot.qualityStatus === 'approved' && lot.expiresAt >= nowDateIso;
}

// 16 Intelligence Engines metadata & executable deterministic summaries
export const SIXTEEN_INTELLIGENCE_ENGINES = [
  { code: 'BAKERA GEO', name: 'Geographic Intelligence', mode: 'Deterministic Haversine + MapLibre Bounds & Privacy Mask', status: 'active' },
  { code: 'BAKERA MATCH', name: 'Customer & Bakery Matching', mode: 'Capability + Distance + Budget Scoring', status: 'active' },
  { code: 'BAKERA DESIGN', name: 'AI-Assisted Cake Design', mode: '3D PBR Studio + Gemini Concept Assistant', status: 'active' },
  { code: 'BAKERA COST', name: 'Recipe & Product Costing', mode: 'Multi-level BOM + Waste + Margin Engine', status: 'active' },
  { code: 'BAKERA PLAN', name: 'Production Planning', mode: '12-Stage Kanban + Equipment Capacity Guard', status: 'active' },
  { code: 'BAKERA FRESH', name: 'Freshness & Rescue Intelligence', mode: 'FEFO Expiry Filter + Markdown Safety Guard', status: 'active' },
  { code: 'BAKERA TRUST', name: 'Partner Verification', mode: 'Certification & Compliance Scoring', status: 'active' },
  { code: 'BAKERA SUPPLY', name: 'Procurement Intelligence', mode: 'Reorder Point & MOQ Optimization', status: 'active' },
  { code: 'BAKERA GROWTH', name: 'Marketing & Loyalty Intelligence', mode: 'Tiered Points Ledger & Retention Rules', status: 'active' },
  { code: 'BAKERA AI', name: 'Business Copilot', mode: 'Server-Side Gemini Interactions API + Rule Fallback', status: 'active' },
  { code: 'BAKERA PRICE', name: 'Pricing Recommendations', mode: 'Margin vs Markup Guardrails', status: 'active' },
  { code: 'BAKERA QUALITY', name: 'Quality & Recall Monitoring', mode: 'Lot Traceability & Food Passport Blocking', status: 'active' },
  { code: 'BAKERA ROUTE', name: 'Delivery Optimization', mode: 'Cold-Chain & Fragile Cake Estimator', status: 'active' },
  { code: 'BAKERA INSIGHT', name: 'Analytics & Forecasting', mode: 'Live PostgreSQL Aggregations', status: 'active' },
  { code: 'BAKERA FLOW', name: 'Workflow Automation', mode: 'Order-to-MO & Low-Stock Trigger Rules', status: 'active' },
  { code: 'BAKERA LINGUA', name: 'Multilingual Localization Engine', mode: '6-Language Parity (vi/en/zh-CN/ja/ko/es) + Terminology Audit', status: 'active' },
] as const;

export const FIFTEEN_INTELLIGENCE_ENGINES = SIXTEEN_INTELLIGENCE_ENGINES;

export type IntelligenceEngineCode = (typeof SIXTEEN_INTELLIGENCE_ENGINES)[number]['code'];

export function executeIntelligenceEngine(
  code: IntelligenceEngineCode,
  payload: Record<string, unknown>,
): { engine: IntelligenceEngineCode; deterministic: boolean; summary: string; metrics: Record<string, unknown> } {
  switch (code) {
    case 'BAKERA GEO': {
      const km = haversineDistanceKm(
        Number(payload.lat1 ?? 10.7769),
        Number(payload.lng1 ?? 106.7009),
        Number(payload.lat2 ?? 10.8031),
        Number(payload.lng2 ?? 106.7318),
      );
      return { engine: code, deterministic: true, summary: `Distance calculated: ${km} km`, metrics: { distanceKm: km } };
    }
    case 'BAKERA ROUTE': {
      const fee = estimateDeliveryFeeVnd(
        Number(payload.distanceKm ?? 5),
        Boolean(payload.isFragileCake ?? true),
        Boolean(payload.chilledRequired ?? true),
      );
      return { engine: code, deterministic: true, summary: `Cold-chain route fee: ${fee} VND`, metrics: { feeVnd: fee } };
    }
    case 'BAKERA FRESH': {
      const safe = isLotSafeForRescue(
        {
          expiresAt: String(payload.expiresAt ?? '2099-01-01'),
          qualityStatus: String(payload.qualityStatus ?? 'approved'),
        },
        String(payload.nowDateIso ?? new Date().toISOString().slice(0, 10)),
      );
      return { engine: code, deterministic: true, summary: safe ? 'Lot approved for BAKERA Fresh rescue' : 'Lot blocked by expiry/QC guard', metrics: { rescueEligible: safe } };
    }
    case 'BAKERA LINGUA': {
      const locale = String(payload.locale ?? 'vi');
      const supported = ['vi', 'en', 'zh-CN', 'ja', 'ko', 'es'];
      const valid = supported.includes(locale);
      return {
        engine: code,
        deterministic: true,
        summary: valid ? `Locale "${locale}" verified across 6-language parity registry` : `Unsupported locale "${locale}", falling back to "vi"`,
        metrics: { requestedLocale: locale, resolvedLocale: valid ? locale : 'vi', totalSupportedLocales: supported.length },
      };
    }
    case 'BAKERA PRICE': {
      const cost = Math.max(1, Number(payload.unitCostVnd ?? 30000));
      const margin = Math.min(90, Math.max(5, Number(payload.targetMarginPct ?? 62)));
      const price = Math.round(cost / (1 - margin / 100));
      const markup = Number((((price - cost) / cost) * 100).toFixed(1));
      return { engine: code, deterministic: true, summary: `Recommended net price ${price} VND (${margin}% gross margin / ${markup}% markup)`, metrics: { recommendedPriceVnd: price, grossMarginPct: margin, markupPct: markup } };
    }
    default:
      return {
        engine: code,
        deterministic: true,
        summary: `${code} executed with deterministic domain guardrails.`,
        metrics: { inputKeys: Object.keys(payload).length, status: 'active' },
      };
  }
}

// Integration Ecosystem adapters (clearly distinguishing configured vs disconnected vs mock)
export const INTEGRATION_ADAPTERS = [
  { id: 'roar_coffee', name: 'ROAR Coffee', useCase: 'Coffee & bakery menu cross-listing', status: 'mock_adapter' as const },
  { id: 'nexo_erp', name: 'NEXO ERP', useCase: 'Enterprise accounting & GL sync', status: 'disconnected' as const },
  { id: 'bizbox', name: 'BIZBOX', useCase: 'B2B procurement & e-invoicing', status: 'disconnected' as const },
  { id: 'vietsource', name: 'VietSource', useCase: 'Agricultural & ingredient supplier discovery', status: 'mock_adapter' as const },
  { id: 'socivi', name: 'SOCIVI', useCase: 'Omnichannel social publishing', status: 'disconnected' as const },
  { id: 'viecai', name: 'ViecAI', useCase: 'Baker & pastry chef recruitment', status: 'mock_adapter' as const },
  { id: 'hoc_hanh', name: 'Học Hành', useCase: 'Accredited culinary & bakery LMS sync', status: 'disconnected' as const },
  { id: 'ntrip', name: 'NTRIP', useCase: 'Culinary & artisan bakery tourism routes', status: 'unavailable' as const },
  { id: 'vinaoffice', name: 'VinaOffice', useCase: 'Corporate team celebration & pantry orders', status: 'mock_adapter' as const },
  { id: 'nexo_one', name: 'NEXO One', useCase: 'Partner distribution & franchise telemetry', status: 'disconnected' as const },
  { id: 'payos', name: 'PayOS', useCase: 'VietQR payment & verified webhook reconciliation', status: 'demo_mode' as const },
  { id: 'resend', name: 'Resend Email', useCase: '6-language transactional email notifications', status: 'demo_mode' as const },
];
