/**
 * BAKERA Global Commerce Graph & Smart Recommendation Engine
 *
 * Rule-based & content-based engine (zero paid external AI API required).
 * Connects Products, Categories, Subcategories, Collections, Bakeries, Occasions,
 * Accessories, Services, Combos, Cake Templates, Promotions, Recipes & Articles.
 *
 * Honesty rules:
 * - Never fabricates purchase co-occurrence stats. When transaction history is
 *   insufficient, complementary rows carry the explicit label "Gợi ý kết hợp".
 * - Never auto-adds or auto-upgrades items.
 */
import type { DemoBakeryDTO, MarketplaceProductDTO } from './demoCatalog.ts';
import { normalizeSearchText } from './demoCatalog.ts';
import { MARKETPLACE_CATEGORIES, MARKETPLACE_GROUPS_32 } from './taxonomy.ts';
import { getOccasionCollections, getOfficeCombos, MOMENT_OCCASIONS } from './consumerCollections.ts';

export type CommerceEntityType =
  | 'Product'
  | 'Category'
  | 'Subcategory'
  | 'Collection'
  | 'Bakery'
  | 'Branch'
  | 'Brand'
  | 'Occasion'
  | 'Service'
  | 'Accessory'
  | 'Promotion'
  | 'Bundle'
  | 'Subscription'
  | 'Recipe'
  | 'Article'
  | 'Workshop'
  | 'CakeTemplate'
  | 'Location';

export type CommerceRelationType =
  | 'RELATED_TO'
  | 'SIMILAR_TO'
  | 'COMPLEMENTS'
  | 'FREQUENTLY_BOUGHT_WITH'
  | 'UPGRADE_TO'
  | 'BELONGS_TO'
  | 'SUITABLE_FOR'
  | 'AVAILABLE_AT'
  | 'PART_OF_BUNDLE'
  | 'FEATURED_IN'
  | 'NEARBY'
  | 'ALTERNATIVE_TO'
  | 'SUBSCRIBE_TO'
  | 'HAS_PROMOTION'
  | 'CUSTOMIZABLE_WITH';

export interface CommerceGraphEdge {
  id: string;
  fromType: CommerceEntityType;
  fromId: string;
  relation: CommerceRelationType;
  toType: CommerceEntityType;
  toId: string;
  source: 'auto_rule' | 'content_tag' | 'admin_manual' | 'vendor_manual';
  weight: number; // 0..100
  status: 'active' | 'paused' | 'expired';
  validUntil: string | null;
  displayRule: string;
  isSponsored?: boolean;
  labelVi: string;
}

export interface UpsellOption {
  id: string;
  type: 'larger_size' | 'premium_flavor' | 'gift_box' | 'combo_pack' | 'subscription' | 'custom_decor';
  titleVi: string;
  benefitVi: string;
  priceDeltaVnd: number;
  resultingPriceVnd: number;
  termsVi: string;
  targetPath?: string;
}

export interface ContentArticleLink {
  id: string;
  slug: string;
  titleVi: string;
  category: string;
  readMinutes: number;
  excerpt: string;
  imageUrl: string;
  author: string;
  date: string;
  relatedCategories: string[];
  relatedOccasions: string[];
  relatedProductKeywords: string[];
  relatedToolsPath?: string;
  relatedStudioTemplate?: string;
  body: string[];
}

