/**
 * BAKERA Master Product Taxonomy, Service Taxonomy & 34 Vietnamese Administrative Units (SMP04 / SMP04.1)
 */

export interface MarketplaceCategoryDef {
  id: string;
  labelVi: string;
  labelEn: string;
  family: string;
  description: string;
}

export interface TaxonomyRecord {
  code: string;
  family: string;
  subCategory: string;
  nameVi: string;
  nameEn: string;
  marketplaceCategory: string;
  isB2B: boolean;
}

export interface ServiceDefinition {
  code: string;
  type: string;
  categoryGroup: 'consumer' | 'events' | 'b2b' | 'technical' | 'education' | 'logistics';
  nameVi: string;
  nameEn: string;
  startingPriceVnd: number;
  unit: string;
  leadTimeHours: number;
  summary: string;
}

export interface VietnamProvince {
  code: string;
  nameVi: string;
  nameEn: string;
  region: 'Miền Bắc' | 'Miền Trung' | 'Miền Nam';
  type: 'Thành phố TW' | 'Tỉnh';
  lat: number;
  lng: number;
  isMajorHub: boolean;
}

/** 18 canonical SMP04.1 Marketplace Categories */
export const MARKETPLACE_CATEGORIES: MarketplaceCategoryDef[] = [
  { id: 'all', labelVi: 'Tất cả danh mục', labelEn: 'All Categories', family: 'All', description: 'Toàn bộ sản phẩm bánh tươi, nguyên liệu, thiết bị và OEM.' },
  { id: 'Celebration Cakes', labelVi: 'Bánh kem & Tiệc', labelEn: 'Celebration Cakes', family: 'Cakes', description: 'Bánh sinh nhật, bánh cưới, bánh sự kiện thiết kế theo yêu cầu.' },
  { id: 'Croissants', labelVi: 'Croissant & Viennoiserie', labelEn: 'Croissants & Viennoiserie', family: 'Viennoiserie', description: 'Croissant bơ Pháp, pain au chocolat, kouign-amann ngàn lớp.' },
  { id: 'Sourdough', labelVi: 'Bánh mì Sourdough', labelEn: 'Sourdough Bread', family: 'Artisan Bread', description: 'Bánh mì men tự nhiên ủ lạnh 24–48 giờ vỏ giòn ruột dai.' },
  { id: 'Mousse Cakes', labelVi: 'Mousse & Entremet', labelEn: 'Mousse & Entremet', family: 'Patisserie', description: 'Bánh lạnh nhiều tầng, tráng gương bóng kiểu Pháp.' },
  { id: 'Tarts', labelVi: 'Tart & Quiche', labelEn: 'Tarts & Quiche', family: 'Patisserie', description: 'Tart trái cây tươi, lemon curd, tart trứng và quiche mặn.' },
  { id: 'Baguettes', labelVi: 'Baguette & Bánh mì giòn', labelEn: 'Baguettes', family: 'Artisan Bread', description: 'Baguette truyền thống Pháp, bánh mì vỏ giòn nướng lò đá.' },
  { id: 'Vietnamese Bakery', labelVi: 'Bánh Việt truyền thống', labelEn: 'Vietnamese Bakery', family: 'Heritage', description: 'Bánh trung thu, bánh pía, bánh mì Việt, bánh chuối nướng.' },
  { id: 'Cookies', labelVi: 'Cookies & Biscotti', labelEn: 'Cookies & Biscotti', family: 'Dry Bakery', description: 'Bánh quy bơ, socola chip, biscotti nguyên cám và sablé.' },
  { id: 'Savory Bakery', labelVi: 'Bánh mặn & Pizza', labelEn: 'Savory Bakery', family: 'Savory', description: 'Bánh mì phô mai, focaccia, brioche mặn và đế pizza tươi.' },
  { id: 'Healthy & Vegan', labelVi: 'Healthy, Keto & Vegan', labelEn: 'Healthy & Vegan', family: 'Specialty Diet', description: 'Ít đường, không gluten, thuần chay, giàu chất xơ.' },
  { id: 'Gift Boxes', labelVi: 'Hộp quà doanh nghiệp', labelEn: 'Gift Boxes', family: 'Corporate Gifting', description: 'Set quà Tết, Trung thu, hội nghị in logo doanh nghiệp.' },
  { id: 'Seasonal Specials', labelVi: 'Bộ sưu tập theo mùa', labelEn: 'Seasonal Specials', family: 'Seasonal', description: 'Bánh Giáng sinh, Trung thu, Valentine, Tết Nguyên Đán.' },
  { id: 'Frozen Bakery Products', labelVi: 'Bánh đông lạnh OEM', labelEn: 'Frozen Bakery OEM', family: 'OEM / ODM', description: 'Bột ngàn lớp cấp đông, bánh nướng dở par-baked cho quán café.' },
  { id: 'Flour', labelVi: 'Bột mì & Hạt ngũ cốc', labelEn: 'Flour & Grains', family: 'Ingredients', description: 'Bột T55, T65, bột nguyên cám, bột hạnh nhân và yến mạch.' },
  { id: 'Dairy & Chocolate', labelVi: 'Bơ sữa & Socola', labelEn: 'Dairy & Chocolate', family: 'Ingredients', description: 'Bơ lạt AOP, whipping cream, phô mai mascarpone, couverture.' },
  { id: 'Packaging', labelVi: 'Bao bì & Hộp bánh', labelEn: 'Packaging', family: 'Supplies', description: 'Hộp kraft, ruy băng, khay bánh giấy thực phẩm và túi giữ nhiệt.' },
  { id: 'Bakery Equipment', labelVi: 'Máy móc & Dụng cụ', labelEn: 'Bakery Equipment', family: 'Equipment', description: 'Lò nướng sàn, máy nhồi bột, tủ ủ, khuôn inox và nhiệt kế.' },
  { id: 'Coffee Pairing', labelVi: 'Bánh ghép cà phê', labelEn: 'Coffee Pairing', family: 'HoReCa', description: 'Dòng bánh chuyên phục vụ chuỗi quán cà phê và khách sạn.' },
];

