/**
 * BAKERA Consumer-First Collections, Occasions, Office Combos,
 * Cake Design Templates, Real-Rule Promotions & Discovery Synonyms
 *
 * All synthetic data is deterministically generated and labeled clearly as Beta Demo.
 */
import { normalizeSearchText } from './demoCatalog.ts';

export interface MomentOccasion {
  slug: string;
  labelVi: string;
  labelEn: string;
  summary: string;
  recommendedCategory: string;
  typicalGuests: string;
  budgetFromVnd: number;
  imageUrl: string;
  themeColors: string[];
  suggestedAddons: string[];
}

export interface OccasionCollection {
  id: string;
  code: string;
  occasionSlug: string;
  titleVi: string;
  subtitle: string;
  productCount: number;
  priceFromVnd: number;
  imageUrl: string;
  badge: string;
}

export interface OfficeCombo {
  id: string;
  code: string;
  titleVi: string;
  guestCount: number;
  tierLabel: '5 khách' | '10 khách' | '20 khách' | '30 khách' | '50 khách' | '100+ khách';
  occasionType: 'Bữa sáng' | 'Ăn xế' | 'Tea Break' | 'Hội nghị' | 'Sinh nhật nhân viên' | 'Quà doanh nghiệp';
  priceVnd: number;
  pricePerGuestVnd: number;
  itemsIncluded: string[];
  vatInvoiceEligible: boolean;
  recurringEligible: boolean;
  imageUrl: string;
}

export interface CakeDesignTemplate {
  id: string;
  code: string;
  nameVi: string;
  occasion: string;
  shapeLabel: string;
  tiers: number;
  flavor: string;
  colorPalette: string;
  styleTag: string;
  servings: number;
  estimatedPriceVnd: number;
  imageUrl: string;
}

export interface PromoProgram {
  id: string;
  code: string;
  titleVi: string;
  description: string;
  type: 'percent' | 'fixed' | 'freeship' | 'combo';
  value: number;
  minOrderVnd: number;
  maxDiscountVnd: number;
  scope: 'platform' | 'occasion' | 'rescue' | 'office' | 'new_user';
  expiresAt: string;
  terms: string;
}

