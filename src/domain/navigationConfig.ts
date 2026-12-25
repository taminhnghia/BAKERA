/**
 * Dynamic Mega Menu Engine driven by Master Data & CMS configuration.
 *
 * Supports 7 primary groups, multi-level links, locale labels, seasonal flags,
 * regional visibility, badges, ordering, enable/disable toggles, and deep links.
 * Editable at runtime in Growth Workspace (persisted in localStorage, no redeploy needed).
 */
import type { SupportedLocale } from './i18n.ts';
import { MARKETPLACE_CATEGORIES } from './taxonomy.ts';
import { MOMENT_OCCASIONS } from './consumerCollections.ts';

export type MegaMenuGroupId =
  | 'market'
  | 'occasions'
  | 'services'
  | 'office'
  | 'discover'
  | 'promotions'
  | 'partners';

export interface MegaMenuLinkItem {
  id: string;
  labelVi: string;
  labelEn: string;
  to: string;
  subtitleVi?: string;
  badge?: string;
  enabled: boolean;
  order: number;
  regions?: string[]; // empty = all regions
}

export interface MegaMenuGroup {
  id: MegaMenuGroupId;
  labelVi: string;
  labelEn: string;
  to: string;
  badge?: string;
  enabled: boolean;
  order: number;
  featuredImage?: string;
  featuredTitleVi?: string;
  featuredSubtitleVi?: string;
  featuredTo?: string;
  children: MegaMenuLinkItem[];
}

export const MEGA_MENU_STORAGE_KEY = 'bakera_mega_menu_v2';