interface FamilySeed {
  family: string;
  marketplaceCategory: string;
  isB2B: boolean;
  prefix: string;
  subCategories: string[];
  adjectives: Array<[string, string]>;
}

const FAMILY_SEEDS: FamilySeed[] = [
  {
    family: 'Artisan Bread & Sourdough',
    marketplaceCategory: 'Sourdough',
    isB2B: false,
    prefix: 'BRD',
    subCategories: ['Country Loaf', 'Seeded Loaf', 'Rye Bread', 'Ciabatta', 'Focaccia'],
    adjectives: [
      ['Truyền thống', 'Classic'], ['Nguyên cám', 'Whole Wheat'], ['Óc chó & Mật ong', 'Walnut Honey'],
      ['Ô liu & Hương thảo', 'Olive Rosemary'], ['Việt quất khô', 'Cranberry'], ['Hạt bí & Hạt lanh', 'Pumpkin Flax'],
      ['Mè đen rang', 'Black Sesame'], ['Than tre Nhật', 'Charcoal'],
    ],
  },
  {
    family: 'French Baguette & Crusty Rolls',
    marketplaceCategory: 'Baguettes',
    isB2B: false,
    prefix: 'BAG',
    subCategories: ['Baguette', 'Batard', 'Boule', 'Epi', 'Kaiser Roll'],
    adjectives: [
      ['T65 Cổ điển', 'Classic T65'], ['Ủ lạnh 36h', '36h Cold Proof'], ['Bơ tỏi nướng', 'Garlic Butter'],
      ['Lúa mạch đen', 'Dark Rye'], ['Đa hạt dinh dưỡng', 'Multigrain'], ['Phô mai Emmental', 'Emmental'],
      ['Nước tro Pháp', 'Stone-Baked'], ['Mè trắng giòn', 'Sesame Crust'],
    ],
  },
  {
    family: 'Viennoiserie & Laminated Pastry',
    marketplaceCategory: 'Croissants',
    isB2B: false,
    prefix: 'VNO',
    subCategories: ['Croissant', 'Pain au Chocolat', 'Kouign-Amann', 'Danish', 'Cruffin'],
    adjectives: [
      ['Bơ Pháp AOP', 'French AOP Butter'], ['Hạnh nhân rang', 'Toasted Almond'], ['Matcha Uji', 'Uji Matcha'],
      ['Trứng muối tan chảy', 'Salted Egg'], ['Hạt dẻ cười', 'Pistachio'], ['Phúc bồn tử', 'Raspberry'],
      ['Socola đen 70%', '70% Dark Choc'], ['Caramel muối biển', 'Salted Caramel'],
    ],
  },
  {
    family: 'Celebration & Tiered Cakes',
    marketplaceCategory: 'Celebration Cakes',
    isB2B: false,
    prefix: 'CAK',
    subCategories: ['Birthday Cake', 'Wedding Cake', 'Anniversary Cake', 'Bento Cake', 'Chiffon Cake'],
    adjectives: [
      ['Kem tươi hoa quả', 'Fresh Fruit Cream'], ['Red Velvet', 'Red Velvet'], ['Trà Bá Tước', 'Earl Grey'],
      ['Dâu Đà Lạt', 'Dalat Strawberry'], ['Vani Madagascar', 'Madagascar Vanilla'], ['Socola Valrhona', 'Valrhona Choc'],
      ['Hoa ăn được', 'Botanical Floral'], ['Tối giản Hàn Quốc', 'Korean Minimalist'],
    ],
  },
  {
    family: 'French Patisserie, Mousse & Entremet',
    marketplaceCategory: 'Mousse Cakes',
    isB2B: false,
    prefix: 'PAT',
    subCategories: ['Entremet', 'Mousse', 'Opera', 'Mille-Feuille', 'Eclair'],
    adjectives: [
      ['Chanh dây & Xoài', 'Passion Mango'], ['Ba lớp Socola', 'Triple Chocolate'], ['Tiramisu Espresso', 'Tiramisu Espresso'],
      ['Bưởi hồng & Hoa hồng', 'Grapefruit Rose'], ['Hạt phỉ Praline', 'Hazelnut Praline'], ['Việt quất & Yuzu', 'Blueberry Yuzu'],
      ['Dừa non & Lá dứa', 'Coconut Pandan'], ['Caramel táo nướng', 'Caramel Apple'],
    ],
  },
  {
    family: 'Tarts, Pies & Quiche',
    marketplaceCategory: 'Tarts',
    isB2B: false,
    prefix: 'TRT',
    subCategories: ['Fruit Tart', 'Lemon Tart', 'Egg Tart', 'Galette', 'Quiche'],
    adjectives: [
      ['Chanh vàng meringue', 'Lemon Meringue'], ['Dâu tây & Kem custard', 'Strawberry Custard'], ['Trứng Bồ Đào Nha', 'Portuguese Egg'],
      ['Táo quế cổ điển', 'Cinnamon Apple'], ['Nấm truffle & Phô mai', 'Truffle Mushroom'], ['Cải bó xôi & Thịt xông khói', 'Spinach Bacon'],
      ['Socola ganache muối', 'Salted Ganache'], ['Đào vàng & Hạnh nhân', 'Peach Almond'],
    ],
  },
  {
    family: 'Vietnamese Heritage Bakery',
    marketplaceCategory: 'Vietnamese Bakery',
    isB2B: false,
    prefix: 'VNB',
    subCategories: ['Bánh mì Việt', 'Bánh trung thu', 'Bánh pía', 'Bánh bò & Bánh chuối', 'Bông lan trứng muối'],
    adjectives: [
      ['Đặc sản Sài Gòn', 'Saigon Classic'], ['Sầu riêng Ri6', 'Ri6 Durian'], ['Đậu xanh lá dứa', 'Mung Bean Pandan'],
      ['Thập cẩm jambon', 'Assorted Savory'], ['Phô mai chảy', 'Molten Cheese'], ['Dừa non nướng', 'Young Coconut'],
      ['Trà xanh ít ngọt', 'Low-Sugar Matcha'], ['Mè đen truyền thống', 'Black Sesame'],
    ],
  },
  {
    family: 'Cookies, Biscotti & Tea Cakes',
    marketplaceCategory: 'Cookies',
    isB2B: false,
    prefix: 'CKI',
    subCategories: ['Soft Cookie', 'Biscotti', 'Sablé', 'Madeleine', 'Financier'],
    adjectives: [
      ['Socola muối biển', 'Sea Salt Choc'], ['Yến mạch nho khô', 'Oatmeal Raisin'], ['Bơ nâu hạnh nhân', 'Brown Butter Almond'],
      ['Matcha socola trắng', 'Matcha White Choc'], ['Cà phê rang mộc', 'Espresso Roast'], ['Chanh vàng hạt anh túc', 'Lemon Poppy'],
      ['Macca & Việt quất', 'Macadamia Berry'], ['Gừng mật ong', 'Ginger Honey'],
    ],
  },
  {
    family: 'Savory Bakery & Flatbreads',
    marketplaceCategory: 'Savory Bakery',
    isB2B: false,
    prefix: 'SAV',
    subCategories: ['Savory Bun', 'Pizza Base', 'Sausage Roll', 'Cheese Bread', 'Pretzel'],
    adjectives: [
      ['Phô mai tỏi kem', 'Garlic Cream Cheese'], ['Xúc xích Đức', 'Bratwurst'], ['Chà bông cay', 'Spicy Pork Floss'],
      ['Sốt pesto húng quế', 'Basil Pesto'], ['Thịt nguội & Bơ', 'Ham & Butter'], ['Ô liu đen & Húng tây', 'Olive Thyme'],
      ['Tiêu đen & Parmesan', 'Black Pepper Parm'], ['Gà nướng mật ong', 'Honey Chicken'],
    ],
  },
  {
    family: 'Healthy, Keto & Vegan Bakery',
    marketplaceCategory: 'Healthy & Vegan',
    isB2B: false,
    prefix: 'HLT',
    subCategories: ['Keto Bread', 'Vegan Cake', 'Gluten-Free Muffin', 'Protein Cookie', 'Low-GI Loaf'],
    adjectives: [
      ['Không đường tinh luyện', 'No Refined Sugar'], ['Hạt hạnh nhân nguyên chất', 'Almond Flour'], ['Yến mạch hữu cơ', 'Organic Oat'],
      ['Cacao nguyên bản', 'Raw Cacao'], ['Chuối chín & Hạt chia', 'Banana Chia'], ['Bí đỏ & Quế', 'Pumpkin Spice'],
      ['Sữa hạt óc chó', 'Walnut Milk'], ['Protein thực vật', 'Plant Protein'],
    ],
  },
  {
    family: 'Corporate Gift Boxes & Seasonal',
    marketplaceCategory: 'Gift Boxes',
    isB2B: true,
    prefix: 'GFT',
    subCategories: ['Corporate Box', 'Mid-Autumn Set', 'Tet Hamper', 'VIP Tasting Box', 'Conference Tea Break'],
    adjectives: [
      ['Phiên bản Vàng Kem', 'Champagne Gold'], ['Hộp gỗ thông thủ công', 'Craft Pine Box'], ['In logo doanh nghiệp', 'Custom Branded'],
      ['Tuyển chọn 6 vị', '6-Piece Curated'], ['Tuyển chọn 12 vị', '12-Piece Luxury'], ['Kèm trà ô long cao cấp', 'With Oolong Tea'],
      ['Bao bì tái chế FSC', 'Eco FSC Pack'], ['Sự kiện khai trương', 'Grand Opening'],
    ],
  },
  {
    family: 'OEM Frozen Dough & HoReCa Pairing',
    marketplaceCategory: 'Frozen Bakery Products',
    isB2B: true,
    prefix: 'OEM',
    subCategories: ['Frozen Croissant Dough', 'Par-Baked Bread', 'Slab Cake', 'Pre-Cut Pastry', 'Coffee Pairing'],
    adjectives: [
      ['Cấp đông nhanh IQF', 'IQF Frozen'], ['Sẵn ủ tiện lợi', 'Ready-to-Proof'], ['Nướng nhanh 12 phút', '12-Min Bake'],
      ['Thùng sỉ 60 chiếc', 'Case of 60'], ['Thùng sỉ 120 chiếc', 'Case of 120'], ['Công thức độc quyền', 'Private Label'],
      ['Chuẩn khách sạn 5 sao', '5-Star Hotel Grade'], ['Bảo quản -18°C', 'Cold Chain -18C'],
    ],
  },
  {
    family: 'Ingredients, Packaging & Equipment',
    marketplaceCategory: 'Flour',
    isB2B: true,
    prefix: 'SUP',
    subCategories: ['Artisan Flour', 'AOP Dairy & Choc', 'Bakery Packaging', 'Deck & Convection Oven', 'Mixers & Proofers'],
    adjectives: [
      ['Bao 25kg công nghiệp', '25kg Pro Sack'], ['Bao 5kg phòng lab', '5kg Artisan Pack'], ['Thùng tiêu chuẩn B2B', 'B2B Master Case'],
      ['Inox 304 chuẩn HACCP', 'HACCP Steel 304'], ['Chứng nhận ISO 22000', 'ISO 22000 Certified'], ['Nguồn gốc Pháp', 'French Origin'],
      ['Nguồn gốc Bỉ', 'Belgian Origin'], ['Nguồn gốc Đà Lạt', 'Dalat Local'],
    ],
  },
];

