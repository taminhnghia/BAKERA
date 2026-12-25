/**
 * BAKERA Master Product Taxonomy, Service Taxonomy & 34 Vietnamese Administrative Units (SMP04 / SMP04.1)
 */

export interface MarketplaceCategoryDef {
  id: string;
  labelVi: string;
  labelEn: string;
  family: string;
  description: string;
  isB2B?: boolean;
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

export interface ProductGroupDef {
  id: string;
  code: string;
  labelVi: string;
  labelEn: string;
  audience: 'consumer' | 'b2b';
  marketplaceCategory: string;
  imageUrl: string;
  subCategories: Array<{ code: string; nameVi: string; nameEn: string }>;
}

/** 32 main product groups × 5 detailed sub-categories = 160 sub-categories (B2C consumer vs B2B ecosystem) */
export const MARKETPLACE_GROUPS_32: ProductGroupDef[] = [
  { id: 'birthday-cakes', code: 'GRP-01', labelVi: 'Bánh sinh nhật', labelEn: 'Birthday Cakes', audience: 'consumer', marketplaceCategory: 'Celebration Cakes', imageUrl: '/images/cake-celebration.jpg', subCategories: [{ code: 'SC-001', nameVi: 'Bánh kem tươi hoa quả', nameEn: 'Fresh Fruit Cream' }, { code: 'SC-002', nameVi: 'Bánh Hàn Quốc tối giản', nameEn: 'Korean Minimalist' }, { code: 'SC-003', nameVi: 'Bánh in ảnh ăn được', nameEn: 'Edible Photo Cake' }, { code: 'SC-004', nameVi: 'Bánh sinh nhật trẻ em', nameEn: 'Kids Theme Cake' }, { code: 'SC-005', nameVi: 'Bánh sinh nhật ít ngọt', nameEn: 'Low-Sugar Birthday' }] },
  { id: 'wedding-cakes', code: 'GRP-02', labelVi: 'Bánh cưới & Đính hôn', labelEn: 'Wedding Cakes', audience: 'consumer', marketplaceCategory: 'Celebration Cakes', imageUrl: '/images/cake-celebration.jpg', subCategories: [{ code: 'SC-006', nameVi: 'Bánh cưới 2 tầng', nameEn: '2-Tier Wedding' }, { code: 'SC-007', nameVi: 'Bánh cưới 3 tầng', nameEn: '3-Tier Wedding' }, { code: 'SC-008', nameVi: 'Bánh hoa fondant thủ công', nameEn: 'Fondant Floral' }, { code: 'SC-009', nameVi: 'Tháp cupcake cưới', nameEn: 'Wedding Cupcake Tower' }, { code: 'SC-010', nameVi: 'Bánh đính hôn minimalist', nameEn: 'Engagement Minimal' }] },
  { id: 'bento-cakes', code: 'GRP-03', labelVi: 'Bánh Bento & Mini', labelEn: 'Bento Cakes', audience: 'consumer', marketplaceCategory: 'Celebration Cakes', imageUrl: '/images/mousse-pastry.jpg', subCategories: [{ code: 'SC-011', nameVi: 'Bento 10cm hộp bã mía', nameEn: '10cm Box Bento' }, { code: 'SC-012', nameVi: 'Bento vẽ tay theo yêu cầu', nameEn: 'Hand-Painted Bento' }, { code: 'SC-013', nameVi: 'Set 2 bánh Bento đôi', nameEn: 'Couple Bento Duo' }, { code: 'SC-014', nameVi: 'Bánh mini ăn ngay', nameEn: 'Individual Mini Cake' }, { code: 'SC-015', nameVi: 'Bento viết lời chúc', nameEn: 'Message Bento' }] },
  { id: 'mousse-entremet', code: 'GRP-04', labelVi: 'Mousse & Entremet', labelEn: 'Mousse & Entremet', audience: 'consumer', marketplaceCategory: 'Mousse Cakes', imageUrl: '/images/mousse-pastry.jpg', subCategories: [{ code: 'SC-016', nameVi: 'Entremet tráng gương', nameEn: 'Mirror Glaze Entremet' }, { code: 'SC-017', nameVi: 'Mousse xoài chanh dây', nameEn: 'Mango Passion Mousse' }, { code: 'SC-018', nameVi: 'Mousse socola 70%', nameEn: 'Dark Choc Mousse' }, { code: 'SC-019', nameVi: 'Mousse matcha Uji', nameEn: 'Uji Matcha Mousse' }, { code: 'SC-020', nameVi: 'Mousse dâu Đà Lạt', nameEn: 'Dalat Berry Mousse' }] },
  { id: 'cheesecake', code: 'GRP-05', labelVi: 'Cheesecake & Tiramisu', labelEn: 'Cheesecake & Tiramisu', audience: 'consumer', marketplaceCategory: 'Mousse Cakes', imageUrl: '/images/fruit-tart.jpg', subCategories: [{ code: 'SC-021', nameVi: 'Basque Burnt Cheesecake', nameEn: 'Basque Burnt Cheesecake' }, { code: 'SC-022', nameVi: 'New York Cheesecake', nameEn: 'New York Cheesecake' }, { code: 'SC-023', nameVi: 'Cheesecake lạnh việt quất', nameEn: 'No-Bake Blueberry' }, { code: 'SC-024', nameVi: 'Tiramisu espresso Ý', nameEn: 'Classic Tiramisu' }, { code: 'SC-025', nameVi: 'Tiramisu matcha hũ', nameEn: 'Matcha Tiramisu Jar' }] },
  { id: 'croissant-viennoiserie', code: 'GRP-06', labelVi: 'Croissant & Ngàn lớp', labelEn: 'Croissants', audience: 'consumer', marketplaceCategory: 'Croissants', imageUrl: '/images/croissant-butter.jpg', subCategories: [{ code: 'SC-026', nameVi: 'Croissant bơ Pháp AOP', nameEn: 'French AOP Croissant' }, { code: 'SC-027', nameVi: 'Pain au Chocolat', nameEn: 'Pain au Chocolat' }, { code: 'SC-028', nameVi: 'Croissant hạnh nhân', nameEn: 'Almond Croissant' }, { code: 'SC-029', nameVi: 'Kouign-Amann caramel', nameEn: 'Kouign-Amann' }, { code: 'SC-030', nameVi: 'Cruffin kem trứng muối', nameEn: 'Salted Egg Cruffin' }] },
  { id: 'danish-puff', code: 'GRP-07', labelVi: 'Danish & Puff Pastry', labelEn: 'Danish & Puff', audience: 'consumer', marketplaceCategory: 'Croissants', imageUrl: '/images/croissant-butter.jpg', subCategories: [{ code: 'SC-031', nameVi: 'Danish trái cây tươi', nameEn: 'Fruit Danish' }, { code: 'SC-032', nameVi: 'Palmier cánh bướm', nameEn: 'Butter Palmier' }, { code: 'SC-033', nameVi: 'Puff táo quế', nameEn: 'Apple Turnover' }, { code: 'SC-034', nameVi: 'Su kem giòn vỏ', nameEn: 'Craquelin Choux' }, { code: 'SC-035', nameVi: 'Mille-Feuille vani', nameEn: 'Vanilla Mille-Feuille' }] },
  { id: 'sourdough', code: 'GRP-08', labelVi: 'Bánh mì Sourdough', labelEn: 'Sourdough', audience: 'consumer', marketplaceCategory: 'Sourdough', imageUrl: '/images/sourdough-loaf.jpg', subCategories: [{ code: 'SC-036', nameVi: 'Country Loaf cổ điển', nameEn: 'Country Loaf' }, { code: 'SC-037', nameVi: 'Sourdough nguyên cám', nameEn: 'Whole Wheat Sourdough' }, { code: 'SC-038', nameVi: 'Sourdough óc chó mật ong', nameEn: 'Walnut Honey Loaf' }, { code: 'SC-039', nameVi: 'Sourdough ô liu hương thảo', nameEn: 'Olive Rosemary Loaf' }, { code: 'SC-040', nameVi: 'Sourdough việt quất hạt bí', nameEn: 'Cranberry Seed Loaf' }] },
  { id: 'baguette-rolls', code: 'GRP-09', labelVi: 'Baguette & Bánh mì giòn', labelEn: 'Baguettes & Rolls', audience: 'consumer', marketplaceCategory: 'Baguettes', imageUrl: '/images/sourdough-loaf.jpg', subCategories: [{ code: 'SC-041', nameVi: 'Baguette T65 lò đá', nameEn: 'Stone-Baked Baguette' }, { code: 'SC-042', nameVi: 'Ciabatta Ý tổ ong', nameEn: 'Artisan Ciabatta' }, { code: 'SC-043', nameVi: 'Focaccia cà chua bi', nameEn: 'Cherry Tomato Focaccia' }, { code: 'SC-044', nameVi: 'Bánh mì bơ tỏi giòn', nameEn: 'Garlic Butter Baguette' }, { code: 'SC-045', nameVi: 'Kaiser Roll mè trắng', nameEn: 'Sesame Kaiser Roll' }] },
  { id: 'fruit-tarts', code: 'GRP-10', labelVi: 'Tart trái cây & Pie', labelEn: 'Fruit Tarts & Pies', audience: 'consumer', marketplaceCategory: 'Tarts', imageUrl: '/images/fruit-tart.jpg', subCategories: [{ code: 'SC-046', nameVi: 'Tart dâu tây custard', nameEn: 'Strawberry Custard Tart' }, { code: 'SC-047', nameVi: 'Tart chanh vàng meringue', nameEn: 'Lemon Meringue Tart' }, { code: 'SC-048', nameVi: 'Tart trứng Bồ Đào Nha', nameEn: 'Portuguese Egg Tart' }, { code: 'SC-049', nameVi: 'Apple Pie quế nướng', nameEn: 'Cinnamon Apple Pie' }, { code: 'SC-050', nameVi: 'Tart socola muối biển', nameEn: 'Salted Choc Tart' }] },
  { id: 'savory-quiche', code: 'GRP-11', labelVi: 'Quiche & Bánh mặn', labelEn: 'Savory & Quiche', audience: 'consumer', marketplaceCategory: 'Savory Bakery', imageUrl: '/images/office-teabreak.jpg', subCategories: [{ code: 'SC-051', nameVi: 'Quiche cải bó xôi bacon', nameEn: 'Spinach Bacon Quiche' }, { code: 'SC-052', nameVi: 'Bánh mì phô mai tỏi', nameEn: 'Garlic Cream Cheese Bread' }, { code: 'SC-053', nameVi: 'Bánh xúc xích Đức cuộn', nameEn: 'German Sausage Roll' }, { code: 'SC-054', nameVi: 'Chà bông phô mai cay', nameEn: 'Spicy Floss Bun' }, { code: 'SC-055', nameVi: 'Pizza tươi đế mỏng', nameEn: 'Artisan Pizza Base' }] },
  { id: 'cupcakes-muffins', code: 'GRP-12', labelVi: 'Cupcake & Muffin', labelEn: 'Cupcakes & Muffins', audience: 'consumer', marketplaceCategory: 'Celebration Cakes', imageUrl: '/images/party-accessories.jpg', subCategories: [{ code: 'SC-056', nameVi: 'Cupcake kem bơ vani', nameEn: 'Vanilla Buttercream' }, { code: 'SC-057', nameVi: 'Cupcake Red Velvet', nameEn: 'Red Velvet Cupcake' }, { code: 'SC-058', nameVi: 'Hộp 6 cupcake sinh nhật', nameEn: '6-Box Party Cupcakes' }, { code: 'SC-059', nameVi: 'Muffin việt quất yến mạch', nameEn: 'Blueberry Oat Muffin' }, { code: 'SC-060', nameVi: 'Muffin double chocolate', nameEn: 'Double Choc Muffin' }] },
  { id: 'cookies-biscotti', code: 'GRP-13', labelVi: 'Cookies & Biscotti', labelEn: 'Cookies & Biscotti', audience: 'consumer', marketplaceCategory: 'Cookies', imageUrl: '/images/gift-box.jpg', subCategories: [{ code: 'SC-061', nameVi: 'Soft Cookie socola muối', nameEn: 'Sea Salt Soft Cookie' }, { code: 'SC-062', nameVi: 'Biscotti nguyên cám hạt', nameEn: 'Wholewheat Biscotti' }, { code: 'SC-063', nameVi: 'Bánh quy bơ Pháp Sablé', nameEn: 'French Butter Sablé' }, { code: 'SC-064', nameVi: 'Macaron hộp quà 6 vị', nameEn: '6-Flavor Macaron Box' }, { code: 'SC-065', nameVi: 'Madeleine chanh vàng', nameEn: 'Lemon Madeleine' }] },
  { id: 'vietnamese-bakery', code: 'GRP-14', labelVi: 'Bánh Việt truyền thống', labelEn: 'Vietnamese Bakery', audience: 'consumer', marketplaceCategory: 'Vietnamese Bakery', imageUrl: '/images/hero-bakery.jpg', subCategories: [{ code: 'SC-066', nameVi: 'Bánh mì Việt lò củi', nameEn: 'Classic Banh Mi' }, { code: 'SC-067', nameVi: 'Bông lan trứng muối', nameEn: 'Salted Egg Sponge' }, { code: 'SC-068', nameVi: 'Bánh pía sầu riêng Ri6', nameEn: 'Ri6 Durian Pia' }, { code: 'SC-069', nameVi: 'Bánh chuối dừa nướng', nameEn: 'Baked Banana Coconut' }, { code: 'SC-070', nameVi: 'Bánh bò rễ tre lá dứa', nameEn: 'Pandan Honeycomb Cake' }] },
  { id: 'mooncakes', code: 'GRP-15', labelVi: 'Bánh Trung thu', labelEn: 'Mooncakes', audience: 'consumer', marketplaceCategory: 'Seasonal Specials', imageUrl: '/images/gift-box.jpg', subCategories: [{ code: 'SC-071', nameVi: 'Trung thu nướng thập cẩm', nameEn: 'Baked Assorted Mooncake' }, { code: 'SC-072', nameVi: 'Trung thu đậu xanh lá dứa', nameEn: 'Mung Bean Pandan' }, { code: 'SC-073', nameVi: 'Trung thu lava trứng muối', nameEn: 'Lava Custard Mooncake' }, { code: 'SC-074', nameVi: 'Trung thu ít đường Healthy', nameEn: 'Low-Sugar Mooncake' }, { code: 'SC-075', nameVi: 'Hộp 4 bánh quà biếu', nameEn: '4-Piece Gift Tin' }] },
  { id: 'healthy-vegan', code: 'GRP-16', labelVi: 'Healthy, Keto & Vegan', labelEn: 'Healthy & Vegan', audience: 'consumer', marketplaceCategory: 'Healthy & Vegan', imageUrl: '/images/sourdough-loaf.jpg', subCategories: [{ code: 'SC-076', nameVi: 'Bánh mì Keto hạnh nhân', nameEn: 'Keto Almond Bread' }, { code: 'SC-077', nameVi: 'Bánh kem thuần chay', nameEn: 'Vegan Celebration Cake' }, { code: 'SC-078', nameVi: 'Bánh không gluten', nameEn: 'Gluten-Free Pastry' }, { code: 'SC-079', nameVi: 'Granola & thanh năng lượng', nameEn: 'Granola Energy Bars' }, { code: 'SC-080', nameVi: 'Bánh mì ăn kiêng Low-GI', nameEn: 'Low-GI Diet Loaf' }] },
  { id: 'office-teabreak', code: 'GRP-17', labelVi: 'Combo Tea Break văn phòng', labelEn: 'Office Tea Break', audience: 'consumer', marketplaceCategory: 'Coffee Pairing', imageUrl: '/images/office-teabreak.jpg', subCategories: [{ code: 'SC-081', nameVi: 'Khay bánh 10 khách', nameEn: '10-Guest Tray' }, { code: 'SC-082', nameVi: 'Khay bánh 20 khách', nameEn: '20-Guest Tray' }, { code: 'SC-083', nameVi: 'Set bánh sáng công ty', nameEn: 'Morning Office Box' }, { code: 'SC-084', nameVi: 'Bánh sinh nhật đồng nghiệp', nameEn: 'Team Birthday Bundle' }, { code: 'SC-085', nameVi: 'Tea Break hội nghị 50+', nameEn: 'Conference Spread 50+' }] },
  { id: 'gift-boxes', code: 'GRP-18', labelVi: 'Hộp quà & Hamper', labelEn: 'Gift Boxes & Hampers', audience: 'consumer', marketplaceCategory: 'Gift Boxes', imageUrl: '/images/gift-box.jpg', subCategories: [{ code: 'SC-086', nameVi: 'Hộp quà Vàng Kem 6 vị', nameEn: 'Champagne 6-Piece' }, { code: 'SC-087', nameVi: 'Hộp quà sinh nhật kèm nến', nameEn: 'Birthday Gift Box' }, { code: 'SC-088', nameVi: 'Quà cảm ơn & tri ân', nameEn: 'Thank You Pastry Box' }, { code: 'SC-089', nameVi: 'Hamper Tết doanh nghiệp', nameEn: 'Tet Luxury Hamper' }, { code: 'SC-090', nameVi: 'Hộp quà kèm trà ô long', nameEn: 'Tea & Cookie Pairing' }] },
  { id: 'seasonal-specials', code: 'GRP-19', labelVi: 'Bánh lễ hội & Mùa vụ', labelEn: 'Seasonal Specials', audience: 'consumer', marketplaceCategory: 'Seasonal Specials', imageUrl: '/images/cake-celebration.jpg', subCategories: [{ code: 'SC-091', nameVi: 'Khúc cây Giáng sinh Yule', nameEn: 'Yule Log Cake' }, { code: 'SC-092', nameVi: 'Stollen trái cây khô Đức', nameEn: 'German Stollen' }, { code: 'SC-093', nameVi: 'Bánh Valentine tim đôi', nameEn: 'Valentine Heart Cake' }, { code: 'SC-094', nameVi: 'Bánh 8/3 & 20/10 hoa kem', nameEn: 'Floral Tribute Cake' }, { code: 'SC-095', nameVi: 'Set bánh Halloween vui nhộn', nameEn: 'Halloween Treat Box' }] },
  { id: 'fresh-rescue', code: 'GRP-20', labelVi: 'Giải cứu bánh tươi', labelEn: 'Fresh Rescue', audience: 'consumer', marketplaceCategory: 'Coffee Pairing', imageUrl: '/images/croissant-butter.jpg', subCategories: [{ code: 'SC-096', nameVi: 'Túi bánh bí mật chiều nay', nameEn: 'Surprise Evening Bag' }, { code: 'SC-097', nameVi: 'Hộp croissant cuối ngày', nameEn: 'Evening Croissant Box' }, { code: 'SC-098', nameVi: 'Ổ bánh mì sáng nướng dư', nameEn: 'Surplus Bread Loaf' }, { code: 'SC-099', nameVi: 'Bánh ngọt giảm 45%', nameEn: '45% Off Pastry Box' }, { code: 'SC-100', nameVi: 'Combo gia đình tiết kiệm', nameEn: 'Family Saver Bundle' }] },
  { id: 'breakfast-sets', code: 'GRP-21', labelVi: 'Bánh ăn sáng hằng ngày', labelEn: 'Daily Breakfast', audience: 'consumer', marketplaceCategory: 'Baguettes', imageUrl: '/images/office-teabreak.jpg', subCategories: [{ code: 'SC-101', nameVi: 'Bánh mì gối sữa Hokkaido', nameEn: 'Hokkaido Milk Shokupan' }, { code: 'SC-102', nameVi: 'Brioche bơ mềm buổi sáng', nameEn: 'Soft Butter Brioche' }, { code: 'SC-103', nameVi: 'Bagel mè đen & kem phô mai', nameEn: 'Sesame Bagel Set' }, { code: 'SC-104', nameVi: 'Combo sáng bánh + cà phê', nameEn: 'Breakfast Pairing' }, { code: 'SC-105', nameVi: 'Gói giao bánh sáng tuần', nameEn: 'Weekly Morning Pack' }] },
  { id: 'coffee-pairing', code: 'GRP-22', labelVi: 'Bánh ghép cà phê & trà', labelEn: 'Coffee Pairing', audience: 'consumer', marketplaceCategory: 'Coffee Pairing', imageUrl: '/images/croissant-butter.jpg', subCategories: [{ code: 'SC-106', nameVi: 'Canele Bordeaux vỏ giòn', nameEn: 'Bordeaux Canele' }, { code: 'SC-107', nameVi: 'Financier bơ nâu hạnh nhân', nameEn: 'Brown Butter Financier' }, { code: 'SC-108', nameVi: 'Brownie óc chó đậm vị', nameEn: 'Walnut Fudge Brownie' }, { code: 'SC-109', nameVi: 'Cinnamon Roll sốt kem', nameEn: 'Cream Cinnamon Roll' }, { code: 'SC-110', nameVi: 'Scone mứt dâu Anh', nameEn: 'English Jam Scone' }] },
  { id: 'party-accessories', code: 'GRP-23', labelVi: 'Phụ kiện tiệc & Nến bánh', labelEn: 'Party Accessories', audience: 'consumer', marketplaceCategory: 'Party Accessories', imageUrl: '/images/party-accessories.jpg', subCategories: [{ code: 'SC-111', nameVi: 'Nến số & nến ánh vàng', nameEn: 'Gold Number Candles' }, { code: 'SC-112', nameVi: 'Topper mica chúc mừng', nameEn: 'Acrylic Cake Toppers' }, { code: 'SC-113', nameVi: 'Thiệp viết tay cao cấp', nameEn: 'Greeting Cards' }, { code: 'SC-114', nameVi: 'Bộ dao dĩa gỗ sinh nhật', nameEn: 'Eco Party Cutlery' }, { code: 'SC-115', nameVi: 'Bóng bay & dây cờ trang trí', nameEn: 'Balloons & Banners' }] },
  { id: 'cake-flowers', code: 'GRP-24', labelVi: 'Hoa tươi & Kèm quà', labelEn: 'Flowers & Add-ons', audience: 'consumer', marketplaceCategory: 'Party Accessories', imageUrl: '/images/party-accessories.jpg', subCategories: [{ code: 'SC-116', nameVi: 'Bó hoa nhỏ kèm bánh kem', nameEn: 'Mini Bouquet Add-on' }, { code: 'SC-117', nameVi: 'Hoa ăn được trang trí bánh', nameEn: 'Edible Flower Pack' }, { code: 'SC-118', nameVi: 'Ruy băng lụa in lời chúc', nameEn: 'Custom Satin Ribbon' }, { code: 'SC-119', nameVi: 'Túi giữ nhiệt giao quà', nameEn: 'Insulated Gift Bag' }, { code: 'SC-120', nameVi: 'Thú bông & socola kèm', nameEn: 'Plush & Choc Bundle' }] },
  { id: 'drinks-pairings', code: 'GRP-25', labelVi: 'Trà, Cà phê & Đồ uống kèm', labelEn: 'Drinks & Pairings', audience: 'consumer', marketplaceCategory: 'Coffee Pairing', imageUrl: '/images/office-teabreak.jpg', subCategories: [{ code: 'SC-121', nameVi: 'Cà phê lạnh Cold Brew chai', nameEn: 'Bottled Cold Brew' }, { code: 'SC-122', nameVi: 'Trà ô long hoa quả hộp', nameEn: 'Fruit Oolong Tea' }, { code: 'SC-123', nameVi: 'Cacao nóng nguyên chất', nameEn: 'Artisan Hot Cacao' }, { code: 'SC-124', nameVi: 'Nước ép trái cây tiệc', nameEn: 'Party Fruit Juice' }, { code: 'SC-125', nameVi: 'Matcha latte đóng chai', nameEn: 'Bottled Matcha Latte' }] },
  { id: 'kids-school', code: 'GRP-26', labelVi: 'Bánh cho bé & Trường học', labelEn: 'Kids & School Packs', audience: 'consumer', marketplaceCategory: 'Celebration Cakes', imageUrl: '/images/cake-celebration.jpg', subCategories: [{ code: 'SC-126', nameVi: 'Bánh sinh nhật lớp 30 bé', nameEn: 'Classroom 30-Pack' }, { code: 'SC-127', nameVi: 'Bánh gấu mềm sữa tươi', nameEn: 'Soft Milk Bear Buns' }, { code: 'SC-128', nameVi: 'Cupcake không hạt an toàn', nameEn: 'Nut-Free Cupcakes' }, { code: 'SC-129', nameVi: 'Bánh quy học đường ít đường', nameEn: 'Low-Sugar Kids Cookies' }, { code: 'SC-130', nameVi: 'Kit tự trang trí tại nhà', nameEn: 'DIY Decorating Kit' }] },
  { id: 'frozen-oem', code: 'GRP-27', labelVi: 'Bánh đông lạnh OEM', labelEn: 'Frozen Bakery OEM', audience: 'b2b', marketplaceCategory: 'Frozen Bakery Products', imageUrl: '/images/workshop-kitchen.jpg', subCategories: [{ code: 'SC-131', nameVi: 'Croissant cấp đông IQF', nameEn: 'IQF Frozen Croissant' }, { code: 'SC-132', nameVi: 'Bánh mì nướng dở par-baked', nameEn: 'Par-Baked Bread' }, { code: 'SC-133', nameVi: 'Cốt bánh bông lan công nghiệp', nameEn: 'Industrial Sponge Sheet' }, { code: 'SC-134', nameVi: 'Bánh sỉ cho chuỗi café', nameEn: 'Cafe Chain Bulk Pastry' }, { code: 'SC-135', nameVi: 'Gia công nhãn hàng riêng', nameEn: 'Private Label Bakery' }] },
  { id: 'flour-grains', code: 'GRP-28', labelVi: 'Bột mì & Hạt ngũ cốc (B2B)', labelEn: 'Flour & Grains (B2B)', audience: 'b2b', marketplaceCategory: 'Flour', imageUrl: '/images/workshop-kitchen.jpg', subCategories: [{ code: 'SC-136', nameVi: 'Bột mì Pháp T55/T65 bao 25kg', nameEn: 'French T55/T65 25kg' }, { code: 'SC-137', nameVi: 'Bột nguyên cám hữu cơ', nameEn: 'Organic Whole Wheat' }, { code: 'SC-138', nameVi: 'Bột hạnh nhân mịn', nameEn: 'Blanched Almond Flour' }, { code: 'SC-139', nameVi: 'Men khô & men tươi', nameEn: 'Pro Baker Yeast' }, { code: 'SC-140', nameVi: 'Hạt dinh dưỡng giá sỉ', nameEn: 'Bulk Baking Nuts' }] },
  { id: 'dairy-chocolate', code: 'GRP-29', labelVi: 'Bơ sữa & Socola (B2B)', labelEn: 'Dairy & Chocolate (B2B)', audience: 'b2b', marketplaceCategory: 'Dairy & Chocolate', imageUrl: '/images/mousse-pastry.jpg', subCategories: [{ code: 'SC-141', nameVi: 'Bơ cán tấm Pháp 84%', nameEn: 'Laminating Butter 84%' }, { code: 'SC-142', nameVi: 'Whipping cream thùng', nameEn: 'Bulk Whipping Cream' }, { code: 'SC-143', nameVi: 'Socola couverture Bỉ', nameEn: 'Belgian Couverture' }, { code: 'SC-144', nameVi: 'Phô mai Mascarpone/Cream', nameEn: 'Mascarpone & Cream Cheese' }, { code: 'SC-145', nameVi: 'Sữa tươi thanh trùng sỉ', nameEn: 'Bulk Fresh Milk' }] },
  { id: 'packaging-b2b', code: 'GRP-30', labelVi: 'Bao bì & Hộp bánh (B2B)', labelEn: 'Packaging (B2B)', audience: 'b2b', marketplaceCategory: 'Packaging', imageUrl: '/images/gift-box.jpg', subCategories: [{ code: 'SC-146', nameVi: 'Hộp bánh kem cửa sổ kính', nameEn: 'Window Cake Boxes' }, { code: 'SC-147', nameVi: 'Túi kraft có quai giấy', nameEn: 'Kraft Carry Bags' }, { code: 'SC-148', nameVi: 'Đế bánh carton ép vàng', nameEn: 'Gold Cake Boards' }, { code: 'SC-149', nameVi: 'Hộp cupcake 4/6/12 ô', nameEn: 'Cupcake Insert Boxes' }, { code: 'SC-150', nameVi: 'Tem nhãn & niêm phong', nameEn: 'Tamper Seals & Labels' }] },
  { id: 'equipment-b2b', code: 'GRP-31', labelVi: 'Máy móc & Lò nướng (B2B)', labelEn: 'Equipment & Ovens (B2B)', audience: 'b2b', marketplaceCategory: 'Bakery Equipment', imageUrl: '/images/workshop-kitchen.jpg', subCategories: [{ code: 'SC-151', nameVi: 'Lò nướng sàn đá công nghiệp', nameEn: 'Stone Deck Oven' }, { code: 'SC-152', nameVi: 'Lò đối lưu phun ẩm', nameEn: 'Convection Steam Oven' }, { code: 'SC-153', nameVi: 'Máy nhồi bột xoắn ốc', nameEn: 'Spiral Dough Mixer' }, { code: 'SC-154', nameVi: 'Máy cán bột & cán bơ', nameEn: 'Dough Sheeter' }, { code: 'SC-155', nameVi: 'Tủ ủ & tủ trưng bày kính', nameEn: 'Proofer & Display Chiller' }] },
  { id: 'bakery-tools-b2b', code: 'GRP-32', labelVi: 'Khuôn & Dụng cụ bếp (B2B)', labelEn: 'Bakeware & Tools (B2B)', audience: 'b2b', marketplaceCategory: 'Bakery Equipment', imageUrl: '/images/workshop-kitchen.jpg', subCategories: [{ code: 'SC-156', nameVi: 'Khuôn bánh inox/nhôm đúc', nameEn: 'Anodized Cake Pans' }, { code: 'SC-157', nameVi: 'Đui bắt kem & túi bắt kem', nameEn: 'Piping Tips & Bags' }, { code: 'SC-158', nameVi: 'Bàn xoay nhôm cân bằng', nameEn: 'Cake Turntable' }, { code: 'SC-159', nameVi: 'Cân tiểu ly & nhiệt kế lò', nameEn: 'Scales & Thermometers' }, { code: 'SC-160', nameVi: 'Rổ mây ủ sourdough banneton', nameEn: 'Banneton Proofing Basket' }] },
];

export const ALL_SUBCATEGORIES_160 = MARKETPLACE_GROUPS_32.flatMap((g) =>
  g.subCategories.map((sc) => ({ ...sc, groupId: g.id, groupLabelVi: g.labelVi, audience: g.audience, marketplaceCategory: g.marketplaceCategory })),
);

/** 19 canonical Marketplace Categories (18 SMP04.1 + Party Accessories for B2C) */
export const MARKETPLACE_CATEGORIES: MarketplaceCategoryDef[] = [
  { id: 'all', labelVi: 'Tất cả danh mục', labelEn: 'All Categories', family: 'All', description: 'Toàn bộ bánh tươi, phụ kiện tiệc, quà tặng và cung ứng ngành bánh.' },
  { id: 'Celebration Cakes', labelVi: 'Bánh kem & Sinh nhật', labelEn: 'Celebration Cakes', family: 'Cakes', description: 'Bánh sinh nhật, bánh cưới, bánh bento và cupcake sự kiện.' },
  { id: 'Croissants', labelVi: 'Croissant & Ngàn lớp', labelEn: 'Croissants & Viennoiserie', family: 'Viennoiserie', description: 'Croissant bơ Pháp, pain au chocolat, kouign-amann ngàn lớp.' },
  { id: 'Sourdough', labelVi: 'Bánh mì Sourdough', labelEn: 'Sourdough Bread', family: 'Artisan Bread', description: 'Bánh mì men tự nhiên ủ lạnh 24–48 giờ vỏ giòn ruột dai.' },
  { id: 'Mousse Cakes', labelVi: 'Mousse & Entremet', labelEn: 'Mousse & Entremet', family: 'Patisserie', description: 'Bánh lạnh nhiều tầng, cheesecake và tiramisu.' },
  { id: 'Tarts', labelVi: 'Tart & Quiche', labelEn: 'Tarts & Quiche', family: 'Patisserie', description: 'Tart trái cây tươi, lemon curd, tart trứng và quiche mặn.' },
  { id: 'Baguettes', labelVi: 'Baguette & Bánh mì sáng', labelEn: 'Baguettes', family: 'Artisan Bread', description: 'Baguette truyền thống, shokupan, brioche ăn sáng.' },
  { id: 'Vietnamese Bakery', labelVi: 'Bánh Việt truyền thống', labelEn: 'Vietnamese Bakery', family: 'Heritage', description: 'Bánh trung thu, bánh pía, bánh mì Việt, bông lan trứng muối.' },
  { id: 'Cookies', labelVi: 'Cookies & Biscotti', labelEn: 'Cookies & Biscotti', family: 'Dry Bakery', description: 'Bánh quy bơ, socola chip, macaron, biscotti và sablé.' },
  { id: 'Savory Bakery', labelVi: 'Bánh mặn & Pizza', labelEn: 'Savory Bakery', family: 'Savory', description: 'Bánh mì phô mai, focaccia, brioche mặn và đế pizza tươi.' },
  { id: 'Healthy & Vegan', labelVi: 'Healthy, Keto & Vegan', labelEn: 'Healthy & Vegan', family: 'Specialty Diet', description: 'Ít đường, không gluten, thuần chay, giàu chất xơ.' },
  { id: 'Gift Boxes', labelVi: 'Hộp quà & Hamper', labelEn: 'Gift Boxes', family: 'Corporate Gifting', description: 'Set quà Tết, Trung thu, hội nghị và quà tặng doanh nghiệp.' },
  { id: 'Seasonal Specials', labelVi: 'Bộ sưu tập theo mùa', labelEn: 'Seasonal Specials', family: 'Seasonal', description: 'Bánh Giáng sinh, Trung thu, Valentine, Tết Nguyên Đán.' },
  { id: 'Coffee Pairing', labelVi: 'Tea Break & Cà phê', labelEn: 'Coffee Pairing', family: 'HoReCa', description: 'Combo bánh ghép cà phê, tea break văn phòng và giải cứu bánh.' },
  { id: 'Party Accessories', labelVi: 'Phụ kiện tiệc & Nến', labelEn: 'Party Accessories', family: 'Accessories', description: 'Nến ánh vàng, topper, thiệp viết tay, hoa tươi và bộ dao dĩa.' },
  { id: 'Frozen Bakery Products', labelVi: 'Bánh đông lạnh OEM', labelEn: 'Frozen Bakery OEM', family: 'OEM / ODM', description: 'Bột ngàn lớp cấp đông, bánh nướng dở par-baked cho quán café.', isB2B: true },
  { id: 'Flour', labelVi: 'Bột mì & Hạt (B2B)', labelEn: 'Flour & Grains', family: 'Ingredients', description: 'Bột T55, T65, bột nguyên cám, bột hạnh nhân và men.', isB2B: true },
  { id: 'Dairy & Chocolate', labelVi: 'Bơ sữa & Socola (B2B)', labelEn: 'Dairy & Chocolate', family: 'Ingredients', description: 'Bơ lạt AOP, whipping cream, phô mai mascarpone, couverture.', isB2B: true },
  { id: 'Packaging', labelVi: 'Bao bì & Hộp bánh (B2B)', labelEn: 'Packaging', family: 'Supplies', description: 'Hộp kraft, ruy băng, khay bánh giấy thực phẩm và túi giữ nhiệt.', isB2B: true },
  { id: 'Bakery Equipment', labelVi: 'Máy móc & Dụng cụ (B2B)', labelEn: 'Bakery Equipment', family: 'Equipment', description: 'Lò nướng sàn, máy nhồi bột, tủ ủ, khuôn inox và nhiệt kế.', isB2B: true },
];

export function resolveProvinceCoords(cityName?: string | null): { lat: number; lng: number; provinceCode: string; normalizedCity: string } {
  if (!cityName) {
    return { lat: 10.7769, lng: 106.7009, provinceCode: 'VN-HCM', normalizedCity: 'TP. Hồ Chí Minh' };
  }
  const clean = cityName.toLowerCase().replace(/đ/g, 'd').normalize('NFD').replace(/[\u0300-\u036f]/g, '').trim();
  const aliasMap: Record<string, string> = {
    'sai gon': 'VN-HCM',
    'saigon': 'VN-HCM',
    'hcm': 'VN-HCM',
    'tp hcm': 'VN-HCM',
    'ho chi minh': 'VN-HCM',
    'da lat': 'VN-LD',
    'dalat': 'VN-LD',
    'nha trang': 'VN-KH',
    'vung tau': 'VN-HCM',
    'binh duong': 'VN-HCM',
    'quy nhon': 'VN-GL',
    'buon ma thuot': 'VN-DL',
  };
  const aliasCode = aliasMap[clean];
  if (aliasCode) {
    const found = VIETNAM_PROVINCES_34.find((p) => p.code === aliasCode);
    if (found) return { lat: found.lat, lng: found.lng, provinceCode: found.code, normalizedCity: found.nameVi };
  }
  const match = VIETNAM_PROVINCES_34.find((p) => {
    const vi = p.nameVi.toLowerCase().replace(/đ/g, 'd').normalize('NFD').replace(/[\u0300-\u036f]/g, '');
    const en = p.nameEn.toLowerCase();
    return vi.includes(clean) || clean.includes(vi) || en.includes(clean) || p.code.toLowerCase() === clean;
  });
  if (match) {
    return { lat: match.lat, lng: match.lng, provinceCode: match.code, normalizedCity: match.nameVi };
  }
  return { lat: 10.7769, lng: 106.7009, provinceCode: 'VN-HCM', normalizedCity: cityName };
}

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