export const MOMENT_OCCASIONS: MomentOccasion[] = [
  { slug: 'birthday', labelVi: 'Sinh nhật', labelEn: 'Birthday', summary: 'Bánh kem tươi, bento vẽ tay, nến ánh vàng và thiệp viết tay giao tận tiệc.', recommendedCategory: 'Celebration Cakes', typicalGuests: '6–20 khách', budgetFromVnd: 290000, imageUrl: '/images/cake-celebration.jpg', themeColors: ['Kem vàng', 'Pastel hồng', 'Xanh bơ'], suggestedAddons: ['Nến số ánh vàng', 'Topper Happy Birthday', 'Bộ dao dĩa gỗ'] },
  { slug: 'wedding', labelVi: 'Đám cưới', labelEn: 'Wedding', summary: 'Bánh cưới nhiều tầng sang trọng, tháp cupcake và hộp thử vị 6 hương.', recommendedCategory: 'Celebration Cakes', typicalGuests: '50–300 khách', budgetFromVnd: 2800000, imageUrl: '/images/cake-celebration.jpg', themeColors: ['Trắng ngà', 'Vàng champagne', 'Xanh sage'], suggestedAddons: ['Chân đế pha lê', 'Hoa tươi đồng điệu', 'Xe giao lạnh chuyên dụng'] },
  { slug: 'anniversary', labelVi: 'Kỷ niệm ngày cưới', labelEn: 'Anniversary', summary: 'Entremet tinh tế, mousse vị champagne hoặc bánh tim hai người lãng mạn.', recommendedCategory: 'Mousse Cakes', typicalGuests: '2–8 khách', budgetFromVnd: 420000, imageUrl: '/images/mousse-pastry.jpg', themeColors: ['Đỏ rượu', 'Vàng kem', 'Hồng phấn'], suggestedAddons: ['Thiệp sáp niêm phong', 'Hoa ăn được', 'Ruy băng lụa'] },
  { slug: 'valentine', labelVi: 'Valentine 14/2', labelEn: 'Valentine', summary: 'Bánh trái tim socola Valrhona, hộp macaron và hoa nhỏ kèm lời nhắn.', recommendedCategory: 'Seasonal Specials', typicalGuests: '2 khách', budgetFromVnd: 320000, imageUrl: '/images/mousse-pastry.jpg', themeColors: ['Đỏ nhung', 'Kem sữa', 'Socola đen'], suggestedAddons: ['Bó hoa nhỏ', 'Socola truffle kèm', 'Túi quà lụa'] },
  { slug: 'womens-day', labelVi: '8/3 & 20/10', labelEn: "Women's Day", summary: 'Bánh hoa kem bơ thanh nhã tặng mẹ, vợ, đồng nghiệp và đối tác nữ.', recommendedCategory: 'Gift Boxes', typicalGuests: '1–20 khách', budgetFromVnd: 260000, imageUrl: '/images/gift-box.jpg', themeColors: ['Hồng đào', 'Kem ivory', 'Tím lavender'], suggestedAddons: ['Thiệp tri ân', 'Trà ô long hoa hồng', 'Hộp nắp kính'] },
  { slug: 'mothers-day', labelVi: 'Ngày của Mẹ', labelEn: "Mother's Day", summary: 'Bánh ít ngọt, trái cây tươi Đà Lạt và trà thảo mộc ấm áp gia đình.', recommendedCategory: 'Healthy & Vegan', typicalGuests: '4–10 khách', budgetFromVnd: 380000, imageUrl: '/images/fruit-tart.jpg', themeColors: ['Kem ấm', 'Xanh trà', 'Vàng mật'], suggestedAddons: ['Hộp trà hoa cúc', 'Thiệp viết tay'] },
  { slug: 'fathers-day', labelVi: 'Ngày của Cha', labelEn: "Father's Day", summary: 'Tiramisu espresso đậm đà, bánh socola 70% hoặc bánh mì sourdough nguyên cám.', recommendedCategory: 'Sourdough', typicalGuests: '4–10 khách', budgetFromVnd: 360000, imageUrl: '/images/sourdough-loaf.jpg', themeColors: ['Nâu espresso', 'Xám đá', 'Vàng đồng'], suggestedAddons: ['Cold Brew chai thủy tinh', 'Thiệp kraft'] },
  { slug: 'grand-opening', labelVi: 'Khai trương', labelEn: 'Grand Opening', summary: 'Mâm bánh tea break chỉn chu, bánh in logo doanh nghiệp và hộp quà khách VIP.', recommendedCategory: 'Coffee Pairing', typicalGuests: '20–100 khách', budgetFromVnd: 1450000, imageUrl: '/images/office-teabreak.jpg', themeColors: ['Vàng gold', 'Đỏ may mắn', 'Kem'], suggestedAddons: ['Topper logo thương hiệu', 'Khay gỗ trưng bày'] },
  { slug: 'corporate-event', labelVi: 'Hội nghị & Sự kiện', labelEn: 'Corporate Event', summary: 'Combo tea break, bánh mặn ngọt xen kẽ, hóa đơn VAT đầy đủ.', recommendedCategory: 'Coffee Pairing', typicalGuests: '30–200 khách', budgetFromVnd: 2200000, imageUrl: '/images/office-teabreak.jpg', themeColors: ['Kem tối giản', 'Nâu café'], suggestedAddons: ['Cà phê & trà hộp', 'Nhân sự bày tiệc'] },
  { slug: 'housewarming', labelVi: 'Tân gia', labelEn: 'Housewarming', summary: 'Set bánh quy bơ, bánh bông lan trứng muối và bánh mì chia sẻ ấm cúng.', recommendedCategory: 'Gift Boxes', typicalGuests: '10–25 khách', budgetFromVnd: 650000, imageUrl: '/images/gift-box.jpg', themeColors: ['Vàng ấm', 'Nâu gỗ'], suggestedAddons: ['Túi quà kraft', 'Trà ô long'] },
  { slug: 'baby-shower', labelVi: 'Đầy tháng & Thôi nôi', labelEn: 'Baby Shower', summary: 'Bánh kem tone pastel dịu nhẹ, cupcake an toàn ít ngọt cho bé và gia đình.', recommendedCategory: 'Celebration Cakes', typicalGuests: '15–40 khách', budgetFromVnd: 890000, imageUrl: '/images/party-accessories.jpg', themeColors: ['Xanh baby', 'Hồng phấn', 'Vàng kem'], suggestedAddons: ['Set topper động vật', 'Hộp cupcake cảm ơn'] },
  { slug: 'graduation', labelVi: 'Tốt nghiệp', labelEn: 'Graduation', summary: 'Bánh bento lời chúc thông minh, bó hoa mini và hộp cookies tặng bạn bè.', recommendedCategory: 'Celebration Cakes', typicalGuests: '4–15 khách', budgetFromVnd: 320000, imageUrl: '/images/party-accessories.jpg', themeColors: ['Xanh navy', 'Vàng gold'], suggestedAddons: ['Thiệp chúc mừng', 'Bóng bay số năm'] },
  { slug: 'christmas', labelVi: 'Giáng sinh', labelEn: 'Christmas', summary: 'Bánh khúc cây Yule Log, stollen Đức và hộp bánh quy gừng ấm áp.', recommendedCategory: 'Seasonal Specials', typicalGuests: '6–20 khách', budgetFromVnd: 450000, imageUrl: '/images/cake-celebration.jpg', themeColors: ['Đỏ đậm', 'Xanh thông', 'Vàng kem'], suggestedAddons: ['Cacao nóng', 'Nến thông Noel'] },
  { slug: 'mid-autumn', labelVi: 'Trung thu', labelEn: 'Mid-Autumn', summary: 'Bánh trung thu nướng truyền thống, lava trứng muối và hộp biếu ép kim.', recommendedCategory: 'Seasonal Specials', typicalGuests: '2–50 khách', budgetFromVnd: 390000, imageUrl: '/images/gift-box.jpg', themeColors: ['Vàng trăng', 'Đỏ son', 'Nâu trầm'], suggestedAddons: ['Trà sen Huế', 'In logo doanh nghiệp'] },
  { slug: 'tet', labelVi: 'Tết Nguyên Đán', labelEn: 'Lunar New Year', summary: 'Giỏ quà bánh mứt thủ công, biscotti hạt dinh dưỡng và hộp quà tri ân.', recommendedCategory: 'Gift Boxes', typicalGuests: 'Gia đình & Doanh nghiệp', budgetFromVnd: 580000, imageUrl: '/images/gift-box.jpg', themeColors: ['Vàng kim', 'Đỏ Tết', 'Kem ngà'], suggestedAddons: ['Ruy băng chúc Xuân', 'Giao đa địa chỉ'] },
  { slug: 'thank-you', labelVi: 'Cảm ơn & Tri ân', labelEn: 'Thank You', summary: 'Hộp cookies mềm, madeleine hoặc tart trái cây gọn gàng lịch sự.', recommendedCategory: 'Cookies', typicalGuests: '1–10 khách', budgetFromVnd: 195000, imageUrl: '/images/gift-box.jpg', themeColors: ['Kem', 'Be', 'Nâu nhạt'], suggestedAddons: ['Thiệp viết tay'] },
  { slug: 'apology', labelVi: 'Xin lỗi & Làm lành', labelEn: 'Apology', summary: 'Bánh bento đáng yêu kèm thông điệp riêng giao hỏa tốc trong ngày.', recommendedCategory: 'Celebration Cakes', typicalGuests: '1–2 khách', budgetFromVnd: 220000, imageUrl: '/images/mousse-pastry.jpg', themeColors: ['Trắng kem', 'Hồng dịu'], suggestedAddons: ['Bó hoa nhỏ', 'Thiệp nhắn nhanh'] },
  { slug: 'office-birthday', labelVi: 'Sinh nhật đồng nghiệp', labelEn: 'Office Birthday', summary: 'Combo bánh kem cỡ vừa kèm bộ dao dĩa và nến đủ cho cả phòng ban.', recommendedCategory: 'Celebration Cakes', typicalGuests: '10–30 khách', budgetFromVnd: 550000, imageUrl: '/images/office-teabreak.jpg', themeColors: ['Vàng kem', 'Xanh sage'], suggestedAddons: ['10–30 bộ đĩa giấy', 'Nến số', 'Hóa đơn VAT'] },
  { slug: 'weekend-family', labelVi: 'Cuối tuần gia đình', labelEn: 'Weekend Family', summary: 'Ổ sourdough nóng giòn, croissant bơ Pháp và tart trái cây cho cả nhà.', recommendedCategory: 'Croissants', typicalGuests: '4–8 khách', budgetFromVnd: 295000, imageUrl: '/images/hero-bakery.jpg', themeColors: ['Nâu bánh nướng', 'Vàng bơ'], suggestedAddons: ['Mứt dâu Đà Lạt', 'Cà phê lạnh'] },
  { slug: 'healthy-treat', labelVi: 'Ăn vặt Healthy', labelEn: 'Healthy Treat', summary: 'Bánh keto, granola, thuần chay ít đường giữ dáng mà vẫn thơm ngon.', recommendedCategory: 'Healthy & Vegan', typicalGuests: '1–4 khách', budgetFromVnd: 145000, imageUrl: '/images/sourdough-loaf.jpg', themeColors: ['Xanh lá mộc', 'Kem yến mạch'], suggestedAddons: ['Nhãn calo & dinh dưỡng'] },
];

