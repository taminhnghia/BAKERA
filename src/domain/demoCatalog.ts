/**
 * BAKERA Read-Only Beta Demo Fallback Catalog & 500 Demo Bakeries (SMP04.1 + Consumer-First Revolution)
 *
 * Strictly isolated from live PostgreSQL records.
 * Used ONLY when PostgreSQL is unconfigured AND explicit beta fallback mode is active
 * (never silently hides a commercial production database failure!).
 *
 * Targets:
 * - 500 deterministic demo bakeries/partners across all 34 Vietnamese provinces (home_baker privacy masked)
 * - 3,000 deterministic demo products across 32 groups / 160 sub-categories
 * - All image URLs served from /images/*.jpg (production-safe on Vercel)
 * - Retail consumer MOQ is ALWAYS 1; wholesaleMoq applies ONLY to B2B wholesale channel.
 */
import { MARKETPLACE_GROUPS_32, VIETNAM_PROVINCES_34 } from './taxonomy.ts';
import { getProductImageGallery } from './mediaAssets.ts';

export interface MarketplaceProductDTO {
  id: number;
  organizationId: number;
  slug: string;
  sku: string;
  name: string;
  nameEn: string;
  category: string;
  groupId?: string;
  subCategory: string;
  description: string;
  priceVnd: number;
  wholesalePriceVnd: number;
  moq: number;
  retailMoq?: number;
  unit: string;
  servings: number;
  stockQty: number;
  imageUrl: string;
  gallery?: string[];
  mediaAssetId?: string;
  brandName?: string;
  weightGrams?: number;
  dimensions?: string;
  shelfLifeHours?: number;
  storageVi?: string;
  prepTimeMinutes?: number;
  returnPolicyVi?: string;
  ingredientsVi?: string;
  nutritionVerified?: boolean;
  requiresConfig?: boolean;
  customizationOptions?: {
    allowCakeMessage: boolean;
    allowColorPick: boolean;
    allowReferenceUpload: boolean;
    suggestedFillings: string[];
  };
  rating: number;
  isFeatured: boolean;
  isActive: boolean;
  isRescueEligible: boolean;
  rescuePriceVnd: number | null;
  rescuePickupWindow: string | null;
  allergens: string[];
  dietary: string[];
  occasionTags?: string[];
  variants: Array<{ label: string; priceDeltaVnd: number }>;
  bakeryName: string;
  bakerySlug: string;
  bakeryCity: string;
  bakeryDistrict: string;
  sameDayEligible: boolean;
  isB2B?: boolean;
  isDemoFallback?: boolean;
}