export const CONTENT_COMMERCE_ARTICLES: ContentArticleLink[] = [
  {
    id: 'art-sourdough-tropics',
    slug: 'kiem-soat-nhiet-do-bot-sourdough-viet-nam',
    titleVi: 'Kiểm soát nhiệt độ bột (DDT) và độ ẩm 80% khi làm Sourdough tại khí hậu Việt Nam',
    category: 'Kỹ thuật lên men',
    readMinutes: 7,
    author: 'Bếp trưởng Nguyễn Quốc Bảo · BAKERA Editorial',
    date: '2026-12-18',
    imageUrl: '/images/sourdough-loaf.jpg',
    excerpt: 'Tại TP.HCM và Hà Nội mùa nóng, nhiệt độ phòng 30–33°C khiến lên men nhanh gấp 2.4 lần. Bí quyết ổn định ruột bánh dai giòn.',
    relatedCategories: ['Sourdough', 'Baguettes', 'Healthy & Vegan'],
    relatedOccasions: ['weekend-family', 'healthy-treat'],
    relatedProductKeywords: ['sourdough', 'nguyen cam', 'baguette'],
    relatedToolsPath: '/tools/dough-hydration',
    body: [
      'Khi nhiệt độ môi trường vượt 29°C, men tự nhiên (Levain) phát triển acid nhanh hơn tốc độ thủy phân tinh bột, dễ gây tình trạng vỏ nhạt màu nhưng ruột quá chua.',
      'Giải pháp chuẩn hóa trong xưởng BAKERA là cố định nhiệt độ bột mục tiêu (DDT) ở mức 24–25°C thông qua công thức nước đá và kiểm soát thời gian nghỉ lạnh.',
      'Kết hợp tủ ủ lạnh 4°C trong 14–16 giờ giúp tăng hương vị phức hợp và chủ động lịch nướng sáng 5:00 AM mỗi ngày.',
    ],
  },
  {
    id: 'art-birthday-cake-guide',
    slug: 'cach-chon-size-banh-sinh-nhat-phu-hop-so-khach',
    titleVi: 'Cách chọn đường kính bánh sinh nhật, vị kem ít ngọt và phụ kiện đồng điệu cho 6–50 khách',
    category: 'Cẩm nang chọn bánh',
    readMinutes: 5,
    author: 'Ban Biên tập Tiêu dùng BAKERA',
    date: '2026-12-20',
    imageUrl: '/images/cake-celebration.jpg',
    excerpt: 'Bảng quy đổi chuẩn kích thước bánh kem từ Bento 10cm đến bánh 2 tầng, kèm gợi ý nến ánh vàng và hộp quà tặng đồng bộ.',
    relatedCategories: ['Celebration Cakes', 'Mousse Cakes', 'Party Accessories'],
    relatedOccasions: ['birthday', 'office-birthday', 'baby-shower'],
    relatedProductKeywords: ['banh kem', 'bento', 'nen', 'cupcake'],
    relatedStudioTemplate: '/cake-studio',
    body: [
      'Một chiếc bánh 16cm cao 10cm thường cắt đẹp cho 6–8 khách; 20cm cho 12–16 khách; còn tiệc từ 25 người trở lên nên chọn bánh 2 tầng hoặc kết hợp bánh trung tâm với tháp cupcake.',
      'Nếu tiệc có trẻ nhỏ hoặc người lớn tuổi, ưu tiên cốt bánh bông lan Nhật ít ngọt, kem tươi whipping sữa hoặc mousse trái cây Đà Lạt thay vì kem bơ đặc.',
      'Đừng quên bộ phụ kiện đồng điệu gồm nến số ánh vàng, topper mica và bộ đĩa dao dĩa gỗ để tiết kiệm thời gian chuẩn bị trước giờ thổi nến.',
    ],
  },
  {
    id: 'art-office-teabreak',
    slug: 'thuc-don-tea-break-van-phong-chuan-chuyen-nghiep',
    titleVi: 'Xây dựng thực đơn Tea Break văn phòng gọn đẹp, dễ ăn và tối ưu ngân sách mỗi khách',
    category: 'Sự kiện & Văn phòng',
    readMinutes: 6,
    author: 'Tư vấn Tiệc Doanh nghiệp BAKERA',
    date: '2026-12-15',
    imageUrl: '/images/office-teabreak.jpg',
    excerpt: 'Tỷ lệ vàng 50% bánh mặn – 50% bánh ngọt mini kèm trà lạnh hoặc Cold Brew giúp hội thảo tỉnh táo suốt 3 giờ.',
    relatedCategories: ['Coffee Pairing', 'Croissants', 'Savory Bakery'],
    relatedOccasions: ['corporate-event', 'grand-opening', 'office-birthday'],
    relatedProductKeywords: ['croissant', 'quiche', 'tea break', 'tra'],
    relatedToolsPath: '/office',
    body: [
      'Với khung ngân sách 45.000đ–75.000đ/khách, mỗi người nên có 2–3 miếng bánh mini cầm tay sạch sẽ (mini croissant, tart trái cây, quiche mặn) và 1 phần đồ uống lạnh.',
      'Nên đặt giao trước giờ nghỉ giải lao 30 phút để đội ngũ văn phòng bày khay đẹp mắt và giữ được độ giòn của vỏ bánh ngàn lớp.',
      'Doanh nghiệp tổ chức họp định kỳ hằng tuần có thể chuyển sang gói giao định kỳ để tiết kiệm thời gian đặt lại và xuất hóa đơn VAT tập trung.',
    ],
  },
  {
    id: 'art-fefo-food-passport',
    slug: 'food-passport-qr-va-kho-lanh-an-toan-thuc-pham',
    titleVi: 'Mã QR Food Passport & kho FEFO: Cách đọc thông tin an toàn thực phẩm trước khi đặt bánh',
    category: 'An toàn thực phẩm',
    readMinutes: 5,
    author: 'Đội ngũ QA/QC BAKERA',
    date: '2026-12-05',
    imageUrl: '/images/gift-box.jpg',
    excerpt: 'Hiểu rõ ngày sản xuất, hạn sử dụng, cảnh báo dị ứng gluten/bơ sữa/hạt và điều kiện bảo quản lạnh cho từng dòng bánh.',
    relatedCategories: ['Gift Boxes', 'Seasonal Specials', 'Healthy & Vegan'],
    relatedOccasions: ['tet', 'mid-autumn', 'mothers-day'],
    relatedProductKeywords: ['healthy', 'vegan', 'hop qua', 'tart'],
    body: [
      'Mỗi lô bánh tươi trên hệ thống có thể gắn mã QR Food Passport giúp khách hàng tra cứu xuất xứ nguyên liệu, hạn sử dụng và nhiệt độ bảo quản ngay trên điện thoại.',
      'Nếu trong gia đình có người dị ứng sữa, trứng, gluten hoặc các loại hạt, hãy kiểm tra nhãn dị ứng trước khi thêm vào giỏ và trao đổi trực tiếp với tiệm bánh.',
      'Kho xuất hàng theo nguyên tắc FEFO (hết hạn trước xuất trước) giúp bánh đến tay khách luôn đạt độ tươi tối ưu và giảm lãng phí thực phẩm.',
    ],
  },
];