let cachedCollections: OccasionCollection[] | null = null;
/** 50 deterministic occasion collections */
export function getOccasionCollections(): OccasionCollection[] {
  if (cachedCollections) return cachedCollections;
  const styles = ['Tối giản', 'Hoàng gia Vàng Kem', 'Ít ngọt Healthy', 'Giao nhanh 2h', 'Combo tiệc lớn'];
  const out: OccasionCollection[] = [];
  let idx = 1;
  for (let i = 0; i < 50; i++) {
    const occ = MOMENT_OCCASIONS[i % MOMENT_OCCASIONS.length];
    const style = styles[Math.floor(i / MOMENT_OCCASIONS.length) % styles.length];
    out.push({
      id: `col-${idx}`,
      code: `COL-${String(idx).padStart(2, '0')}`,
      occasionSlug: occ.slug,
      titleVi: `${occ.labelVi} — ${style}`,
      subtitle: occ.summary,
      productCount: 12 + ((i * 7) % 34),
      priceFromVnd: occ.budgetFromVnd + (i % 3) * 80000,
      imageUrl: occ.imageUrl,
      badge: style,
    });
    idx++;
  }
  cachedCollections = out;
  return out;
}

let cachedOfficeCombos: OfficeCombo[] | null = null;
const GUEST_TIERS: Array<{ count: number; label: OfficeCombo['tierLabel'] }> = [
  { count: 5, label: '5 khách' },
  { count: 10, label: '10 khách' },
  { count: 20, label: '20 khách' },
  { count: 30, label: '30 khách' },
  { count: 50, label: '50 khách' },
  { count: 100, label: '100+ khách' },
];
const OFFICE_TYPES: OfficeCombo['occasionType'][] = [
  'Bữa sáng', 'Ăn xế', 'Tea Break', 'Hội nghị', 'Sinh nhật nhân viên', 'Quà doanh nghiệp',
];

