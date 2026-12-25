/**
 * BAKERA Read-Only Beta Demo Fallback Catalog (SMP04.1 §07 & SMP04 §19)
 *
 * Strictly isolated from live PostgreSQL records.
 * Used ONLY when PostgreSQL is unconfigured AND explicit beta fallback mode is active
 * (never silently hides a commercial production database failure!).
 *
 * Contains 540 deterministic products (30 per category × 18 SMP04.1 categories),
 * referencing real local image assets stored in the repository.
 */
import { MARKETPLACE_CATEGORIES, VIETNAM_PROVINCES_34 } from './taxonomy.ts';

export interface MarketplaceProductDTO {
  id: number;
  organizationId: number;
  slug: string;
  sku: string;
  name: string;
  nameEn: string;
  category: string;
  subCategory: string;
  description: string;
  priceVnd: number;
  wholesalePriceVnd: number;
  moq: number;
  unit: string;
  servings: number;
  stockQty: number;
  imageUrl: string;
  rating: number;
  isFeatured: boolean;
  isActive: boolean;
  isRescueEligible: boolean;
  rescuePriceVnd: number | null;
  rescuePickupWindow: string | null;
  allergens: string[];
  dietary: string[];
  variants: Array<{ label: string; priceDeltaVnd: number }>;
  bakeryName: string;
  bakerySlug: string;
  bakeryCity: string;
  bakeryDistrict: string;
  sameDayEligible: boolean;
  isDemoFallback?: boolean;
}

/** Accent-insensitive Vietnamese search normalizer (strips diacritics and normalizes đ/Đ). */
export function normalizeSearchText(input: string): string {
  return (input || '')
    .toLowerCase()
    .replace(/đ/g, 'd')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9\s]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

const IMAGE_BY_CATEGORY: Record<string, string[]> = {
  'Celebration Cakes': ['/src/assets/images/product_celebration_cake_1798177944958.jpg', '/src/assets/images/product_mousse_pastry_1798177947044.jpg'],
  'Croissants': ['/src/assets/images/product_croissant_viennoiserie_1798177943713.jpg', '/brand/bakera-thumbnail.jpg'],
  'Sourdough': ['/src/assets/images/product_sourdough_artisan_1798177945194.jpg', '/src/assets/images/hero_artisan_bakery_1798177944529.jpg'],
  'Mousse Cakes': ['/src/assets/images/product_mousse_pastry_1798177947044.jpg', '/src/assets/images/product_celebration_cake_1798177944958.jpg'],
  'Tarts': ['/src/assets/images/product_mousse_pastry_1798177947044.jpg', '/src/assets/images/product_croissant_viennoiserie_1798177943713.jpg'],
  'Baguettes': ['/src/assets/images/product_sourdough_artisan_1798177945194.jpg', '/src/assets/images/bakery_workshop_kitchen_1798177946578.jpg'],
  'Vietnamese Bakery': ['/src/assets/images/hero_artisan_bakery_1798177944529.jpg', '/src/assets/images/product_sourdough_artisan_1798177945194.jpg'],
  'Cookies': ['/src/assets/images/product_croissant_viennoiserie_1798177943713.jpg', '/src/assets/images/hero_artisan_bakery_1798177944529.jpg'],
  'Savory Bakery': ['/src/assets/images/product_sourdough_artisan_1798177945194.jpg', '/src/assets/images/product_croissant_viennoiserie_1798177943713.jpg'],
  'Healthy & Vegan': ['/src/assets/images/product_sourdough_artisan_1798177945194.jpg', '/src/assets/images/product_mousse_pastry_1798177947044.jpg'],
  'Gift Boxes': ['/brand/bakera-thumbnail.jpg', '/src/assets/images/product_celebration_cake_1798177944958.jpg'],
  'Seasonal Specials': ['/src/assets/images/product_celebration_cake_1798177944958.jpg', '/brand/bakera-thumbnail.jpg'],
  'Frozen Bakery Products': ['/src/assets/images/bakery_workshop_kitchen_1798177946578.jpg', '/src/assets/images/product_croissant_viennoiserie_1798177943713.jpg'],
  'Flour': ['/src/assets/images/bakery_workshop_kitchen_1798177946578.jpg', '/src/assets/images/product_sourdough_artisan_1798177945194.jpg'],
  'Dairy & Chocolate': ['/src/assets/images/product_mousse_pastry_1798177947044.jpg', '/src/assets/images/bakery_workshop_kitchen_1798177946578.jpg'],
  'Packaging': ['/brand/bakera-logo-cream.jpg', '/brand/bakera-thumbnail.jpg'],
  'Bakery Equipment': ['/src/assets/images/bakery_workshop_kitchen_1798177946578.jpg', '/src/assets/images/hero_artisan_bakery_1798177944529.jpg'],
  'Coffee Pairing': ['/src/assets/images/product_croissant_viennoiserie_1798177943713.jpg', '/src/assets/images/hero_artisan_bakery_1798177944529.jpg'],
};

