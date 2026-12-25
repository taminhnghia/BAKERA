/**
 * BAKERA Privacy-Safe Client Analytics & Business Intelligence Tracker
 *
 * Respects user privacy/opt-out preference and stores recent non-PII events
 * in localStorage for demo KPI computation without external tracking SDKs.
 * Always labels derived metrics clearly as session/demo telemetry.
 */

export type AnalyticsEventName =
  | 'homepage_view'
  | 'search'
  | 'zero_result_search'
  | 'category_view'
  | 'product_view'
  | 'store_view'
  | 'recommendation_impression'
  | 'recommendation_click'
  | 'upsell_selected'
  | 'cross_sell_selected'
  | 'bundle_created'
  | 'map_interaction'
  | 'bakery_map_click'
  | 'map_error'
  | 'favorite_toggle'
  | 'favorite_added'
  | 'add_to_cart'
  | 'checkout_start'
  | 'checkout_started'
  | 'purchase'
  | 'purchase_completed'
  | 'reorder_completed'
  | 'subscription_create'
  | 'subscription_created'
  | 'cake_design_action'
  | 'quote_request';

export interface AnalyticsEvent {
  name: AnalyticsEventName;
  props?: Record<string, string | number | boolean | null>;
  ts: string;
}

export interface SessionBiKpis {
  totalEvents: number;
  productViews: number;
  categoryViews: number;
  recImpressions: number;
  recClicks: number;
  recommendationCtrPct: number;
  upsellSelections: number;
  crossSellSelections: number;
  addToCartCount: number;
  checkoutStartedCount: number;
  purchaseCompletedCount: number;
  attachRatePct: number;
  conversionRatePct: number;
  zeroResultSearches: number;
  totalSearches: number;
  searchExitRatePct: number;
  dataSource: 'local_session_demo';
}

const STORAGE_KEY = 'bakera_analytics_events';
const MAX_STORED = 200;

export function isAnalyticsEnabled(): boolean {
  try {
    return localStorage.getItem('bakera_personalization_opt_in') !== 'false';
  } catch {
    return true;
  }
}

export function trackEvent(
  name: AnalyticsEventName,
  props?: Record<string, string | number | boolean | null>,
): void {
  if (typeof window === 'undefined') return;
  if (!isAnalyticsEnabled() && name !== 'map_error' && name !== 'zero_result_search') return;

  const evt: AnalyticsEvent = {
    name,
    props,
    ts: new Date().toISOString(),
  };

  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    const list: AnalyticsEvent[] = raw ? JSON.parse(raw) : [];
    list.unshift(evt);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(list.slice(0, MAX_STORED)));
  } catch {
    // Non-fatal in private browsing / quota limits
  }
}

export function getRecentAnalyticsEvents(): AnalyticsEvent[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? (JSON.parse(raw) as AnalyticsEvent[]) : [];
  } catch {
    return [];
  }
}

export function clearAnalyticsEvents(): void {
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch {
    // ignore
  }
}

export function computeSessionBiKpis(events = getRecentAnalyticsEvents()): SessionBiKpis {
  const count = (...names: AnalyticsEventName[]) =>
    events.filter((e) => names.includes(e.name)).length;

  const productViews = count('product_view');
  const categoryViews = count('category_view');
  const recImpressions = count('recommendation_impression');
  const recClicks = count('recommendation_click');
  const upsellSelections = count('upsell_selected');
  const crossSellSelections = count('cross_sell_selected');
  const addToCartCount = count('add_to_cart');
  const checkoutStartedCount = count('checkout_start', 'checkout_started');
  const purchaseCompletedCount = count('purchase', 'purchase_completed');
  const zeroResultSearches = count('zero_result_search');
  const totalSearches = count('search') + zeroResultSearches;

  const pct = (num: number, den: number) => (den > 0 ? Number(((num / den) * 100).toFixed(1)) : 0);

  return {
    totalEvents: events.length,
    productViews,
    categoryViews,
    recImpressions,
    recClicks,
    recommendationCtrPct: pct(recClicks, recImpressions),
    upsellSelections,
    crossSellSelections,
    addToCartCount,
    checkoutStartedCount,
    purchaseCompletedCount,
    attachRatePct: pct(upsellSelections + crossSellSelections, Math.max(addToCartCount, 1)),
    conversionRatePct: pct(purchaseCompletedCount, productViews),
    zeroResultSearches,
    totalSearches,
    searchExitRatePct: pct(zeroResultSearches, totalSearches),
    dataSource: 'local_session_demo',
  };
}