/** 100 deterministic office combos */
export function getOfficeCombos(): OfficeCombo[] {
  if (cachedOfficeCombos) return cachedOfficeCombos;
  const out: OfficeCombo[] = [];
  const menus = [
    ['Mini Croissant bơ Pháp', 'Tart trái cây tươi', 'Cookie socola muối', 'Trà ô long lạnh'],
    ['Bánh mì bơ tỏi giòn', 'Quiche cải bó xôi', 'Brownie óc chó', 'Cold Brew cà phê'],
    ['Pain au Chocolat mini', 'Chà bông phô mai', 'Madeleine chanh vàng', 'Trà đào cam sả'],
    ['Sourdough cắt lát bơ mật ong', 'Muffin việt quất', 'Bánh su kem giòn', 'Matcha Latte'],
  ];
  for (let i = 0; i < 100; i++) {
    const tier = GUEST_TIERS[i % GUEST_TIERS.length];
    const type = OFFICE_TYPES[Math.floor(i / GUEST_TIERS.length) % OFFICE_TYPES.length];
    const menu = menus[i % menus.length];
    const perGuest = 42000 + (i % 5) * 9000;
    out.push({
      id: `off-${i + 1}`,
      code: `OFF-${String(i + 1).padStart(3, '0')}`,
      titleVi: `Combo ${type} ${tier.label} — Phiên bản ${['Cổ điển', 'Signature', 'Healthy', 'Premium'][i % 4]}`,
      guestCount: tier.count,
      tierLabel: tier.label,
      occasionType: type,
      priceVnd: perGuest * tier.count,
      pricePerGuestVnd: perGuest,
      itemsIncluded: menu.map((m) => `${m} (${Math.max(5, tier.count)} phần)`),
      vatInvoiceEligible: true,
      recurringEligible: type === 'Bữa sáng' || type === 'Ăn xế' || type === 'Tea Break',
      imageUrl: i % 3 === 0 ? '/images/office-teabreak.jpg' : i % 3 === 1 ? '/images/gift-box.jpg' : '/images/croissant-butter.jpg',
    });
  }
  cachedOfficeCombos = out;
  return out;
}