/** Deterministic 520-record master product taxonomy (13 families × 5 sub-categories × 8 variants) */
export const PRODUCT_TAXONOMY: TaxonomyRecord[] = FAMILY_SEEDS.flatMap((seed) => {
  const out: TaxonomyRecord[] = [];
  let idx = 1;
  for (const sub of seed.subCategories) {
    for (const [adjVi, adjEn] of seed.adjectives) {
      let mappedCategory = seed.marketplaceCategory;
      if (seed.prefix === 'SUP') {
        if (sub.includes('Dairy')) mappedCategory = 'Dairy & Chocolate';
        else if (sub.includes('Packaging')) mappedCategory = 'Packaging';
        else if (sub.includes('Oven') || sub.includes('Mixers')) mappedCategory = 'Bakery Equipment';
        else mappedCategory = 'Flour';
      } else if (seed.prefix === 'OEM' && sub === 'Coffee Pairing') {
        mappedCategory = 'Coffee Pairing';
      } else if (seed.prefix === 'GFT' && (sub.includes('Mid-Autumn') || sub.includes('Tet'))) {
        mappedCategory = 'Seasonal Specials';
      }
      out.push({
        code: `${seed.prefix}-${String(idx).padStart(3, '0')}`,
        family: seed.family,
        subCategory: sub,
        nameVi: `${sub} — ${adjVi}`,
        nameEn: `${adjEn} ${sub}`,
        marketplaceCategory: mappedCategory,
        isB2B: seed.isB2B,
      });
      idx++;
    }
  }
  return out;
});

