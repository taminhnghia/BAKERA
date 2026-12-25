/**
 * Dynamic Homepage Section Manager configuration.
 *
 * Allows enabling/disabling sections, reordering, audience/region targeting,
 * and schedule previews at runtime without redeploying the frontend.
 */

export type HomepageSectionId =
  | 'promotions'
  | 'same_day'
  | 'occasions_compact'
  | 'best_sellers'
  | 'bakeries_near'
  | 'budget_and_new'
  | 'office_combos'
  | 'rescue'
  | 'collections'
  | 'services_duo'
  | 'cake_studio_secondary'
  | 'editorial'
  | 'accessories'
  | 'recently_viewed'
  | 'partner_cta';

export interface HomepageSectionConfig {
  id: HomepageSectionId;
  titleVi: string;
  descriptionVi: string;
  enabled: boolean;
  order: number;
  audience: 'all' | 'consumer' | 'office' | 'partner';
  regionFilter?: string; // empty = all provinces
  startDate?: string; // YYYY-MM-DD optional schedule
  endDate?: string;
}

export const HOMEPAGE_CONFIG_STORAGE_KEY = 'bakera_homepage_sections_v2';

export const DEFAULT_HOMEPAGE_SECTIONS: HomepageSectionConfig[] = [
  { id: 'promotions', titleVi: 'Ưu đãi nổi bật hôm nay', descriptionVi: 'Mã giảm giá & combo hời dễ sao chép', enabled: true, order: 1, audience: 'consumer' },
  { id: 'same_day', titleVi: 'Giao nhanh trong ngày', descriptionVi: 'Bánh nướng mới sáng nay gần bạn', enabled: true, order: 2, audience: 'consumer' },
  { id: 'occasions_compact', titleVi: 'Dịp lễ & sự kiện (gọn)', descriptionVi: 'Thanh cuộn ngang 6 dịp phổ biến nhất', enabled: true, order: 3, audience: 'consumer' },
  { id: 'best_sellers', titleVi: 'Được yêu thích nhất', descriptionVi: 'Bánh bán chạy, điểm cao từ cộng đồng', enabled: true, order: 4, audience: 'consumer' },
  { id: 'bakeries_near', titleVi: 'Tiệm bánh gần bạn', descriptionVi: 'Tiệm thủ công, chuỗi và bếp tại gia', enabled: true, order: 5, audience: 'consumer' },
  { id: 'budget_and_new', titleVi: 'Dưới 100.000đ & Mới ra lò', descriptionVi: 'Hai cụm bánh dễ chọn mỗi ngày', enabled: true, order: 6, audience: 'consumer' },
  { id: 'office_combos', titleVi: 'Bánh văn phòng & Tea Break', descriptionVi: 'Combo giao chuẩn giờ 5–100+ khách', enabled: true, order: 7, audience: 'office' },
  { id: 'rescue', titleVi: 'Giải cứu bánh tươi cuối ngày', descriptionVi: 'Ưu đãi tiết kiệm khung 18:00–20:30', enabled: true, order: 8, audience: 'consumer' },
  { id: 'collections', titleVi: 'Bộ sưu tập theo mùa', descriptionVi: 'Các chủ đề được tuyển chọn', enabled: true, order: 9, audience: 'consumer' },
  { id: 'services_duo', titleVi: 'Đặt định kỳ & Lập tiệc', descriptionVi: 'Subscription và Party Planner', enabled: true, order: 10, audience: 'consumer' },
  { id: 'cake_studio_secondary', titleVi: 'Thiết kế bánh 3D (Phụ trợ)', descriptionVi: 'Công cụ phụ trợ khi cần đặt bánh riêng', enabled: true, order: 11, audience: 'consumer' },
  { id: 'editorial', titleVi: 'Tạp chí, công thức & Học viện', descriptionVi: 'Nội dung cảm hứng nghề bánh', enabled: true, order: 12, audience: 'all' },
  { id: 'accessories', titleVi: 'Phụ kiện tiệc, nến & topper', descriptionVi: 'Hoàn thiện bàn tiệc chỉ với 1 lần đặt', enabled: true, order: 13, audience: 'consumer' },
  { id: 'recently_viewed', titleVi: 'Sản phẩm bạn vừa xem', descriptionVi: 'Lưu cục bộ theo quyền riêng tư', enabled: true, order: 14, audience: 'consumer' },
  { id: 'partner_cta', titleVi: 'Hệ sinh thái người bán & B2B', descriptionVi: 'Kênh người bán, ERP và nguồn nguyên liệu', enabled: true, order: 15, audience: 'partner' },
];

export function loadHomepageSections(): HomepageSectionConfig[] {
  if (typeof window === 'undefined') return [...DEFAULT_HOMEPAGE_SECTIONS];
  try {
    const raw = window.localStorage.getItem(HOMEPAGE_CONFIG_STORAGE_KEY);
    if (!raw) return [...DEFAULT_HOMEPAGE_SECTIONS];
    const saved = JSON.parse(raw) as Partial<HomepageSectionConfig>[];
    if (!Array.isArray(saved)) return [...DEFAULT_HOMEPAGE_SECTIONS];
    const byId = new Map(saved.filter((s) => s.id).map((s) => [s.id!, s]));
    return DEFAULT_HOMEPAGE_SECTIONS.map((def) => {
      const ov = byId.get(def.id);
      if (!ov) return def;
      return {
        ...def,
        enabled: typeof ov.enabled === 'boolean' ? ov.enabled : def.enabled,
        order: typeof ov.order === 'number' ? ov.order : def.order,
        regionFilter: typeof ov.regionFilter === 'string' ? ov.regionFilter : def.regionFilter,
        startDate: typeof ov.startDate === 'string' ? ov.startDate : def.startDate,
        endDate: typeof ov.endDate === 'string' ? ov.endDate : def.endDate,
      };
    }).sort((a, b) => a.order - b.order);
  } catch {
    return [...DEFAULT_HOMEPAGE_SECTIONS];
  }
}

export function saveHomepageSections(sections: HomepageSectionConfig[]): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(HOMEPAGE_CONFIG_STORAGE_KEY, JSON.stringify(sections));
    window.dispatchEvent(new Event('bakera-homepage-updated'));
  } catch {
    // ignore storage quota
  }
}

export function isSectionVisibleForContext(
  section: HomepageSectionConfig,
  city: string,
  refDate = new Date(),
): boolean {
  if (!section.enabled) return false;
  if (section.regionFilter && section.regionFilter.trim() && section.regionFilter !== city) {
    return false;
  }
  const today = refDate.toISOString().slice(0, 10);
  if (section.startDate && today < section.startDate) return false;
  if (section.endDate && today > section.endDate) return false;
  return true;
}