let cachedCakeTemplates: CakeDesignTemplate[] | null = null;
/** 200 deterministic cake design templates */
export function getCakeDesignTemplates(): CakeDesignTemplate[] {
  if (cachedCakeTemplates) return cachedCakeTemplates;
  const shapes = ['Tròn cổ điển', 'Trái tim', 'Vuông tối giản', 'Bento 10cm', 'Hoa 8 cánh', 'Hai tầng tiệc', 'Vòm Dome', 'Lục giác'];
  const styles = ['Hàn Quốc tối giản', 'Cổ điển Pháp', 'Hoa kem bơ', 'Hiện đại Vàng Kem', 'Trẻ em vui nhộn'];
  const flavors = ['Vani dâu Đà Lạt', 'Socola Valrhona 70%', 'Trà Bá Tước', 'Matcha Uji ít ngọt', 'Xoài chanh dây'];
  const palettes = ['Kem vàng · Trắng ngà', 'Pastel hồng · Kem', 'Xanh sage · Vàng đồng', 'Nâu cacao · Kem sữa', 'Tím lavender · Trắng'];
  const occasions = ['Sinh nhật', 'Đám cưới', 'Kỷ niệm', 'Tốt nghiệp', 'Doanh nghiệp'];

  const out: CakeDesignTemplate[] = [];
  for (let i = 0; i < 200; i++) {
    const shape = shapes[i % shapes.length];
    const style = styles[Math.floor(i / 8) % styles.length];
    const flavor = flavors[i % flavors.length];
    const tiers = shape.includes('Hai tầng') ? 2 : i % 15 === 0 ? 3 : 1;
    out.push({
      id: `tpl-${i + 1}`,
      code: `CKT-${String(i + 1).padStart(3, '0')}`,
      nameVi: `Mẫu ${shape} ${style} #${i + 1}`,
      occasion: occasions[i % occasions.length],
      shapeLabel: shape,
      tiers,
      flavor,
      colorPalette: palettes[i % palettes.length],
      styleTag: style,
      servings: tiers === 1 ? (shape.includes('Bento') ? 2 : 8) : tiers === 2 ? 22 : 40,
      estimatedPriceVnd: (shape.includes('Bento') ? 210000 : 420000) * tiers + (i % 4) * 45000,
      imageUrl: i % 3 === 0 ? '/images/cake-celebration.jpg' : i % 3 === 1 ? '/images/mousse-pastry.jpg' : '/images/party-accessories.jpg',
    });
  }
  cachedCakeTemplates = out;
  return out;
}