const SERVICE_TYPE_SEEDS: Array<{
  type: string;
  group: ServiceDefinition['categoryGroup'];
  prefix: string;
  basePrice: number;
  unit: string;
  leadHours: number;
  variants: Array<[string, string]>;
}> = [
  { type: 'Thiết kế bánh theo yêu cầu', group: 'consumer', prefix: 'SV-CK', basePrice: 350000, unit: 'lần thiết kế', leadHours: 24, variants: [['Phối cảnh 3D cá nhân', '3D Personal Cake'], ['Bánh cưới nhiều tầng', 'Tiered Wedding Cake'], ['Bánh tạo hình doanh nghiệp', 'Corporate Brand Cake'], ['Tư vấn hương vị & dị ứng', 'Flavor & Allergen Consult']] },
  { type: 'Tiệc trà & Tea Break', group: 'events', prefix: 'SV-TB', basePrice: 1200000, unit: 'gói 20 khách', leadHours: 24, variants: [['Tea Break hội nghị', 'Conference Tea Break'], ['Tiệc sinh nhật tại gia', 'Home Birthday Spread'], ['Tiệc cưới ngoài trời', 'Outdoor Wedding Dessert'], ['Khai trương cửa hàng', 'Grand Opening Table']] },
  { type: 'Quà tặng doanh nghiệp', group: 'b2b', prefix: 'SV-GF', basePrice: 2500000, unit: 'lô 20 hộp', leadHours: 72, variants: [['In logo ruy băng & hộp', 'Branded Box & Ribbon'], ['Thiệp chúc cá nhân hóa', 'Custom Greeting Card'], ['Giao đa điểm toàn quốc', 'Multi-Address Dispatch'], ['Thiết kế bộ quà độc quyền', 'Bespoke Gift Series']] },
  { type: 'Cung ứng sỉ HoReCa', group: 'b2b', prefix: 'SV-HR', basePrice: 5000000, unit: 'hợp đồng/tháng', leadHours: 48, variants: [['Quán cà phê đặc sản', 'Specialty Café Supply'], ['Khách sạn & Resort', 'Hotel Breakfast Program'], ['Nhà hàng fine dining', 'Fine Dining Bread'], ['Hàng không & Lounge', 'Lounge Catering']] },
  { type: 'OEM / ODM Gia công bánh', group: 'b2b', prefix: 'SV-OM', basePrice: 15000000, unit: 'đợt sản xuất', leadHours: 168, variants: [['Phát triển công thức R&D', 'R&D Formula Creation'], ['Gia công bột đông lạnh', 'Frozen Dough OEM'], ['Sản xuất nhãn hàng riêng', 'Private Label Run'], ['Kiểm định bao bì & hạn dùng', 'Shelf-Life Validation']] },
  { type: 'Bảo trì lò nướng', group: 'technical', prefix: 'SV-OV', basePrice: 850000, unit: 'lần bảo trì', leadHours: 12, variants: [['Hiệu chuẩn nhiệt độ lò sàn', 'Deck Oven Calibration'], ['Vệ sinh hệ thống hơi nước', 'Steam Generator Service'], ['Thay điện trở khẩn cấp', 'Heating Element Repair'], ['Kiểm định an toàn điện', 'Electrical Safety Check']] },
  { type: 'Bảo trì máy nhồi & tủ ủ', group: 'technical', prefix: 'SV-EQ', basePrice: 650000, unit: 'lần dịch vụ', leadHours: 12, variants: [['Bảo dưỡng máy nhồi bột', 'Spiral Mixer Service'], ['Cân chỉnh máy cán bơ', 'Sheeter Calibration'], ['Kiểm tra cảm biến độ ẩm', 'Proofer Humidity Tune'], ['Thay gioăng tủ lạnh sâu', 'Freezer Seal Replace']] },
  { type: 'Tư vấn mở tiệm bánh', group: 'b2b', prefix: 'SV-CN', basePrice: 8000000, unit: 'gói tư vấn', leadHours: 96, variants: [['Khảo sát mặt bằng & lưu lượng', 'Site Feasibility'], ['Thiết kế layout bếp một chiều', 'Kitchen Flow Layout'], ['Xây dựng thực đơn & COGS', 'Menu & Margin Setup'], ['Chọn combo thiết bị khởi nghiệp', 'Starter Equipment Plan']] },
  { type: 'An toàn thực phẩm & QC', group: 'technical', prefix: 'SV-QC', basePrice: 3500000, unit: 'hồ sơ', leadHours: 72, variants: [['Tư vấn hồ sơ VSATTP', 'Food Safety Dossier'], ['Kiểm nghiệm vi sinh mẫu bánh', 'Microbial Lab Test'], ['Đào tạo HACCP & FEFO', 'HACCP Staff Training'], ['Thiết lập truy xuất QR Passport', 'Food Passport Setup']] },
  { type: 'Vận chuyển lạnh bánh', group: 'logistics', prefix: 'SV-LG', basePrice: 95000, unit: 'chuyến', leadHours: 2, variants: [['Giao xe lạnh bánh cưới', 'Chilled Wedding Van'], ['Giao nhanh nội thành 2h', '2h City Express'], ['Vận chuyển đông lạnh liên tỉnh', 'Intercity Cold Chain'], ['Đóng thùng xốp bảo ôn', 'Insulated Pack Add-on']] },
  { type: 'Khóa học & Workshop', group: 'education', prefix: 'SV-AC', basePrice: 750000, unit: 'học viên', leadHours: 24, variants: [['Croissant ngàn lớp căn bản', 'Croissant Fundamentals'], ['Sourdough men tự nhiên', 'Wild Yeast Sourdough'], ['Trang trí bánh kem nghệ thuật', 'Modern Cake Decorating'], ['Tính giá vốn & quản trị tiệm', 'Bakery P&L Workshop']] },
  { type: 'Chụp ảnh & Branding bánh', group: 'b2b', prefix: 'SV-MK', basePrice: 4000000, unit: 'gói chụp', leadHours: 72, variants: [['Food photography menu', 'Menu Photo Shoot'], ['Quay video kéo lớp bơ', 'Artisan Reel Production'], ['Thiết kế tem nhãn & hộp', 'Label & Box Design'], ['Nội dung ra mắt bộ sưu tập', 'Seasonal Launch Kit']] },
  { type: 'Cung ứng nhân sự bếp', group: 'education', prefix: 'SV-HR2', basePrice: 1500000, unit: 'vị trí', leadHours: 48, variants: [['Tuyển bếp trưởng Pastry', 'Pastry Chef Placement'], ['Thợ bánh ca đêm thời vụ', 'Night Shift Baker'], ['Thu ngân vận hành POS', 'POS Cashier Training'], ['Chuyên gia R&D ngắn hạn', 'Visiting R&D Advisor']] },
  { type: 'Setup phần mềm & POS', group: 'technical', prefix: 'SV-IT', basePrice: 2000000, unit: 'chi nhánh', leadHours: 24, variants: [['Nhập menu & công thức BOM', 'BOM Catalog Import'], ['Đào tạo ca POS & FEFO', 'POS Shift Onboarding'], ['Kết nối thanh toán VietQR', 'VietQR Reconciliation'], ['Thiết lập báo cáo chi nhánh', 'Multi-Branch BI Setup']] },
  { type: 'Nhượng quyền & Audit', group: 'b2b', prefix: 'SV-FR', basePrice: 12000000, unit: 'đợt kiểm định', leadHours: 120, variants: [['Xây dựng sổ tay vận hành', 'Franchise SOP Manual'], ['Audit chất lượng định kỳ', 'Store Quality Audit'], ['Đồng bộ nguồn nguyên liệu', 'Approved Vendor Sync'], ['Đánh giá hiệu suất đại lý', 'Franchisee KPI Review']] },
  { type: 'Chăm sóc khách hàng & Club', group: 'consumer', prefix: 'SV-CL', basePrice: 450000, unit: 'tháng', leadHours: 12, variants: [['Gói bánh mì sáng định kỳ', 'Morning Bread Sub'], ['Hộp bánh cuối tuần gia đình', 'Weekend Family Box'], ['Thẻ quà tặng điện tử', 'Digital Gift Voucher'], ['Quản lý dị ứng cá nhân', 'Dietary Profile Care']] },
  { type: 'Thu mua & Đấu thầu nguyên liệu', group: 'b2b', prefix: 'SV-PR', basePrice: 3000000, unit: 'phiên RFQ', leadHours: 48, variants: [['Đấu thầu bột mì quý', 'Quarterly Flour Tender'], ['So sánh báo giá bơ sữa', 'Dairy Quote Compare'], ['Tìm nguồn hạt hữu cơ', 'Organic Nut Sourcing'], ['Đặt chung giảm giá MOQ', 'Group Buying Pool']] },
  { type: 'Giải cứu & Tái chế thực phẩm', group: 'logistics', prefix: 'SV-EC', basePrice: 500000, unit: 'gói kết nối', leadHours: 6, variants: [['Kích hoạt kênh Fresh Rescue', 'Fresh Rescue Launch'], ['Kết nối bếp từ thiện địa phương', 'Charity Donation Link'], ['Thu gom dầu & bao bì sạch', 'Eco Packaging Return'], ['Báo cáo giảm lãng phí ESG', 'ESG Waste Dashboard']] },
  { type: 'Hồ sơ dinh dưỡng & Nhãn mác', group: 'technical', prefix: 'SV-NT', basePrice: 1800000, unit: 'SKU', leadHours: 48, variants: [['Phân tích năng lượng & macro', 'Macro Nutrition Calc'], ['Cảnh báo chéo dị ứng', 'Allergen Matrix'], ['In tem mã QR truy xuất', 'QR Label Print'], ['Dịch nhãn đa ngôn ngữ', '6-Language Labeling']] },
  { type: 'Trang trí & Cho thuê phụ kiện', group: 'events', prefix: 'SV-DC', basePrice: 600000, unit: 'bộ', leadHours: 12, variants: [['Chân đế bánh cưới pha lê', 'Crystal Cake Stand'], ['Tủ kính giữ lạnh mini', 'Mini Display Chiller'], ['Khay gỗ phục vụ tiệc', 'Artisan Wooden Trays'], ['Dụng cụ cắt bánh tiệc', 'Ceremony Knife Set']] },
  { type: 'Thử nghiệm menu mới', group: 'consumer', prefix: 'SV-TS', basePrice: 390000, unit: 'hộp thử', leadHours: 24, variants: [['Hộp thử bánh cưới 6 vị', 'Wedding Tasting Box'], ['Hộp thử bánh trung thu', 'Mooncake Tasting Box'], ['Khảo sát vị giác khách hàng', 'Sensory Panel Test'], ['Phiên thử bánh trực tiếp', 'Private Tasting Session']] },
  { type: 'Tư vấn tài chính & vay vốn', group: 'b2b', prefix: 'SV-FN', basePrice: 4500000, unit: 'hồ sơ', leadHours: 96, variants: [['Lập kế hoạch dòng tiền tiệm', 'Cashflow Forecast'], ['Phân tích điểm hòa vốn', 'Break-Even Modeling'], ['Định giá mở rộng chuỗi', 'Chain Expansion Model'], ['Kiểm toán hao hụt nguyên liệu', 'Yield Leakage Audit']] },
  { type: 'Dịch vụ kho lạnh thuê ngoài', group: 'logistics', prefix: 'SV-CS', basePrice: 2800000, unit: 'pallet/tháng', leadHours: 24, variants: [['Kho mát 2–6°C cho kem bơ', 'Chilled 2-6C Bay'], ['Kho đông sâu -18°C', 'Deep Freeze -18C'], ['Quản lý lô theo hạn FEFO', 'FEFO Lot Tracking'], ['Chia lẻ đơn theo chi nhánh', 'Pick & Pack Dispatch']] },
  { type: 'Gia công bao bì thiết kế', group: 'b2b', prefix: 'SV-PK', basePrice: 3200000, unit: '500 hộp', leadHours: 120, variants: [['Hộp bánh kem ép kim vàng', 'Gold Foil Cake Box'], ['Túi giấy kraft có quai', 'Kraft Carry Bag'], ['Giấy nến in họa tiết riêng', 'Branded Parchment'], ['Tem niêm phong chống mở', 'Tamper-Evident Seal']] },
  { type: 'Sự kiện & Cuộc thi nghề bánh', group: 'education', prefix: 'SV-CP', basePrice: 1200000, unit: 'suất đăng ký', leadHours: 48, variants: [['Thi làm bánh học sinh nghề', 'Student Baker Cup'], ['Giao lưu thợ bánh toàn quốc', 'National Artisan Meetup'], ['Trưng bày bánh cưới mùa vụ', 'Bridal Cake Expo'], ['Talkshow xu hướng Bakery 2026', 'Industry Trend Forum']] },
  { type: 'Dịch vụ in ảnh ăn được', group: 'consumer', prefix: 'SV-PRN', basePrice: 180000, unit: 'tờ A4', leadHours: 4, variants: [['In giấy đường cao cấp', 'Edible Sugar Sheet'], ['In giấy gạo wafer mỏng', 'Wafer Paper Print'], ['Chỉnh màu logo thương hiệu', 'Brand Color Match'], ['Cắt khuôn tròn theo size', 'Custom Die-Cut']] },
  { type: 'Kiểm định năng lượng & ESG', group: 'technical', prefix: 'SV-ES', basePrice: 2900000, unit: 'xưởng', leadHours: 72, variants: [['Đo tiêu thụ điện lò nướng', 'Oven Energy Audit'], ['Tối ưu lịch nướng giảm đỉnh', 'Off-Peak Bake Plan'], ['Chuyển đổi bao bì xanh', 'Plastic Reduction Plan'], ['Chứng nhận tiệm bánh bền vững', 'Green Bakery Badge']] },
];