/** Default manual + rule-based Commerce Graph edges powering cross-entity discovery */
export const DEFAULT_COMMERCE_GRAPH_EDGES: CommerceGraphEdge[] = [
  { id: 'edg-1', fromType: 'Category', fromId: 'Celebration Cakes', relation: 'COMPLEMENTS', toType: 'Category', toId: 'Party Accessories', source: 'auto_rule', weight: 95, status: 'active', validUntil: null, displayRule: 'Always on product detail & cart', labelVi: 'Gợi ý kết hợp' },
  { id: 'edg-2', fromType: 'Category', fromId: 'Celebration Cakes', relation: 'CUSTOMIZABLE_WITH', toType: 'CakeTemplate', toId: 'cake-studio', source: 'admin_manual', weight: 92, status: 'active', validUntil: null, displayRule: 'Show Cake Studio CTA', labelVi: 'Thiết kế riêng 3D' },
  { id: 'edg-3', fromType: 'Category', fromId: 'Mousse Cakes', relation: 'COMPLEMENTS', toType: 'Category', toId: 'Gift Boxes', source: 'auto_rule', weight: 88, status: 'active', validUntil: null, displayRule: 'Gift & anniversary context', labelVi: 'Gợi ý kết hợp' },
  { id: 'edg-4', fromType: 'Category', fromId: 'Croissants', relation: 'COMPLEMENTS', toType: 'Category', toId: 'Coffee Pairing', source: 'auto_rule', weight: 90, status: 'active', validUntil: null, displayRule: 'Breakfast & coffee pairing', labelVi: 'Gợi ý kết hợp' },
  { id: 'edg-5', fromType: 'Category', fromId: 'Sourdough', relation: 'SUBSCRIBE_TO', toType: 'Subscription', toId: 'weekly-bread', source: 'admin_manual', weight: 85, status: 'active', validUntil: null, displayRule: 'Repeat purchase suggestion', labelVi: 'Đặt định kỳ hàng tuần' },
  { id: 'edg-6', fromType: 'Category', fromId: 'Coffee Pairing', relation: 'PART_OF_BUNDLE', toType: 'Bundle', toId: 'office-combos', source: 'auto_rule', weight: 91, status: 'active', validUntil: null, displayRule: 'Corporate & tea break discovery', labelVi: 'Combo văn phòng' },
  { id: 'edg-7', fromType: 'Occasion', fromId: 'birthday', relation: 'SUITABLE_FOR', toType: 'Category', toId: 'Celebration Cakes', source: 'content_tag', weight: 98, status: 'active', validUntil: null, displayRule: 'Moments landing page', labelVi: 'Phù hợp dịp sinh nhật' },
  { id: 'edg-8', fromType: 'Occasion', fromId: 'wedding', relation: 'SUITABLE_FOR', toType: 'Service', toId: 'event-catering', source: 'content_tag', weight: 94, status: 'active', validUntil: null, displayRule: 'Wedding & large event', labelVi: 'Dịch vụ tiệc cưới' },
  { id: 'edg-9', fromType: 'Category', fromId: 'Tarts', relation: 'SIMILAR_TO', toType: 'Category', toId: 'Mousse Cakes', source: 'auto_rule', weight: 80, status: 'active', validUntil: null, displayRule: 'Dessert alternatives', labelVi: 'Lựa chọn tương tự' },
  { id: 'edg-10', fromType: 'Category', fromId: 'Healthy & Vegan', relation: 'FEATURED_IN', toType: 'Article', toId: 'art-fefo-food-passport', source: 'content_tag', weight: 84, status: 'active', validUntil: null, displayRule: 'Content commerce block', labelVi: 'Đọc cẩm nang liên quan' },
];