let cachedPromos: PromoProgram[] | null = null;
/** 50 deterministic promotion programs with explicit transparent rules (no fake timers) */
export function getPromoPrograms(): PromoProgram[] {
  if (cachedPromos) return cachedPromos;
  const fixed: PromoProgram[] = [
    { id: 'pr-1', code: 'BAKERA50', titleVi: 'Giảm 50.000đ cho đơn đầu tiên', description: 'Áp dụng cho khách hàng lần đầu đặt bánh tươi trên BAKERA.', type: 'fixed', value: 50000, minOrderVnd: 250000, maxDiscountVnd: 50000, scope: 'new_user', expiresAt: '2027-03-31', terms: 'Mỗi tài khoản sử dụng 1 lần. Không áp dụng kèm ưu đãi giải cứu.' },
    { id: 'pr-2', code: 'FREESHIP30', titleVi: 'Hỗ trợ phí giao lạnh 30.000đ', description: 'Ưu đãi vận chuyển cho đơn bánh từ 300.000đ nội thành.', type: 'freeship', value: 30000, minOrderVnd: 300000, maxDiscountVnd: 30000, scope: 'platform', expiresAt: '2027-02-28', terms: 'Áp dụng cho bán kính giao trong 8km.' },
    { id: 'pr-3', code: 'BIRTHDAY10', titleVi: 'Giảm 10% bánh sinh nhật & phụ kiện', description: 'Ưu đãi cho đơn bánh kem kèm nến hoặc topper chúc mừng.', type: 'percent', value: 10, minOrderVnd: 350000, maxDiscountVnd: 120000, scope: 'occasion', expiresAt: '2027-06-30', terms: 'Giảm tối đa 120.000đ trên giá trị sản phẩm.' },
    { id: 'pr-4', code: 'OFFICE12', titleVi: 'Ưu đãi 12% combo Tea Break văn phòng', description: 'Dành cho công ty đặt khay bánh từ 1.200.000đ trở lên.', type: 'percent', value: 12, minOrderVnd: 1200000, maxDiscountVnd: 500000, scope: 'office', expiresAt: '2027-04-30', terms: 'Hỗ trợ xuất hóa đơn VAT điện tử.' },
    { id: 'pr-5', code: 'RESCUE20', titleVi: 'Giảm thêm 20.000đ Giải cứu bánh tươi', description: 'Chung tay giảm lãng phí thực phẩm khung giờ 18:00–20:30.', type: 'fixed', value: 20000, minOrderVnd: 120000, maxDiscountVnd: 20000, scope: 'rescue', expiresAt: '2027-03-31', terms: 'Chỉ áp dụng cho sản phẩm trong mục Giải cứu bánh tươi.' },
  ];
  const scopes: PromoProgram['scope'][] = ['platform', 'occasion', 'rescue', 'office', 'new_user'];
  const out: PromoProgram[] = [...fixed];
  for (let i = 6; i <= 50; i++) {
    const sc = scopes[i % scopes.length];
    const isPct = i % 2 === 0;
    const val = isPct ? 5 + (i % 4) * 3 : 25000 + (i % 5) * 15000;
    out.push({
      id: `pr-${i}`,
      code: `${sc.slice(0, 3).toUpperCase()}${String(i).padStart(2, '0')}BK`,
      titleVi: isPct ? `Giảm ${val}% nhóm ${sc === 'office' ? 'văn phòng' : sc === 'occasion' ? 'dịp đặc biệt' : sc === 'rescue' ? 'giải cứu bánh' : 'bánh tươi'}` : `Giảm ${val.toLocaleString('vi-VN')}đ đơn hàng từ ${(200000 + (i % 5) * 100000).toLocaleString('vi-VN')}đ`,
      description: 'Chương trình ưu đãi minh bạch theo điều kiện giá trị đơn tối thiểu (Demo beta).',
      type: isPct ? 'percent' : 'fixed',
      value: val,
      minOrderVnd: 200000 + (i % 5) * 100000,
      maxDiscountVnd: isPct ? 150000 : val,
      scope: sc,
      expiresAt: '2027-05-31',
      terms: 'Áp dụng cho sản phẩm tham gia chương trình. Kiểm tra lại trên máy chủ khi thanh toán.',
    });
  }
  cachedPromos = out;
  return out;
}