/** Deterministic 108 service definitions across 27 distinct types (27 × 4) */
export const SERVICE_DEFINITIONS: ServiceDefinition[] = SERVICE_TYPE_SEEDS.flatMap((s) =>
  s.variants.map(([nameVi, nameEn], i) => ({
    code: `${s.prefix}-${i + 1}`,
    type: s.type,
    categoryGroup: s.group,
    nameVi,
    nameEn,
    startingPriceVnd: s.basePrice + i * Math.round(s.basePrice * 0.25),
    unit: s.unit,
    leadTimeHours: s.leadHours,
    summary: `Dịch vụ "${nameVi}" thuộc nhóm ${s.type} do đối tác xác thực BAKERA cung cấp với SLA rõ ràng.`,
  })),
);

/**
 * 34 Vietnamese provincial-level administrative units (6 centrally-governed cities + 28 provinces)
 * Effective post-reorganization baseline required by SMP04 §23.
 */
export const VIETNAM_PROVINCES_34: VietnamProvince[] = [
  { code: 'VN-HN', nameVi: 'Hà Nội', nameEn: 'Hanoi', region: 'Miền Bắc', type: 'Thành phố TW', lat: 21.0278, lng: 105.8342, isMajorHub: true },
  { code: 'VN-HP', nameVi: 'Hải Phòng', nameEn: 'Hai Phong', region: 'Miền Bắc', type: 'Thành phố TW', lat: 20.8449, lng: 106.6881, isMajorHub: true },
  { code: 'VN-QN', nameVi: 'Quảng Ninh', nameEn: 'Quang Ninh', region: 'Miền Bắc', type: 'Tỉnh', lat: 20.9599, lng: 107.0425, isMajorHub: false },
  { code: 'VN-BN', nameVi: 'Bắc Ninh', nameEn: 'Bac Ninh', region: 'Miền Bắc', type: 'Tỉnh', lat: 21.1861, lng: 106.0763, isMajorHub: false },
  { code: 'VN-HY', nameVi: 'Hưng Yên', nameEn: 'Hung Yen', region: 'Miền Bắc', type: 'Tỉnh', lat: 20.6464, lng: 106.0511, isMajorHub: false },
  { code: 'VN-NB', nameVi: 'Ninh Bình', nameEn: 'Ninh Binh', region: 'Miền Bắc', type: 'Tỉnh', lat: 20.2506, lng: 105.9745, isMajorHub: false },
  { code: 'VN-PT', nameVi: 'Phú Thọ', nameEn: 'Phu Tho', region: 'Miền Bắc', type: 'Tỉnh', lat: 21.3228, lng: 105.402, isMajorHub: false },
  { code: 'VN-TN', nameVi: 'Thái Nguyên', nameEn: 'Thai Nguyen', region: 'Miền Bắc', type: 'Tỉnh', lat: 21.5942, lng: 105.8482, isMajorHub: false },
  { code: 'VN-LS', nameVi: 'Lạng Sơn', nameEn: 'Lang Son', region: 'Miền Bắc', type: 'Tỉnh', lat: 21.8537, lng: 106.7615, isMajorHub: false },
  { code: 'VN-CB', nameVi: 'Cao Bằng', nameEn: 'Cao Bang', region: 'Miền Bắc', type: 'Tỉnh', lat: 22.6657, lng: 106.2579, isMajorHub: false },
  { code: 'VN-TQ', nameVi: 'Tuyên Quang', nameEn: 'Tuyen Quang', region: 'Miền Bắc', type: 'Tỉnh', lat: 21.8236, lng: 105.2142, isMajorHub: false },
  { code: 'VN-LC', nameVi: 'Lào Cai', nameEn: 'Lao Cai', region: 'Miền Bắc', type: 'Tỉnh', lat: 22.4856, lng: 103.9707, isMajorHub: false },
  { code: 'VN-SL', nameVi: 'Sơn La', nameEn: 'Son La', region: 'Miền Bắc', type: 'Tỉnh', lat: 21.3256, lng: 103.9188, isMajorHub: false },
  { code: 'VN-DB', nameVi: 'Điện Biên', nameEn: 'Dien Bien', region: 'Miền Bắc', type: 'Tỉnh', lat: 21.386, lng: 103.023, isMajorHub: false },
  { code: 'VN-LCH', nameVi: 'Lai Châu', nameEn: 'Lai Chau', region: 'Miền Bắc', type: 'Tỉnh', lat: 22.3964, lng: 103.4582, isMajorHub: false },

  { code: 'VN-TH', nameVi: 'Thanh Hóa', nameEn: 'Thanh Hoa', region: 'Miền Trung', type: 'Tỉnh', lat: 19.8067, lng: 105.7852, isMajorHub: false },
  { code: 'VN-NA', nameVi: 'Nghệ An', nameEn: 'Nghe An', region: 'Miền Trung', type: 'Tỉnh', lat: 18.6796, lng: 105.6813, isMajorHub: false },
  { code: 'VN-HT', nameVi: 'Hà Tĩnh', nameEn: 'Ha Tinh', region: 'Miền Trung', type: 'Tỉnh', lat: 18.3559, lng: 105.8877, isMajorHub: false },
  { code: 'VN-QT', nameVi: 'Quảng Trị', nameEn: 'Quang Tri', region: 'Miền Trung', type: 'Tỉnh', lat: 16.7403, lng: 107.1855, isMajorHub: false },
  { code: 'VN-HU', nameVi: 'Huế', nameEn: 'Hue', region: 'Miền Trung', type: 'Thành phố TW', lat: 16.4637, lng: 107.5909, isMajorHub: true },
  { code: 'VN-DN', nameVi: 'Đà Nẵng', nameEn: 'Da Nang', region: 'Miền Trung', type: 'Thành phố TW', lat: 16.0544, lng: 108.2022, isMajorHub: true },
  { code: 'VN-QNG', nameVi: 'Quảng Ngãi', nameEn: 'Quang Ngai', region: 'Miền Trung', type: 'Tỉnh', lat: 15.1214, lng: 108.8044, isMajorHub: false },
  { code: 'VN-GL', nameVi: 'Gia Lai', nameEn: 'Gia Lai', region: 'Miền Trung', type: 'Tỉnh', lat: 13.9833, lng: 108.0, isMajorHub: false },
  { code: 'VN-DL', nameVi: 'Đắk Lắk', nameEn: 'Dak Lak', region: 'Miền Trung', type: 'Tỉnh', lat: 12.6667, lng: 108.05, isMajorHub: false },
  { code: 'VN-KH', nameVi: 'Khánh Hòa', nameEn: 'Khanh Hoa', region: 'Miền Trung', type: 'Tỉnh', lat: 12.2388, lng: 109.1967, isMajorHub: true },
  { code: 'VN-LD', nameVi: 'Lâm Đồng', nameEn: 'Lam Dong', region: 'Miền Trung', type: 'Tỉnh', lat: 11.9404, lng: 108.4583, isMajorHub: true },

  { code: 'VN-HCM', nameVi: 'TP. Hồ Chí Minh', nameEn: 'Ho Chi Minh City', region: 'Miền Nam', type: 'Thành phố TW', lat: 10.7769, lng: 106.7009, isMajorHub: true },
  { code: 'VN-DNI', nameVi: 'Đồng Nai', nameEn: 'Dong Nai', region: 'Miền Nam', type: 'Tỉnh', lat: 10.9574, lng: 106.8427, isMajorHub: false },
  { code: 'VN-TNI', nameVi: 'Tây Ninh', nameEn: 'Tay Ninh', region: 'Miền Nam', type: 'Tỉnh', lat: 11.3352, lng: 106.1099, isMajorHub: false },
  { code: 'VN-DT', nameVi: 'Đồng Tháp', nameEn: 'Dong Thap', region: 'Miền Nam', type: 'Tỉnh', lat: 10.4938, lng: 105.6882, isMajorHub: false },
  { code: 'VN-VL', nameVi: 'Vĩnh Long', nameEn: 'Vinh Long', region: 'Miền Nam', type: 'Tỉnh', lat: 10.2537, lng: 105.9722, isMajorHub: false },
  { code: 'VN-AG', nameVi: 'An Giang', nameEn: 'An Giang', region: 'Miền Nam', type: 'Tỉnh', lat: 10.5216, lng: 105.1259, isMajorHub: false },
  { code: 'VN-CT', nameVi: 'Cần Thơ', nameEn: 'Can Tho', region: 'Miền Nam', type: 'Thành phố TW', lat: 10.0452, lng: 105.7469, isMajorHub: true },
  { code: 'VN-CM', nameVi: 'Cà Mau', nameEn: 'Ca Mau', region: 'Miền Nam', type: 'Tỉnh', lat: 9.1768, lng: 105.1524, isMajorHub: false },
];