export interface DemoBakeryDTO {
  id: number;
  slug: string;
  name: string;
  businessType: 'bakery' | 'home_baker' | 'franchise' | 'factory' | 'supplier' | 'equipment_vendor' | 'academy';
  city: string;
  district: string;
  address: string;
  hideExactAddress: boolean;
  lat: number;
  lng: number;
  deliveryRadiusKm: number;
  rating: number;
  reviewCount: number;
  openingHours: string;
  sameDayEligible: boolean;
  verified: boolean;
  hasPromo: boolean;
  specialties: string[];
  coverImage: string;
  description: string;
  certifications: string[];
  capabilities: string[];
  isDemoFallback: true;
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

const BAKERY_PREFIXES = [
  'Tiệm Bánh',
  'Lò Bánh Thủ Công',
  'Maison',
  'Bếp Bánh',
  'Atelier',
  'Patisserie',
  'Nhà Bánh',
  'Artisan Bakehouse',
];

const BAKERY_NAMES = [
  'Ánh Kem', 'Mùa Thu', 'Bơ Vàng', 'Men Tự Nhiên', 'Hương Quế', 'Hoa Sữa', 'Cỏ Mật',
  'Lá Dứa', 'Gió Biển', 'Nắng Sớm', 'Sương Mai', 'Tuyết Trắng', 'Hạnh Phúc', 'Bình An',
  'Vani Ấm', 'Mật Ong', 'Đường Nâu', 'Hạt Mầm', 'Lúa Mạch', 'Gạo Nếp', 'Trà Chiều',
];

const DISTRICTS_BY_CITY: Record<string, string[]> = {
  'TP. Hồ Chí Minh': ['Quận 1', 'Quận 3', 'Thảo Điền', 'Phú Nhuận', 'Bình Thạnh', 'Quận 7', 'Tân Bình'],
  'Hà Nội': ['Hoàn Kiếm', 'Tây Hồ', 'Cầu Giấy', 'Ba Đình', 'Đống Đa', 'Hai Bà Trưng'],
  'Đà Nẵng': ['Hải Châu', 'Sơn Trà', 'Thanh Khê', 'Ngũ Hành Sơn'],
  'Hải Phòng': ['Hồng Bàng', 'Ngô Quyền', 'Lê Chân'],
  'Cần Thơ': ['Ninh Kiều', 'Cái Răng', 'Bình Thủy'],
  'Huế': ['Thuận Hóa', 'Phú Xuân'],
};

function deterministicJitter(seed: number, range: number): number {
  const x = Math.sin(seed * 12.9898 + 78.233) * 43758.5453;
  return (x - Math.floor(x) - 0.5) * range;
}

const COVER_IMAGES = [
  '/images/hero-bakery.jpg',
  '/images/cake-celebration.jpg',
  '/images/croissant-butter.jpg',
  '/images/sourdough-loaf.jpg',
  '/images/mousse-pastry.jpg',
  '/images/fruit-tart.jpg',
  '/images/gift-box.jpg',
  '/images/office-teabreak.jpg',
  '/images/party-accessories.jpg',
];

let cachedBakeries: DemoBakeryDTO[] | null = null;
/** Generates and caches 500 deterministic demo bakeries/partners across all 34 Vietnamese provinces. */
export function getDemoFallbackBakeries(): DemoBakeryDTO[] {
  if (cachedBakeries) return cachedBakeries;

  const out: DemoBakeryDTO[] = [];
  const businessTypes: DemoBakeryDTO['businessType'][] = [
    'bakery', 'bakery', 'bakery', 'home_baker', 'home_baker', 'franchise', 'bakery', 'supplier', 'factory', 'academy',
  ];

  for (let i = 1; i <= 500; i++) {
    // Weight major hubs slightly higher while guaranteeing all 34 provinces have representation
    const province =
      i <= VIETNAM_PROVINCES_34.length
        ? VIETNAM_PROVINCES_34[i - 1]
        : VIETNAM_PROVINCES_34[(i * 7 + (i % 5 === 0 ? 26 : 0)) % VIETNAM_PROVINCES_34.length];
    const bType = businessTypes[(i - 1) % businessTypes.length];
    const districts = DISTRICTS_BY_CITY[province.nameVi] || ['Trung tâm', 'Phường 1', 'Phường 2', 'Khu đô thị mới'];
    const district = districts[i % districts.length];
    const prefix = bType === 'home_baker' ? 'Bếp Bánh Tại Gia' : bType === 'factory' ? 'Nhà Máy Bánh' : bType === 'supplier' ? 'Nhà Cung Cấp' : BAKERY_PREFIXES[i % BAKERY_PREFIXES.length];
    const baseName = BAKERY_NAMES[(i * 3) % BAKERY_NAMES.length];
    const displayName = `${prefix} ${baseName} ${province.code.replace('VN-', '')}-${String(i).padStart(3, '0')} (Demo)`;
    const hideExact = bType === 'home_baker';
    // Privacy: blur home baker coords slightly so exact house location is never exposed
    const lat = Number((province.lat + deterministicJitter(i * 3 + 1, hideExact ? 0.08 : 0.06)).toFixed(4));
    const lng = Number((province.lng + deterministicJitter(i * 7 + 3, hideExact ? 0.08 : 0.06)).toFixed(4));
    const isConsumer = ['bakery', 'home_baker', 'franchise'].includes(bType);

    out.push({
      id: 2000 + i,
      slug: `demo-bakery-${String(i).padStart(3, '0')}`,
      name: displayName,
      businessType: bType,
      city: province.nameVi,
      district,
      address: hideExact
        ? `Khu vực ${district}, ${province.nameVi} (Bảo mật địa chỉ Home Baker)`
        : `${12 + ((i * 11) % 240)} Đường ${['Nguyễn Huệ', 'Lê Lợi', 'Hai Bà Trưng', 'Trần Phú', 'Võ Nguyên Giáp'][i % 5]}, ${district}, ${province.nameVi}`,
      hideExactAddress: hideExact,
      lat,
      lng,
      deliveryRadiusKm: bType === 'home_baker' ? 6 : bType === 'factory' ? 40 : 12,
      rating: Number((4.4 + (i % 7) * 0.09).toFixed(1)),
      reviewCount: 14 + ((i * 19) % 280),
      openingHours: bType === 'bakery' ? '07:00 – 21:00' : bType === 'home_baker' ? '08:30 – 19:30' : '08:00 – 17:30',
      sameDayEligible: isConsumer && i % 4 !== 0,
      verified: i % 3 !== 0,
      hasPromo: i % 3 === 0,
      specialties: isConsumer
        ? ['Bánh sinh nhật', 'Croissant', 'Mousse', 'Sourdough'].slice(0, 2 + (i % 3))
        : ['Cung ứng sỉ B2B', 'OEM / ODM', 'Giao lạnh liên tỉnh'],
      coverImage: bType === 'supplier' || bType === 'factory' ? '/images/workshop-kitchen.jpg' : COVER_IMAGES[i % COVER_IMAGES.length],
      description: isConsumer
        ? `Đối tác ${bType === 'home_baker' ? 'Home Baker' : 'tiệm bánh thủ công'} tại ${district}, ${province.nameVi} — dữ liệu mẫu Beta Demo phục vụ khám phá bản đồ.`
        : `Đơn vị hệ sinh thái ngành bánh (${bType}) tại ${province.nameVi} — dữ liệu mẫu Beta Demo.`,
      certifications: i % 2 === 0 ? ['VSATTP', 'Kiểm định nội bộ Demo'] : ['HACCP Concept (Demo)'],
      capabilities: isConsumer ? ['Giao lạnh 2h', 'Đặt bánh theo yêu cầu', 'Gói quà tặng'] : ['Báo giá sỉ RFQ', 'Vận chuyển lạnh'],
      isDemoFallback: true,
    });
  }

  cachedBakeries = out;
  return out;
}

const PRICE_BASE_BY_CAT: Record<string, { price: number; unit: string; wholesaleMoq: number; allergens: string[] }> = {
  'Celebration Cakes': { price: 420000, unit: 'ổ', wholesaleMoq: 5, allergens: ['Gluten', 'Dairy', 'Eggs'] },
  'Croissants': { price: 54000, unit: 'chiếc', wholesaleMoq: 20, allergens: ['Gluten', 'Dairy', 'Eggs'] },
  'Sourdough': { price: 108000, unit: 'ổ 700g', wholesaleMoq: 10, allergens: ['Gluten'] },
  'Mousse Cakes': { price: 135000, unit: 'phần', wholesaleMoq: 10, allergens: ['Gluten', 'Dairy', 'Eggs'] },
  'Tarts': { price: 89000, unit: 'chiếc', wholesaleMoq: 12, allergens: ['Gluten', 'Dairy', 'Eggs'] },
  'Baguettes': { price: 39000, unit: 'ổ', wholesaleMoq: 20, allergens: ['Gluten'] },
  'Vietnamese Bakery': { price: 65000, unit: 'hộp', wholesaleMoq: 15, allergens: ['Gluten', 'Eggs'] },
  'Cookies': { price: 79000, unit: 'hộp 180g', wholesaleMoq: 15, allergens: ['Gluten', 'Dairy', 'Nuts'] },
  'Savory Bakery': { price: 49000, unit: 'chiếc', wholesaleMoq: 20, allergens: ['Gluten', 'Dairy'] },
  'Healthy & Vegan': { price: 118000, unit: 'ổ 500g', wholesaleMoq: 10, allergens: ['Nuts'] },
  'Gift Boxes': { price: 395000, unit: 'hộp quà', wholesaleMoq: 10, allergens: ['Gluten', 'Dairy', 'Nuts'] },
  'Seasonal Specials': { price: 345000, unit: 'hộp', wholesaleMoq: 10, allergens: ['Gluten', 'Eggs'] },
  'Party Accessories': { price: 45000, unit: 'bộ', wholesaleMoq: 20, allergens: [] },
  'Coffee Pairing': { price: 62000, unit: 'phần', wholesaleMoq: 20, allergens: ['Gluten', 'Dairy'] },
  'Frozen Bakery Products': { price: 680000, unit: 'thùng 30 chiếc', wholesaleMoq: 3, allergens: ['Gluten', 'Dairy'] },
  'Flour': { price: 540000, unit: 'bao 25kg', wholesaleMoq: 3, allergens: ['Gluten'] },
  'Dairy & Chocolate': { price: 390000, unit: 'gói 1kg', wholesaleMoq: 4, allergens: ['Dairy', 'Soy'] },
  'Packaging': { price: 240000, unit: 'lốc 50 hộp', wholesaleMoq: 5, allergens: [] },
  'Bakery Equipment': { price: 2950000, unit: 'bộ', wholesaleMoq: 1, allergens: [] },
};

const OCCASION_MAP: Record<string, string[]> = {
  'birthday-cakes': ['birthday', 'office-birthday'],
  'wedding-cakes': ['wedding', 'anniversary'],
  'bento-cakes': ['birthday', 'apology', 'anniversary'],
  'mousse-entremet': ['anniversary', 'valentine', 'birthday'],
  'cheesecake': ['weekend-family', 'thank-you'],
  'croissant-viennoiserie': ['weekend-family', 'breakfast'],
  'danish-puff': ['weekend-family', 'office-birthday'],
  'sourdough': ['healthy-treat', 'fathers-day', 'weekend-family'],
  'baguette-rolls': ['weekend-family', 'breakfast'],
  'fruit-tarts': ['mothers-day', 'thank-you'],
  'savory-quiche': ['corporate-event', 'grand-opening'],
  'cupcakes-muffins': ['baby-shower', 'graduation', 'birthday'],
  'cookies-biscotti': ['thank-you', 'housewarming', 'tet'],
  'vietnamese-bakery': ['housewarming', 'weekend-family'],
  'mooncakes': ['mid-autumn', 'corporate-event'],
  'healthy-vegan': ['healthy-treat', 'mothers-day'],
  'office-teabreak': ['corporate-event', 'grand-opening', 'office-birthday'],
  'gift-boxes': ['tet', 'womens-day', 'thank-you'],
  'seasonal-specials': ['christmas', 'valentine', 'womens-day'],
  'fresh-rescue': ['weekend-family', 'healthy-treat'],
  'breakfast-sets': ['weekend-family', 'corporate-event'],
  'coffee-pairing': ['corporate-event', 'thank-you'],
  'party-accessories': ['birthday', 'wedding', 'baby-shower', 'graduation'],
  'cake-flowers': ['womens-day', 'anniversary', 'valentine'],
  'drinks-pairings': ['corporate-event', 'weekend-family'],
  'kids-school': ['birthday', 'baby-shower'],
};

let cachedCatalog: MarketplaceProductDTO[] | null = null;

/** Generates and caches 3,000 deterministic read-only beta demo products across 32 groups & 160 sub-categories. */
export function getDemoFallbackCatalog(): MarketplaceProductDTO[] {
  if (cachedCatalog) return cachedCatalog;

  const bakeries = getDemoFallbackBakeries();
  const consumerBakeries = bakeries.filter((b) => ['bakery', 'home_baker', 'franchise'].includes(b.businessType));
  const b2bPartners = bakeries.filter((b) => !['bakery', 'home_baker', 'franchise'].includes(b.businessType));

  const items: MarketplaceProductDTO[] = [];
  let seq = 1;

  // Target exact 3,000 products: 32 groups × ~94 items (first 24 groups get 94, last 8 get 93 => 24*94 + 8*93 = 2256 + 744 = 3000)
  MARKETPLACE_GROUPS_32.forEach((group, gIdx) => {
    const countForGroup = gIdx < 24 ? 94 : 93;
    const baseCfg = PRICE_BASE_BY_CAT[group.marketplaceCategory] || {
      price: 95000,
      unit: 'chiếc',
      wholesaleMoq: 10,
      allergens: ['Gluten'],
    };
    const isB2B = group.audience === 'b2b';
    const pool = isB2B && b2bPartners.length > 0 ? b2bPartners : consumerBakeries;

    for (let i = 0; i < countForGroup; i++) {
      const sub = group.subCategories[i % group.subCategories.length];
      const mod = FLAVOR_MODIFIERS[(i + gIdx) % FLAVOR_MODIFIERS.length];
      const partner = pool[(seq + i * 3) % pool.length];
      const tierStep = Math.floor(i / 32); // 0, 1, 2
      const unitPrice = baseCfg.price + mod[2] + tierStep * Math.round(baseCfg.price * 0.14);
      const isRescue = group.id === 'fresh-rescue' || (!isB2B && group.id !== 'party-accessories' && i % 9 === 0);
      const tierLabelVi = tierStep === 0 ? 'Tiêu chuẩn' : tierStep === 1 ? 'Signature' : 'Reserve';
      const tierLabelEn = tierStep === 0 ? 'Classic' : tierStep === 1 ? 'Signature' : 'Reserve';

      const media = getProductImageGallery(group.id, group.imageUrl, i, seq);
      const isCakeConfigurable =
        !isB2B &&
        ['birthday-cakes', 'wedding-cakes', 'bento-cakes', 'custom-cakes'].includes(group.id);
      const prepTimeMinutes = isCakeConfigurable ? 180 : isB2B ? 1440 : 45;
      const weightGrams = isCakeConfigurable
        ? 650 + tierStep * 350
        : group.id === 'office-teabreak'
          ? 1200 + tierStep * 800
          : 120 + tierStep * 60;
      const dimensions = isCakeConfigurable
        ? `${16 + tierStep * 4} cm × 8 cm`
        : group.id === 'office-teabreak'
          ? 'Khay 35 × 25 cm'
          : 'Tiêu chuẩn tiệm bánh';

      items.push({
        id: 10000 + seq,
        organizationId: partner.id,
        slug: `demo-${group.id}-${String(i + 1).padStart(3, '0')}`,
        sku: `BKD-${String(seq).padStart(4, '0')}`,
        name: `${sub.nameVi} — ${mod[0]} (${tierLabelVi})`,
        nameEn: `${sub.nameEn} — ${mod[1]} (${tierLabelEn})`,
        category: group.marketplaceCategory,
        groupId: group.id,
        subCategory: sub.nameVi,
        brandName: partner.name,
        description: `[Dữ liệu Trải nghiệm] ${group.labelVi} · ${sub.nameVi}. Hương vị ${mod[0]} do ${partner.name} chuẩn bị. Mua lẻ từ 1 sản phẩm.`,
        priceVnd: unitPrice,
        wholesalePriceVnd: Math.round(unitPrice * 0.78),
        moq: isB2B ? baseCfg.wholesaleMoq : 1, // Retail B2C MOQ is ALWAYS 1!
        retailMoq: 1,
        unit: baseCfg.unit,
        servings: group.marketplaceCategory === 'Celebration Cakes' ? 6 + tierStep * 4 : group.id === 'office-teabreak' ? 10 + tierStep * 10 : 1,
        weightGrams,
        dimensions,
        shelfLifeHours: isCakeConfigurable ? 48 : 24,
        storageVi: isCakeConfigurable ? 'Bảo quản lạnh 2–6°C, dùng ngon nhất trong 48 giờ.' : 'Bảo quản nơi khô thoáng hoặc ngăn mát theo hướng dẫn tiệm.',
        prepTimeMinutes,
        returnPolicyVi: 'Hỗ trợ đổi/hoàn nếu bánh lỗi giao hàng hoặc sai mẫu (báo trong 2 giờ sau nhận).',
        ingredientsVi: `Bột mì, bơ/dầu thực vật, đường, ${mod[0].toLowerCase()} (thông tin chi tiết cần nhà bán xác nhận lại khi đặt thật).`,
        nutritionVerified: false,
        requiresConfig: isCakeConfigurable,
        customizationOptions: isCakeConfigurable
          ? {
              allowCakeMessage: true,
              allowColorPick: true,
              allowReferenceUpload: true,
              suggestedFillings: ['Kem tươi Vani', 'Socola Bỉ', 'Mứt dâu Đà Lạt', 'Matcha Nhật', 'Phô mai mascarpone'],
            }
          : {
              allowCakeMessage: false,
              allowColorPick: false,
              allowReferenceUpload: false,
              suggestedFillings: [],
            },
        stockQty: 8 + ((seq * 7) % 48),
        imageUrl: media.primary,
        gallery: media.gallery,
        mediaAssetId: media.assetId,
        rating: 0, // Zero fabricated ratings on unverified demo items
        isFeatured: i < 2 && !isB2B,
        isActive: true,
        isRescueEligible: isRescue,
        rescuePriceVnd: isRescue ? Math.round(unitPrice * 0.55) : null,
        rescuePickupWindow: isRescue ? '18:00 – 20:30 hôm nay' : null,
        allergens: baseCfg.allergens,
        dietary: group.id === 'healthy-vegan' ? ['Ít đường', 'Healthy', 'Vegan'] : ['Nướng tươi trong ngày'],
        occasionTags: OCCASION_MAP[group.id] || ['weekend-family'],
        variants: isB2B
          ? [{ label: `Thùng tiêu chuẩn (MOQ ${baseCfg.wholesaleMoq})`, priceDeltaVnd: 0 }]
          : isCakeConfigurable
            ? [
                { label: 'Size 14cm (2–4 người)', priceDeltaVnd: 0 },
                { label: 'Size 18cm (6–8 người)', priceDeltaVnd: 120000 },
                { label: 'Size 22cm (10–14 người)', priceDeltaVnd: 240000 },
              ]
            : [
                { label: 'Tiêu chuẩn (Mua lẻ từ 1)', priceDeltaVnd: 0 },
                { label: 'Hộp quà Vàng Kem kèm thiệp', priceDeltaVnd: 35000 },
              ],
        bakeryName: partner.name,
        bakerySlug: partner.slug,
        bakeryCity: partner.city,
        bakeryDistrict: partner.district,
        sameDayEligible: !isB2B && partner.sameDayEligible,
        isB2B,
        isDemoFallback: true,
      });
      seq++;
    }
  });

  cachedCatalog = items;
  return items;
}