export interface RecommendationContext {
  city?: string;
  favoriteCategories?: string[];
  recentlyViewedSlugs?: string[];
  preferredBudgetMaxVnd?: number;
  occasionSlug?: string;
  excludeSlug?: string;
  limit?: number;
}

/** Rule-based & content-based scoring engine (transparent weights, zero fabricated co-occurrence) */
export function recommendProducts(
  source: MarketplaceProductDTO | null,
  catalog: MarketplaceProductDTO[],
  ctx: RecommendationContext = {},
): Array<MarketplaceProductDTO & { matchScore: number; reasonLabelVi: string }> {
  const limit = Math.min(Math.max(ctx.limit ?? 8, 1), 24);
  const srcTokens = source
    ? new Set(normalizeSearchText(`${source.name} ${source.subCategory} ${source.category}`).split(' ').filter((w) => w.length > 2))
    : new Set<string>();
  const favCats = new Set(ctx.favoriteCategories || []);
  const recentSlugs = new Set(ctx.recentlyViewedSlugs || []);
  const activeCity = ctx.city ? normalizeSearchText(ctx.city) : '';

  const scored: Array<MarketplaceProductDTO & { matchScore: number; reasonLabelVi: string }> = [];

  for (const cand of catalog) {
    if (!cand.isActive || cand.stockQty <= 0) continue;
    if (source && cand.slug === source.slug) continue;
    if (ctx.excludeSlug && cand.slug === ctx.excludeSlug) continue;
    // Do not push B2B machinery/bulk raw materials to casual retail consumers
    if (source && !source.isB2B && cand.isB2B) continue;

    let score = 0;
    const reasons: string[] = [];

    if (source) {
      if (cand.category === source.category) {
        score += 32;
        reasons.push('Cùng danh mục');
      }
      if (cand.organizationId === source.organizationId) {
        score += 14;
        reasons.push('Cùng tiệm bánh');
      }
      // Price similarity within ±35%
      const ratio = cand.priceVnd / Math.max(1, source.priceVnd);
      if (ratio >= 0.65 && ratio <= 1.35) {
        score += 16;
        if (!reasons.length) reasons.push('Cùng mức giá');
      }
      // Shared flavor / keyword tokens
      const candTokens = normalizeSearchText(`${cand.name} ${cand.subCategory}`).split(' ');
      let overlap = 0;
      for (const w of candTokens) {
        if (w.length > 2 && srcTokens.has(w)) overlap++;
      }
      if (overlap > 0) {
        score += Math.min(20, overlap * 5);
        reasons.push('Cùng hương vị');
      }
      // Shared occasion tags
      if (source.occasionTags?.length && cand.occasionTags?.some((o) => source.occasionTags?.includes(o))) {
        score += 14;
        reasons.push('Cùng dịp lễ');
      }
    } else {
      score += cand.isFeatured ? 22 : 8;
    }

    if (activeCity && normalizeSearchText(cand.bakeryCity) === activeCity) {
      score += 18;
      reasons.push('Giao gần bạn');
    }
    if (ctx.occasionSlug && cand.occasionTags?.includes(ctx.occasionSlug)) {
      score += 24;
      reasons.push('Phù hợp dịp đã chọn');
    }
    if (favCats.has(cand.category)) {
      score += 12;
      reasons.push('Hợp sở thích');
    }
    if (ctx.preferredBudgetMaxVnd && cand.priceVnd <= ctx.preferredBudgetMaxVnd) {
      score += 8;
    }
    if (recentSlugs.has(cand.slug)) {
      score -= 10; // De-duplicate already-viewed items slightly so discovery stays fresh
    }
    if (cand.isRescueEligible) score += 5;
    if (cand.sameDayEligible) score += 4;

    if (score > 0) {
      scored.push({
        ...cand,
        matchScore: score,
        reasonLabelVi: reasons[0] || 'Gợi ý kết hợp',
      });
    }
  }

  return scored
    .sort((a, b) => b.matchScore - a.matchScore || b.rating - a.rating)
    .slice(0, limit);
}