const DEMO_PARTNERS = [
  { id: 901, name: 'Maison Dorée Artisan (Demo)', slug: 'maison-doree-demo', district: 'Quận 1' },
  { id: 902, name: 'Lò Men Tự Nhiên Saigon (Demo)', slug: 'lo-men-tu-nhien-demo', district: 'Thảo Điền' },
  { id: 903, name: 'Tiệm Bánh Mùa Thu Hà Nội (Demo)', slug: 'tiem-banh-mua-thu-demo', district: 'Tây Hồ' },
  { id: 904, name: 'Đà Lạt Patisserie Studio (Demo)', slug: 'da-lat-patisserie-demo', district: 'Phường 1' },
  { id: 905, name: 'BAKERA Supply & OEM Hub (Demo)', slug: 'bakera-oem-hub-demo', district: 'Bình Thạnh' },
  { id: 906, name: 'Bếp Bánh Hạnh Phúc Đà Nẵng (Demo)', slug: 'bep-banh-hanh-phuc-demo', district: 'Hải Châu' },
];

const FLAVOR_MODIFIERS = [
  ['Bơ Pháp AOP', 'French AOP Butter', 0],
  ['Vani Madagascar', 'Madagascar Vanilla', 15000],
  ['Matcha Uji Nhật', 'Uji Matcha', 25000],
  ['Socola đen 70%', 'Dark Chocolate 70%', 20000],
  ['Hạt dẻ cười Rang', 'Roasted Pistachio', 35000],
  ['Dâu tây Đà Lạt', 'Dalat Strawberry', 18000],
  ['Caramel Muối Biển', 'Salted Caramel', 12000],
  ['Chanh dây & Xoài', 'Passionfruit Mango', 16000],
  ['Hạnh nhân Nướng', 'Toasted Almond', 22000],
  ['Nguyên cám Mật ong', 'Wholewheat Honey', 10000],
] as const;

const PRICE_BASE_BY_CAT: Record<string, { price: number; unit: string; moq: number; allergens: string[] }> = {
  'Celebration Cakes': { price: 480000, unit: 'ổ', moq: 2, allergens: ['Gluten', 'Dairy', 'Eggs'] },
  'Croissants': { price: 58000, unit: 'chiếc', moq: 12, allergens: ['Gluten', 'Dairy', 'Eggs'] },
  'Sourdough': { price: 115000, unit: 'ổ 750g', moq: 6, allergens: ['Gluten'] },
  'Mousse Cakes': { price: 145000, unit: 'phần', moq: 8, allergens: ['Gluten', 'Dairy', 'Eggs'] },
  'Tarts': { price: 95000, unit: 'chiếc', moq: 10, allergens: ['Gluten', 'Dairy', 'Eggs'] },
  'Baguettes': { price: 42000, unit: 'ổ', moq: 15, allergens: ['Gluten'] },
  'Vietnamese Bakery': { price: 68000, unit: 'hộp', moq: 10, allergens: ['Gluten', 'Eggs'] },
  'Cookies': { price: 85000, unit: 'hộp 180g', moq: 12, allergens: ['Gluten', 'Dairy', 'Nuts'] },
  'Savory Bakery': { price: 52000, unit: 'chiếc', moq: 15, allergens: ['Gluten', 'Dairy'] },
  'Healthy & Vegan': { price: 125000, unit: 'ổ 500g', moq: 8, allergens: ['Nuts'] },
  'Gift Boxes': { price: 420000, unit: 'hộp quà', moq: 10, allergens: ['Gluten', 'Dairy', 'Nuts'] },
  'Seasonal Specials': { price: 360000, unit: 'hộp', moq: 8, allergens: ['Gluten', 'Eggs'] },
  'Frozen Bakery Products': { price: 680000, unit: 'thùng 30 chiếc', moq: 3, allergens: ['Gluten', 'Dairy'] },
  'Flour': { price: 540000, unit: 'bao 25kg', moq: 3, allergens: ['Gluten'] },
  'Dairy & Chocolate': { price: 390000, unit: 'gói 1kg', moq: 4, allergens: ['Dairy', 'Soy'] },
  'Packaging': { price: 240000, unit: 'lốc 50 hộp', moq: 5, allergens: [] },
  'Bakery Equipment': { price: 2950000, unit: 'bộ', moq: 1, allergens: [] },
  'Coffee Pairing': { price: 62000, unit: 'chiếc', moq: 20, allergens: ['Gluten', 'Dairy'] },
};

