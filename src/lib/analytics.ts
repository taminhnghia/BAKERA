/**
 * BAKERA Privacy-Safe Lightweight Client Analytics Tracker
 *
 * Respects user privacy/opt-out preference and stores recent non-PII events
 * in localStorage for debugging & diagnostics without external tracking SDKs.
 */

export type AnalyticsEventName =
  | 'homepage_view'
  | 'search'
  | 'zero_result_search'
  | 'category_view'
  | 'product_view'
  | 'store_view'
  | 'map_interaction'
  | 'map_error'
  | 'favorite_toggle'
  | 'add_to_cart'
  | 'checkout_start'
  | 'purchase'
  | 'subscription_create'
  | 'cake_design_action'
  | 'quote_request';

export interface AnalyticsEvent {
  name: AnalyticsEventName;
  props?: Record<string, string | number | boolean | null>;
  ts: string;
}

const STORAGE_KEY = 'bakera_analytics_events';
const MAX_STORED = 120;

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