/** Transparent upsell options (explicit price delta, extra value, never auto-applied) */
export function getSmartUpsells(product: {
  name: string;
  category: string;
  priceVnd: number;
  servings?: number;
  slug: string;
}): UpsellOption[] {
  const basePrice = Math.max(20000, product.priceVnd);
  const isCake = /cake|mousse|tart/i.test(product.category);
  const out: UpsellOption[] = [];

  if (isCake) {
    const largerDelta = Math.round(basePrice * 0.35 / 1000) * 1000;
    out.push({
      id: `up-size-${product.slug}`,
      type: 'larger_size',
      titleVi: `Nâng size lớn hơn (+${Math.max(4, (product.servings || 6) * 0.5)} phần)`,
      benefitVi: 'Phù hợp tiệc đông người hơn, tiết kiệm ~15% trên mỗi khẩu phần.',
      priceDeltaVnd: largerDelta,
      resultingPriceVnd: basePrice + largerDelta,
      termsVi: 'Xác nhận lại kích thước với tiệm khi đặt.',
    });
    out.push({
      id: `up-custom-${product.slug}`,
      type: 'custom_decor',
      titleVi: 'Thiết kế riêng 3D trong Cake Studio',
      benefitVi: 'Tự chọn dáng bánh, tầng, màu kem, lời chúc và phụ kiện ánh vàng.',
      priceDeltaVnd: 0,
      resultingPriceVnd: basePrice,
      termsVi: 'Báo giá cuối cùng do tiệm xác nhận trước khi làm.',
      targetPath: '/cake-studio',
    });
  }

  out.push({
    id: `up-gift-${product.slug}`,
    type: 'gift_box',
    titleVi: 'Nâng cấp Hộp quà Vàng Kem & thiệp viết tay',
    benefitVi: 'Túi giữ nhiệt sang trọng, ruy băng lụa và thiệp lời chúc riêng.',
    priceDeltaVnd: 35000,
    resultingPriceVnd: basePrice + 35000,
    termsVi: 'Có thể chọn ngay ở tùy chọn quy cách bên trên.',
  });

  if (!isCake || basePrice < 280000) {
    const subPrice = Math.round(basePrice * 4 * 0.9 / 1000) * 1000;
    out.push({
      id: `up-sub-${product.slug}`,
      type: 'subscription',
      titleVi: 'Gói giao định kỳ 4 tuần (tiết kiệm tham khảo 10%)',
      benefitVi: 'Chủ động đổi ngày, tạm dừng hoặc hủy bất kỳ lúc nào.',
      priceDeltaVnd: subPrice - basePrice,
      resultingPriceVnd: subPrice,
      termsVi: 'Không tự động trừ tiền khi chưa xác nhận kỳ giao.',
      targetPath: '/subscriptions',
    });
  }

  return out;
}