const REAL_CATEGORIES = MARKETPLACE_CATEGORIES.filter((c) => c.id !== 'all');
const MAJOR_CITIES = VIETNAM_PROVINCES_34.filter((p) => p.isMajorHub).map((p) => p.nameVi);

let cachedCatalog: MarketplaceProductDTO[] | null = null;

/** Generates and caches 540 deterministic read-only beta demo products (30 × 18 categories). */
export function getDemoFallbackCatalog(): MarketplaceProductDTO[] {
  if (cachedCatalog) return cachedCatalog;

  const items: MarketplaceProductDTO[] = [];
  let seq = 1;

  for (const cat of REAL_CATEGORIES) {
    const imgs = IMAGE_BY_CATEGORY[cat.id] || ['/brand/bakera-thumbnail.jpg'];
    const baseCfg = PRICE_BASE_BY_CAT[cat.id] || { price: 95000, unit: 'chiếc', moq: 6, allergens: ['Gluten'] };

    for (let i = 0; i < 30; i++) {
      const mod = FLAVOR_MODIFIERS[i % FLAVOR_MODIFIERS.length];
      const partner = DEMO_PARTNERS[(seq + i) % DEMO_PARTNERS.length];
      const city = MAJOR_CITIES[(seq + i) % MAJOR_CITIES.length];
      const tierStep = Math.floor(i / 10); // 0, 1, 2
      const unitPrice = baseCfg.price + mod[2] + tierStep * Math.round(baseCfg.price * 0.14);
      const isRescue = !['Flour', 'Dairy & Chocolate', 'Packaging', 'Bakery Equipment', 'Frozen Bakery Products'].includes(cat.id) && i % 4 === 0;
      const tierLabelVi = tierStep === 0 ? 'Tiêu chuẩn' : tierStep === 1 ? 'Signature' : 'Reserve';
      const tierLabelEn = tierStep === 0 ? 'Classic' : tierStep === 1 ? 'Signature' : 'Reserve';

      items.push({
        id: 10000 + seq,
        organizationId: partner.id,
        slug: `demo-${cat.id.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-${String(i + 1).padStart(2, '0')}`,
        sku: `BKD-${String(seq).padStart(4, '0')}`,
        name: `${cat.labelVi} — ${mod[0]} (${tierLabelVi})`,
        nameEn: `${cat.labelEn} — ${mod[1]} (${tierLabelEn})`,
        category: cat.id,
        subCategory: tierLabelEn,
        description: `[Dữ liệu Beta Demo] ${cat.description} Phiên bản ${mod[0]} tuyển chọn dành cho bản xem trước không kết nối DB.`,
        priceVnd: unitPrice,
        wholesalePriceVnd: Math.round(unitPrice * 0.78),
        moq: baseCfg.moq,
        unit: baseCfg.unit,
        servings: cat.id === 'Celebration Cakes' ? 8 + tierStep * 4 : cat.id === 'Gift Boxes' ? 6 + tierStep * 3 : 1,
        stockQty: 12 + ((seq * 7) % 45),
        imageUrl: imgs[i % imgs.length],
        rating: Number((4.5 + ((seq + i) % 5) * 0.1).toFixed(1)),
        isFeatured: i < 2,
        isActive: true,
        isRescueEligible: isRescue,
        rescuePriceVnd: isRescue ? Math.round(unitPrice * 0.55) : null,
        rescuePickupWindow: isRescue ? '18:30 – 20:30 hôm nay' : null,
        allergens: baseCfg.allergens,
        dietary: cat.id === 'Healthy & Vegan' ? ['Ít đường', 'Healthy'] : ['Nướng tươi trong ngày'],
        variants: [
          { label: 'Tiêu chuẩn', priceDeltaVnd: 0 },
          { label: 'Hộp quà Vàng Kem', priceDeltaVnd: 35000 },
        ],
        bakeryName: partner.name,
        bakerySlug: partner.slug,
        bakeryCity: city,
        bakeryDistrict: partner.district,
        sameDayEligible: true,
        isDemoFallback: true,
      });
      seq++;
    }
  }

  cachedCatalog = items;
  return items;
}