export function evaluatePromoCode(
  code: string,
  subtotalVnd: number,
  deliveryFeeVnd: number,
): { valid: boolean; discountVnd: number; promo?: PromoProgram; message: string } {
  const clean = (code || '').trim().toUpperCase();
  if (!clean) return { valid: false, discountVnd: 0, message: 'Vui lòng nhập mã ưu đãi.' };
  const promo = getPromoPrograms().find((p) => p.code.toUpperCase() === clean);
  if (!promo) return { valid: false, discountVnd: 0, message: 'Mã ưu đãi không tồn tại.' };
  if (subtotalVnd < promo.minOrderVnd) {
    return {
      valid: false,
      discountVnd: 0,
      promo,
      message: `Đơn tối thiểu ${promo.minOrderVnd.toLocaleString('vi-VN')}đ để dùng mã ${promo.code}.`,
    };
  }
  let discount = 0;
  if (promo.type === 'freeship') discount = Math.min(deliveryFeeVnd, promo.maxDiscountVnd);
  else if (promo.type === 'percent') discount = Math.min(promo.maxDiscountVnd, Math.round((subtotalVnd * promo.value) / 100));
  else discount = Math.min(subtotalVnd, promo.maxDiscountVnd);
  return {
    valid: true,
    discountVnd: discount,
    promo,
    message: `Áp dụng thành công mã ${promo.code} (-${discount.toLocaleString('vi-VN')}đ).`,
  };
}

/** Vietnamese & English synonym expansion for Discovery Engine */
const SEARCH_SYNONYMS: Record<string, string[]> = {
  'banh kem': ['celebration cakes', 'sinh nhat', 'birthday', 'kem tuoi'],
  'sinh nhat': ['celebration cakes', 'birthday', 'bento', 'nen'],
  'banh mi': ['sourdough', 'baguettes', 'banh mi viet'],
  'sung bo': ['croissant', 'croissants', 'ngan lop'],
  'croissant': ['croissants', 'sung bo', 'bo phap'],
  'an kieng': ['healthy', 'keto', 'vegan', 'it duong'],
  'it duong': ['healthy', 'keto', 'vegan'],
  'thuan chay': ['vegan', 'healthy'],
  'tiec tra': ['tea break', 'office', 'coffee pairing'],
  'van phong': ['office', 'tea break', 'coffee pairing'],
  'qua tang': ['gift boxes', 'hop qua', 'trung thu', 'tet'],
  'trung thu': ['seasonal specials', 'gift boxes', 'mooncake'],
  'nen': ['party accessories', 'topper', 'phu kien'],
  'phu kien': ['party accessories', 'nen', 'topper'],
  'giai cuu': ['rescue', 'fresh', 'coffee pairing'],
  'mousse': ['mousse cakes', 'entremet', 'tiramisu', 'cheesecake'],
};

export function expandDiscoveryQuery(raw: string): string[] {
  const norm = normalizeSearchText(raw);
  if (!norm) return [];
  const terms = new Set<string>([norm]);
  for (const [k, syns] of Object.entries(SEARCH_SYNONYMS)) {
    if (norm.includes(k) || k.includes(norm)) {
      syns.forEach((s) => terms.add(normalizeSearchText(s)));
    }
  }
  return Array.from(terms);
}