/** Contextual cross-sell items — labeled truthfully as "Gợi ý kết hợp" (never fake purchase history) */
export function getSmartCrossSells(
  product: MarketplaceProductDTO | { category: string; occasionTags?: string[]; slug: string },
  catalog: MarketplaceProductDTO[],
  limit = 4,
): MarketplaceProductDTO[] {
  const cat = product.category;
  const targetCats: string[] =
    cat === 'Celebration Cakes'
      ? ['Party Accessories', 'Cookies', 'Gift Boxes']
      : cat === 'Mousse Cakes' || cat === 'Tarts'
        ? ['Coffee Pairing', 'Gift Boxes', 'Party Accessories']
        : cat === 'Croissants' || cat === 'Baguettes' || cat === 'Sourdough'
          ? ['Coffee Pairing', 'Cookies', 'Healthy & Vegan']
          : cat === 'Coffee Pairing'
            ? ['Savory Bakery', 'Croissants', 'Gift Boxes']
            : ['Gift Boxes', 'Party Accessories', 'Coffee Pairing'];

  const results: MarketplaceProductDTO[] = [];
  for (const tCat of targetCats) {
    const match = catalog.find(
      (p) =>
        p.isActive &&
        !p.isB2B &&
        p.stockQty > 0 &&
        p.category === tCat &&
        p.slug !== product.slug &&
        !results.some((r) => r.slug === p.slug),
    );
    if (match) results.push(match);
    if (results.length >= limit) break;
  }
  return results;
}

export function getRelatedArticles(category: string, limit = 3): ContentArticleLink[] {
  const direct = CONTENT_COMMERCE_ARTICLES.filter((a) => a.relatedCategories.includes(category));
  const rest = CONTENT_COMMERCE_ARTICLES.filter((a) => !a.relatedCategories.includes(category));
  return [...direct, ...rest].slice(0, limit);
}

/** Category Discovery 360 metadata connecting subcategories, collections, occasions, bakeries & articles */
export function getCategoryDiscovery360(
  categoryId: string,
  catalog: MarketplaceProductDTO[],
  bakeries: DemoBakeryDTO[],
) {
  const catDef = MARKETPLACE_CATEGORIES.find((c) => c.id === categoryId) || MARKETPLACE_CATEGORIES[0];
  const groups = MARKETPLACE_GROUPS_32.filter((g) =>
    categoryId === 'all' ? g.audience === 'consumer' : g.marketplaceCategory === categoryId,
  );
  const subCategories = groups.flatMap((g) => g.subCategories.map((sc) => ({ ...sc, groupId: g.id })));
  const relatedCategories = MARKETPLACE_CATEGORIES.filter(
    (c) => c.id !== 'all' && c.id !== categoryId && !c.isB2B,
  ).slice(0, 6);
  const matchingProducts = categoryId === 'all'
    ? catalog.filter((p) => !p.isB2B)
    : catalog.filter((p) => p.category === categoryId);
  const bakerySlugs = new Set(matchingProducts.slice(0, 120).map((p) => p.bakerySlug));
  const specializedBakeries = bakeries
    .filter((b) => bakerySlugs.has(b.slug) || (categoryId === 'all' && ['bakery', 'home_baker'].includes(b.businessType)))
    .slice(0, 6);
  const collections = getOccasionCollections()
    .filter((col) => {
      const occ = MOMENT_OCCASIONS.find((o) => o.slug === col.occasionSlug);
      return categoryId === 'all' || occ?.recommendedCategory === categoryId;
    })
    .slice(0, 4);
  const occasions = MOMENT_OCCASIONS.filter(
    (o) => categoryId === 'all' || o.recommendedCategory === categoryId,
  ).slice(0, 6);
  const officeCombos = categoryId === 'Coffee Pairing' || categoryId === 'all' ? getOfficeCombos().slice(0, 4) : [];
  const articles = getRelatedArticles(categoryId, 3);
  const prices = matchingProducts.map((p) => p.priceVnd);
  const minPrice = prices.length ? Math.min(...prices) : 0;
  const maxPrice = prices.length ? Math.max(...prices) : 0;

  return {
    category: catDef,
    subCategories: subCategories.slice(0, 15),
    relatedCategories,
    specializedBakeries,
    collections,
    occasions,
    officeCombos,
    articles,
    totalProducts: matchingProducts.length,
    priceRangeVnd: { min: minPrice, max: maxPrice },
  };
}