export function getDefaultMegaMenuGroups(): MegaMenuGroup[] {
  const consumerCategories = MARKETPLACE_CATEGORIES.filter((c) => c.id !== 'all' && !c.isB2B)
    .slice(0, 8)
    .map((c, idx) => ({
      id: `cat-${c.id}`,
      labelVi: c.labelVi,
      labelEn: c.labelEn,
      to: `/market/${encodeURIComponent(c.id)}`,
      enabled: true,
      order: idx + 1,
    }));

  const topOccasions = MOMENT_OCCASIONS.slice(0, 8).map((o, idx) => ({
    id: `occ-${o.slug}`,
    labelVi: o.labelVi,
    labelEn: o.labelEn,
    to: `/moments/${o.slug}`,
    subtitleVi: o.recommendedCategory,
    enabled: true,
    order: idx + 1,
  }));

  return [
    {
      id: 'market',
      labelVi: 'Chợ bánh',
      labelEn: 'Market',
      to: '/market',
      enabled: true,
      order: 1,
      featuredImage: '/images/croissant-butter.jpg',
      featuredTitleVi: 'Bánh tươi nướng trong ngày',
      featuredSubtitleVi: 'Đặt lẻ từ 1 chiếc, giao lạnh tận nơi.',
      featuredTo: '/market?sameDay=true',
      children: [
        ...consumerCategories,
        { id: 'cat-fresh', labelVi: 'Giải cứu bánh tươi (-45%)', labelEn: 'Fresh Rescue', to: '/fresh', badge: 'Tiết kiệm', enabled: true, order: 20 },
      ],
    },
    {
      id: 'promotions',
      labelVi: 'Ưu đãi',
      labelEn: 'Deals',
      to: '/promotions',
      badge: 'Hot',
      enabled: true,
      order: 2,
      featuredImage: '/images/gift-box.jpg',
      featuredTitleVi: '50 mã ưu đãi & combo hời',
      featuredSubtitleVi: 'Điều kiện rõ ràng theo từng giá trị đơn hàng.',
      featuredTo: '/promotions',
      children: [
        { id: 'pr-all', labelVi: 'Tất cả mã giảm giá (50 mã)', labelEn: 'All Vouchers', to: '/promotions', badge: 'Mới', enabled: true, order: 1 },
        { id: 'pr-fresh', labelVi: 'Giờ vàng bánh tươi cuối ngày', labelEn: 'Fresh Rescue Deals', to: '/fresh', enabled: true, order: 2 },
        { id: 'pr-gift', labelVi: 'Hộp quà & combo tiết kiệm', labelEn: 'Gift Combos', to: '/corporate-gifts', enabled: true, order: 3 },
        { id: 'pr-sub', labelVi: 'Gói giao bánh định kỳ', labelEn: 'Subscriptions', to: '/subscriptions', enabled: true, order: 4 },
      ],
    },
    {
      id: 'occasions',
      labelVi: 'Dịp đặc biệt',
      labelEn: 'Occasions',
      to: '/moments',
      enabled: true,
      order: 3,
      featuredImage: '/images/cake-celebration.jpg',
      featuredTitleVi: 'Bộ sưu tập 20 dịp lễ & kỷ niệm',
      featuredSubtitleVi: 'Từ sinh nhật gia đình đến tiệc cưới & Tết.',
      featuredTo: '/moments',
      children: topOccasions,
    },
    {
      id: 'office',
      labelVi: 'Văn phòng',
      labelEn: 'Office',
      to: '/office',
      enabled: true,
      order: 4,
      featuredImage: '/images/office-teabreak.jpg',
      featuredTitleVi: 'Tea Break & bánh họp giao chuẩn giờ',
      featuredSubtitleVi: 'Gói linh hoạt từ 5 đến 100+ khách.',
      featuredTo: '/office',
      children: [
        { id: 'off-teabreak', labelVi: 'Combo Tea Break 10–100+ khách', labelEn: 'Tea Break Combos', to: '/office', enabled: true, order: 1 },
        { id: 'off-gifts', labelVi: 'Quà tặng doanh nghiệp', labelEn: 'Corporate Gifts', to: '/corporate-gifts', enabled: true, order: 2 },
        { id: 'off-sub', labelVi: 'Lịch giao văn phòng định kỳ', labelEn: 'Recurring Delivery', to: '/subscriptions', enabled: true, order: 3 },
        { id: 'off-party', labelVi: 'Công cụ tính tiệc công ty', labelEn: 'Party Planner', to: '/party-planner', enabled: true, order: 4 },
      ],
    },
    {
      id: 'services',
      labelVi: 'Dịch vụ',
      labelEn: 'Services',
      to: '/services',
      enabled: true,
      order: 5,
      children: [
        { id: 'sv-party', labelVi: 'Lập kế hoạch tiệc', labelEn: 'Party Planner', to: '/party-planner', enabled: true, order: 1 },
        { id: 'sv-req', labelVi: 'Đặt bánh theo yêu cầu', labelEn: 'Custom Cake Request', to: '/cake-request', enabled: true, order: 2 },
        { id: 'sv-studio', labelVi: 'Thiết kế bánh 3D (Phụ trợ)', labelEn: 'Cake Studio 3D', to: '/cake-studio', enabled: true, order: 3 },
        { id: 'sv-all', labelVi: 'Dịch vụ ngành bánh', labelEn: 'Bakery Services', to: '/services', enabled: true, order: 4 },
        { id: 'sv-pass', labelVi: 'Tra cứu Food Passport QR', labelEn: 'Food Passport QR', to: '/passport/FP-SGL-261225-01', enabled: true, order: 5 },
      ],
    },
    {
      id: 'discover',
      labelVi: 'Khám phá',
      labelEn: 'Discover',
      to: '/map',
      enabled: true,
      order: 6,
      children: [
        { id: 'ds-map', labelVi: 'Bản đồ tiệm bánh gần tôi', labelEn: 'Nearby Bakeries Map', to: '/map', enabled: true, order: 1 },
        { id: 'ds-journal', labelVi: 'Tạp chí nghề bánh', labelEn: 'Journal', to: '/journal', enabled: true, order: 2 },
        { id: 'ds-recipes', labelVi: 'Thư viện công thức', labelEn: 'Recipes', to: '/recipes', enabled: true, order: 3 },
        { id: 'ds-academy', labelVi: 'Học viện & Workshop', labelEn: 'Academy', to: '/academy', enabled: true, order: 4 },
        { id: 'ds-tools', labelVi: '40 công cụ làm bánh', labelEn: 'Bakery Tools', to: '/tools', enabled: true, order: 5 },
        { id: 'ds-community', labelVi: 'Cộng đồng người mê bánh', labelEn: 'Community', to: '/community', enabled: true, order: 6 },
      ],
    },
    {
      id: 'partners',
      labelVi: 'Đối tác',
      labelEn: 'Partners',
      to: '/workspace/dashboard',
      enabled: true,
      order: 7,
      children: [
        { id: 'pt-seller', labelVi: 'Kênh người bán & ERP', labelEn: 'Seller Center & ERP', to: '/workspace/dashboard', enabled: true, order: 1 },
        { id: 'pt-wholesale', labelVi: 'Mua sỉ B2B', labelEn: 'Wholesale B2B', to: '/wholesale', enabled: true, order: 2 },
        { id: 'pt-sup', labelVi: 'Nhà cung cấp nguyên liệu', labelEn: 'Suppliers', to: '/suppliers', enabled: true, order: 3 },
        { id: 'pt-eq', labelVi: 'Thiết bị & bảo trì', labelEn: 'Equipment', to: '/equipment', enabled: true, order: 4 },
        { id: 'pt-fac', labelVi: 'Nhà máy OEM / ODM', labelEn: 'Factories', to: '/factories', enabled: true, order: 5 },
        { id: 'pt-fran', labelVi: 'Nhượng quyền', labelEn: 'Franchise', to: '/franchise', enabled: true, order: 6 },
        { id: 'pt-exp', labelVi: 'Trung tâm Trải nghiệm', labelEn: 'Experience Center', to: '/experience', badge: 'Demo', enabled: true, order: 7 },
      ],
    },
  ];
}

export function loadMegaMenuGroups(): MegaMenuGroup[] {
  const defaults = getDefaultMegaMenuGroups();
  if (typeof window === 'undefined') return defaults;
  try {
    const raw = window.localStorage.getItem(MEGA_MENU_STORAGE_KEY);
    if (!raw) return defaults;
    const saved = JSON.parse(raw) as Array<{ id: string; enabled: boolean; order: number }>;
    if (!Array.isArray(saved)) return defaults;
    const map = new Map(saved.map((s) => [s.id, s]));
    return defaults
      .map((g) => {
        const override = map.get(g.id);
        return override ? { ...g, enabled: Boolean(override.enabled), order: Number(override.order) || g.order } : g;
      })
      .sort((a, b) => a.order - b.order);
  } catch {
    return defaults;
  }
}

export function saveMegaMenuOverrides(groups: MegaMenuGroup[]): void {
  if (typeof window === 'undefined') return;
  try {
    const compact = groups.map((g) => ({ id: g.id, enabled: g.enabled, order: g.order }));
    window.localStorage.setItem(MEGA_MENU_STORAGE_KEY, JSON.stringify(compact));
    window.dispatchEvent(new Event('bakera-menu-updated'));
  } catch {
    // ignore storage quota
  }
}

export function localizeMenuLabel(item: { labelVi: string; labelEn: string }, locale: SupportedLocale): string {
  return locale === 'en' ? item.labelEn : item.labelVi;
}
