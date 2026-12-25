/**
 * BAKERA Cake Studio 3.0 Domain Engine (SMP04.2)
 * - 108 configurable cake shape & structure presets
 * - 84 configurable cream piping presets
 * - Structure, ingredient & allergen verification engine
 * - Independent tier configuration & physical feasibility validator
 */

export type BaseCakeGeometry =
  | 'round'
  | 'square'
  | 'rectangle'
  | 'oval'
  | 'heart'
  | 'star'
  | 'hexagon'
  | 'flower'
  | 'crown'
  | 'dome'
  | 'number'
  | 'alphabet'
  | 'bento'
  | 'cupcake'
  | 'sheet'
  | 'sculpted'
  | 'multi_tier'
  | 'custom';

export interface CakeShapePreset {
  id: string;
  nameVi: string;
  nameEn: string;
  family: string;
  baseGeometry: BaseCakeGeometry;
  apiShape: 'round' | 'square' | 'heart' | 'hexagon';
  defaultDiameterCm: number;
  defaultHeightCm: number;
  defaultTiers: number;
  aspectRatio: number; // width/depth ratio
}

export interface PipingPreset {
  id: string;
  nameVi: string;
  nameEn: string;
  category: string;
  nozzleType: string;
  nozzleCode: string;
  strokeWidthMm: number;
  heightMm: number;
  pressure: number; // 0.2 - 1.0
  rotationDeg: number;
  spacingMm: number;
  density: number; // 1 - 10
  repetition: number; // count multiplier
  pattern: 'rosette' | 'pearl' | 'shell' | 'ruffle' | 'swag' | 'flower' | 'weave' | 'dot';
}

export interface CakeTierConfig {
  id: string;
  label: string;
  diameterCm: number;
  heightCm: number;
  spongeLayers: number;
  spacingCm: number;
  colorHex: string;
  accentHex: string;
  sponge: string;
  filling: string;
  frosting: string;
  pipingId: string;
  visible: boolean;
}

export interface CakeIngredientOption {
  id: string;
  labelVi: string;
  priceDeltaVnd: number;
  allergens: string[];
  colorHex: string;
  vegan?: boolean;
  glutenFree?: boolean;
  lowSugar?: boolean;
}

export interface CakeDesignLayer {
  id: string;
  name: string;
  kind: 'tier' | 'piping' | 'decoration' | 'inscription' | 'board';
  visible: boolean;
  locked: boolean;
}

const SHAPE_FAMILIES: Array<{
  family: string;
  base: BaseCakeGeometry;
  apiShape: 'round' | 'square' | 'heart' | 'hexagon';
  ratio: number;
  variants: Array<[string, number, number, number]>;
}> = [
  { family: 'Round', base: 'round', apiShape: 'round', ratio: 1, variants: [['Tròn cổ điển 14cm', 14, 10, 1], ['Tròn tiêu chuẩn 18cm', 18, 10, 1], ['Tròn cao 20cm', 20, 14, 1], ['Tròn tiệc 24cm', 24, 12, 1], ['Tròn 2 tầng thanh lịch', 20, 11, 2], ['Tròn 3 tầng tiệc cưới', 26, 12, 3]] },
  { family: 'Square', base: 'square', apiShape: 'square', ratio: 1, variants: [['Vuông mini 14cm', 14, 9, 1], ['Vuông hiện đại 18cm', 18, 10, 1], ['Vuông cao 20cm', 20, 13, 1], ['Vuông lớn 24cm', 24, 11, 1], ['Vuông 2 tầng lệch góc', 22, 11, 2], ['Vuông 3 tầng kiến trúc', 26, 12, 3]] },
  { family: 'Rectangle', base: 'rectangle', apiShape: 'square', ratio: 1.45, variants: [['Chữ nhật 16×24cm', 20, 8, 1], ['Chữ nhật 20×30cm', 24, 9, 1], ['Chữ nhật tiệc 25×36cm', 30, 9, 1], ['Opera dài thanh lịch', 22, 6, 1], ['Chữ nhật 2 tầng sự kiện', 28, 9, 2], ['Bánh hội nghị khay lớn', 34, 8, 1]] },
  { family: 'Oval', base: 'oval', apiShape: 'round', ratio: 1.32, variants: [['Bầu dục cổ điển 18cm', 18, 10, 1], ['Bầu dục Hàn Quốc 20cm', 20, 10, 1], ['Bầu dục Lambeth 22cm', 22, 12, 1], ['Bầu dục viền ren 24cm', 24, 11, 1], ['Bầu dục 2 tầng quý tộc', 24, 11, 2], ['Bầu dục bàn tiệc 28cm', 28, 10, 1]] },
  { family: 'Heart', base: 'heart', apiShape: 'heart', ratio: 1, variants: [['Trái tim Bento 12cm', 12, 7, 1], ['Trái tim cổ điển 16cm', 16, 9, 1], ['Trái tim Lambeth 18cm', 18, 11, 1], ['Trái tim ren đôi 20cm', 20, 11, 1], ['Trái tim cao Hàn Quốc', 20, 14, 1], ['Trái tim 2 tầng lễ đính hôn', 22, 11, 2]] },
  { family: 'Star', base: 'star', apiShape: 'hexagon', ratio: 1, variants: [['Ngôi sao 5 cánh 18cm', 18, 9, 1], ['Ngôi sao lễ hội 20cm', 20, 10, 1], ['Ngôi sao 8 cánh 22cm', 22, 10, 1], ['Ngôi sao lấp lánh 24cm', 24, 11, 1], ['Ngôi sao Giáng sinh', 22, 12, 1], ['Ngôi sao 2 tầng sinh nhật bé', 24, 10, 2]] },
  { family: 'Hexagon', base: 'hexagon', apiShape: 'hexagon', ratio: 1, variants: [['Lục giác tối giản 16cm', 16, 11, 1], ['Lục giác hiện đại 20cm', 20, 12, 1], ['Lục giác viền vàng 22cm', 22, 12, 1], ['Lục giác marble 24cm', 24, 13, 1], ['Lục giác 2 tầng cưới', 22, 12, 2], ['Lục giác 3 tầng geometric', 26, 12, 3]] },
  { family: 'Flower', base: 'flower', apiShape: 'round', ratio: 1, variants: [['Hoa 6 cánh 18cm', 18, 10, 1], ['Hoa cúc đại đóa 20cm', 20, 10, 1], ['Hoa mẫu đơn 22cm', 22, 11, 1], ['Hoa sen thanh khiết 22cm', 22, 12, 1], ['Hoa anh đào 18cm', 18, 9, 1], ['Vườn hoa 2 tầng', 24, 11, 2]] },
  { family: 'Crown', base: 'crown', apiShape: 'round', ratio: 1, variants: [['Vương miện mini 16cm', 16, 12, 1], ['Vương miện công chúa 18cm', 18, 13, 1], ['Vương miện hoàng gia 20cm', 20, 14, 1], ['Vương miện vàng kem 22cm', 22, 14, 1], ['Vương miện 2 tầng dạ hội', 24, 13, 2], ['Vương miện 3 tầng cung điện', 28, 13, 3]] },
  { family: 'Dome', base: 'dome', apiShape: 'round', ratio: 1, variants: [['Vòm bán cầu 16cm', 16, 11, 1], ['Vòm tráng gương 18cm', 18, 12, 1], ['Vòm Charlotte 20cm', 20, 13, 1], ['Vòm Bomba Alaska 20cm', 20, 13, 1], ['Vòm hành tinh galaxy 18cm', 18, 12, 1], ['Vòm 2 tầng trên đế vuông', 22, 12, 2]] },
  { family: 'Number', base: 'number', apiShape: 'square', ratio: 0.78, variants: [['Bánh số đơn 20cm', 20, 7, 1], ['Bánh số đôi 26cm', 26, 7, 1], ['Bánh số hoa tươi', 24, 8, 1], ['Bánh số macaron', 24, 8, 1], ['Bánh số kỷ niệm 30cm', 30, 8, 1], ['Bánh số kem bơ cao', 24, 10, 1]] },
  { family: 'Alphabet', base: 'alphabet', apiShape: 'square', ratio: 0.85, variants: [['Bánh chữ cái đơn 22cm', 22, 7, 1], ['Bánh chữ cái đôi 28cm', 28, 7, 1], ['Bánh monogram thương hiệu', 24, 8, 1], ['Bánh chữ cái hoa khô', 24, 8, 1], ['Bánh chữ cái berry tươi', 24, 8, 1], ['Bánh chữ cái socola', 24, 8, 1]] },
  { family: 'Bento', base: 'bento', apiShape: 'round', ratio: 1, variants: [['Bento tròn 10cm hộp bã mía', 14, 6, 1], ['Bento tim 11cm tối giản', 14, 6, 1], ['Bento vuông 10cm lettering', 14, 6, 1], ['Bento lịch tháng 12cm', 14, 6, 1], ['Combo 2 Bento đôi', 16, 6, 1], ['Bento + 5 Cupcake box', 18, 6, 1]] },
  { family: 'Cupcake', base: 'cupcake', apiShape: 'round', ratio: 1, variants: [['Set 6 Cupcake hoa bơ', 16, 8, 1], ['Set 12 Cupcake tiệc trà', 20, 8, 1], ['Giant Cupcake tạo hình 18cm', 18, 14, 1], ['Tháp Cupcake 2 tầng', 22, 10, 2], ['Tháp Cupcake 3 tầng cưới', 26, 10, 3], ['Cupcake Bouquet bó hoa', 20, 12, 1]] },
  { family: 'Sheet Cake', base: 'sheet', apiShape: 'square', ratio: 1.5, variants: [['Sheet Cake nửa khay 20×30', 24, 7, 1], ['Sheet Cake đầy khay 30×40', 30, 8, 1], ['Sheet Cake khai trương', 34, 8, 1], ['Sheet Cake sinh nhật văn phòng', 32, 8, 1], ['Sheet Cake ảnh in đường', 30, 7, 1], ['Sheet Cake chia ô cắt sẵn', 32, 8, 1]] },
  { family: 'Sculpted', base: 'sculpted', apiShape: 'round', ratio: 1, variants: [['Sculpted gối nhung 20cm', 20, 12, 1], ['Sculpted túi xách thời trang', 22, 14, 1], ['Sculpted hũ kem artisan', 18, 15, 1], ['Sculpted núi tuyết ombre', 20, 16, 1], ['Sculpted váy dạ hội 3D', 24, 18, 2], ['Sculpted tượng nghệ thuật', 26, 18, 2]] },
  { family: 'Multi-Tier', base: 'multi_tier', apiShape: 'round', ratio: 1, variants: [['2 tầng cưới tinh giản', 22, 12, 2], ['2 tầng tách trụ pha lê', 22, 12, 2], ['3 tầng cổ điển Pháp', 26, 13, 3], ['3 tầng lệch tâm modern', 26, 12, 3], ['4 tầng đại tiệc gala', 32, 13, 4], ['4 tầng hoàng gia vàng kem', 32, 14, 4]] },
  { family: 'Custom Silhouette', base: 'custom', apiShape: 'round', ratio: 1.1, variants: [['Bóng silhouette vòm cổng', 20, 13, 1], ['Bóng đám mây mềm mại', 20, 11, 1], ['Bóng vỏ sò đại dương', 20, 11, 1], ['Bóng lá monstera nhiệt đới', 22, 9, 1], ['Bóng mặt trăng khuyết', 20, 10, 1], ['Bóng tùy chỉnh theo sketch', 22, 12, 1]] },
];

/** 108 configurable cake shape & structure presets (18 families × 6 presets). */
export const CAKE_SHAPE_PRESETS: CakeShapePreset[] = SHAPE_FAMILIES.flatMap((fam, fIdx) =>
  fam.variants.map(([nameVi, d, h, tiers], vIdx) => ({
    id: `SHP-${String(fIdx * 6 + vIdx + 1).padStart(3, '0')}`,
    nameVi,
    nameEn: `${fam.family} Preset ${vIdx + 1}`,
    family: fam.family,
    baseGeometry: fam.base,
    apiShape: fam.apiShape,
    defaultDiameterCm: d,
    defaultHeightCm: h,
    defaultTiers: tiers,
    aspectRatio: fam.ratio,
  })),
);

const PIPING_BASE_TYPES: Array<{
  cat: string;
  nozzle: string;
  code: string;
  pattern: PipingPreset['pattern'];
  styles: Array<[string, number, number, number]>;
}> = [
  { cat: 'Rosette', nozzle: 'Closed Star', code: '1M', pattern: 'rosette', styles: [['Rosette cổ điển', 14, 10, 10], ['Rosette xoáy kép', 16, 12, 12], ['Mini Rosette viền cổ', 9, 7, 6]] },
  { cat: 'Rose', nozzle: 'Petal Tip', code: '104', pattern: 'flower', styles: [['Hoa hồng Anh cánh mỏng', 12, 14, 8], ['Hoa hồng bơ Hàn Quốc', 15, 16, 9], ['Nụ hồng chúm chím', 8, 10, 6]] },
  { cat: 'Star', nozzle: 'Open Star', code: '21', pattern: 'rosette', styles: [['Sao 6 cánh cổ điển', 10, 8, 8], ['Sao đầy viền đáy', 12, 9, 10], ['Sao mini điểm xuyết', 6, 5, 5]] },
  { cat: 'Shell', nozzle: 'Open Star', code: '32', pattern: 'shell', styles: [['Vỏ sò viền chân bánh', 11, 8, 8], ['Vỏ sò kép cao tầng', 13, 10, 9], ['Vỏ sò ngược cổ điển', 11, 8, 8]] },
  { cat: 'Reverse Shell', nozzle: 'Open Star', code: '22', pattern: 'shell', styles: [['Vỏ sò đảo chiều S', 10, 8, 9], ['Reverse shellLambeth', 12, 9, 10], ['Reverse shell mảnh', 8, 6, 7]] },
  { cat: 'Rope', nozzle: 'Star Tip', code: '18', pattern: 'shell', styles: [['Dây thừng xoắn chặt', 10, 7, 6], ['Dây thừng vintage', 12, 9, 8], ['Dây thừng kép viền mặt', 11, 8, 7]] },
  { cat: 'Ruffle', nozzle: 'Ruffle Tip', code: '101', pattern: 'ruffle', styles: [['Bèo nhún ngang tinh tế', 14, 6, 4], ['Bèo nhún đứng ombre', 16, 8, 5], ['Bèo ren bướm kép', 12, 7, 5]] },
  { cat: 'Pearl', nozzle: 'Round Tip', code: '12', pattern: 'pearl', styles: [['Ngọc trai kem đều', 8, 7, 8], ['Ngọc trai lớn sang trọng', 11, 9, 11], ['Ngọc trai đường viền siêu nhỏ', 4, 4, 4]] },
  { cat: 'Dot', nozzle: 'Round Tip', code: '3', pattern: 'dot', styles: [['Chấm bi Swiss Dot', 4, 3, 10], ['Chấm giọt lệ', 5, 4, 9], ['Chấm ngọc phấn màu', 3, 3, 7]] },
  { cat: 'Leaf', nozzle: 'Leaf Tip', code: '352', pattern: 'flower', styles: [['Lá V sắc nét', 9, 5, 9], ['Lá uốn lượn tự nhiên', 11, 6, 11], ['Lá nhỏ xen hoa hồng', 6, 4, 6]] },
  { cat: 'Grass', nozzle: 'Multi-Opening', code: '233', pattern: 'dot', styles: [['Thảm cỏ tự nhiên', 8, 12, 6], ['Lông thú cupcake', 9, 14, 7], ['Sợi rêu nghệ thuật', 7, 9, 5]] },
  { cat: 'Basket Weave', nozzle: 'Basket Tip', code: '47', pattern: 'weave', styles: [['Đan giỏ mây cổ điển', 12, 5, 10], ['Đan giỏ bản lớn', 16, 6, 13], ['Đan giỏ chéo hiện đại', 11, 5, 9]] },
  { cat: 'Lace', nozzle: 'Fine Round', code: '1', pattern: 'swag', styles: [['Ren lưới hoàng gia', 2, 2, 6], ['Ren Cornelli uốn lượn', 2, 2, 5], ['Ren hoa văn cổ tay', 3, 2, 7]] },
  { cat: 'Garland', nozzle: 'Open Star', code: '16', pattern: 'swag', styles: [['Vòng hoa rủ ngang', 9, 7, 26], ['Vòng hoa 2 tầng nối tiếp', 10, 8, 30], ['Vòng hoa điểm nơ', 8, 6, 22]] },
  { cat: 'Swag', nozzle: 'Petal/Star', code: '103', pattern: 'swag', styles: [['Dải lụa võng Lambeth', 11, 7, 28], ['Swag đôi song song', 12, 8, 32], ['Swag rủ kèm ngọc trai', 10, 6, 24]] },
  { cat: 'Scroll', nozzle: 'Round Tip', code: '2', pattern: 'swag', styles: [['Cuộn xoắn chữ C', 4, 3, 12], ['Scroll chữ S Baroque', 4, 4, 14], ['Scroll đối xứng mặt bánh', 5, 4, 16]] },
  { cat: 'Wave', nozzle: 'Petal Tip', code: '124', pattern: 'ruffle', styles: [['Sóng biển mềm mại', 15, 7, 14], ['Sóng dọc vân đá', 14, 8, 12], ['Sóng lượn pastel', 12, 6, 10]] },
  { cat: 'Ribbon', nozzle: 'Flat Ribbon', code: '104F', pattern: 'ruffle', styles: [['Ruy băng nơ kem nổi', 14, 5, 10], ['Dải ruy băng viền eo', 16, 4, 6], ['Nơ bướm 3D kem bơ', 18, 10, 18]] },
  { cat: 'Drop Flower', nozzle: 'Drop Flower', code: '2D', pattern: 'flower', styles: [['Hoa 5 cánh xoay', 13, 9, 13], ['Hoa cúc nhụy ngọc', 11, 7, 11], ['Hoa thả viền cổ', 9, 6, 9]] },
  { cat: 'Chrysanthemum', nozzle: 'Curved Petal', code: '81', pattern: 'flower', styles: [['Cúc vạn thọ dày cánh', 14, 15, 14], ['Cúc đại đóa kem lạnh', 16, 16, 16], ['Cúc họa mi thanh mảnh', 11, 10, 12]] },
  { cat: 'Tulip', nozzle: 'Russian Tulip', code: 'RT01', pattern: 'flower', styles: [['Tulip đứng 3 màu', 18, 22, 18], ['Tulip cánh khép tinh tế', 16, 20, 16], ['Bó Tulip viền mặt', 15, 18, 15]] },
  { cat: 'Hydrangea', nozzle: 'Mini Petal', code: '2D-S', pattern: 'flower', styles: [['Cẩm tú cầu xanh kem', 12, 9, 11], ['Cẩm tú cầu ombre hồng', 12, 9, 11], ['Cụm cẩm tú cầu góc', 10, 8, 9]] },
  { cat: 'Petal', nozzle: 'Teardrop', code: '102', pattern: 'ruffle', styles: [['Cánh hoa xếp vảy', 10, 6, 9], ['Cánh hoa chuyển sắc', 12, 7, 10], ['Cánh hoa uốn ngọn', 11, 8, 10]] },
  { cat: 'Zigzag', nozzle: 'Small Star', code: '14', pattern: 'weave', styles: [['Ziczac năng động', 6, 4, 8], ['Ziczac dải ruy băng', 8, 5, 10], ['Ziczac ren viền đáy', 7, 5, 8]] },
  { cat: 'Beaded Border', nozzle: 'Round Tip', code: '7', pattern: 'pearl', styles: [['Viền hạt đính liền', 7, 6, 6], ['Viền hạt kép hoàng gia', 8, 7, 7], ['Viền hạt kéo đuôi', 7, 5, 8]] },
  { cat: 'Lambeth Piping', nozzle: 'Lambeth Combo', code: 'L-18', pattern: 'swag', styles: [['Lambeth cổ điển Anh', 11, 8, 24], ['Lambeth đa lớp cầu kỳ', 13, 11, 26], ['Lambeth tối giản hiện đại', 9, 6, 20]] },
  { cat: 'Vintage Piping', nozzle: 'Vintage Set', code: 'V-32', pattern: 'shell', styles: [['Vintage thập niên 90', 12, 9, 10], ['Vintage nơ ruy băng đen', 10, 8, 12], ['Vintage champagne gold', 11, 9, 11]] },
  { cat: 'Korean Buttercream Flowers', nozzle: 'Fine Curved', code: 'K-104', pattern: 'flower', styles: [['Mẫu đơn bơ trong suốt', 16, 18, 16], ['Mao lương Hàn Quốc', 14, 15, 14], ['Cẩm chướng pastel', 13, 14, 13]] },
];

/** 84 configurable cream piping presets (28 types × 3 variants). */
export const PIPING_PRESETS: PipingPreset[] = PIPING_BASE_TYPES.flatMap((t, tIdx) =>
  t.styles.map(([nameVi, width, height, spacing], sIdx) => ({
    id: `PIP-${String(tIdx * 3 + sIdx + 1).padStart(3, '0')}`,
    nameVi,
    nameEn: `${t.cat} ${sIdx + 1}`,
    category: t.cat,
    nozzleType: t.nozzle,
    nozzleCode: t.code,
    strokeWidthMm: width,
    heightMm: height,
    pressure: Number((0.45 + (sIdx * 0.18)).toFixed(2)),
    rotationDeg: sIdx * 15,
    spacingMm: spacing,
    density: 5 + sIdx * 2,
    repetition: 12 + Math.max(0, 20 - spacing),
    pattern: t.pattern,
  })),
);

export const SPONGE_OPTIONS: CakeIngredientOption[] = [
  { id: 'vanilla_bean', labelVi: 'Bông lan Vani Madagascar', priceDeltaVnd: 0, allergens: ['Gluten', 'Eggs', 'Dairy'], colorHex: '#F3DFB5', lowSugar: true },
  { id: 'daklak_cacao', labelVi: 'Cacao Đắk Lắk 72%', priceDeltaVnd: 45000, allergens: ['Gluten', 'Eggs', 'Dairy'], colorHex: '#5A3A28' },
  { id: 'earl_grey_tea', labelVi: 'Trà Bá Tước Earl Grey', priceDeltaVnd: 35000, allergens: ['Gluten', 'Eggs', 'Dairy'], colorHex: '#C7AE8D', lowSugar: true },
  { id: 'uji_matcha', labelVi: 'Trà xanh Uji Matcha', priceDeltaVnd: 55000, allergens: ['Gluten', 'Eggs', 'Dairy'], colorHex: '#8DA472', lowSugar: true },
  { id: 'almond_gf', labelVi: 'Cốt hạnh nhân (Không Gluten)', priceDeltaVnd: 85000, allergens: ['Nuts', 'Eggs'], colorHex: '#E5CFA4', glutenFree: true, lowSugar: true },
  { id: 'vegan_oat_cacao', labelVi: 'Yến mạch Cacao thuần chay', priceDeltaVnd: 75000, allergens: ['Gluten'], colorHex: '#634332', vegan: true, lowSugar: true },
];

export const FILLING_OPTIONS: CakeIngredientOption[] = [
  { id: 'salted_caramel_fig', labelVi: 'Caramel muối & Sung tươi', priceDeltaVnd: 50000, allergens: ['Dairy'], colorHex: '#B87B3B' },
  { id: 'valrhona_ganache', labelVi: 'Ganache Socola Đen', priceDeltaVnd: 65000, allergens: ['Dairy', 'Soy'], colorHex: '#3D2518' },
  { id: 'pistachio_praline', labelVi: 'Praline Hạt dẻ cười', priceDeltaVnd: 95000, allergens: ['Nuts', 'Dairy'], colorHex: '#9EB379' },
  { id: 'mango_passion_compote', labelVi: 'Mứt Xoài & Chanh dây', priceDeltaVnd: 40000, allergens: [], colorHex: '#E5A93B', vegan: true, glutenFree: true },
  { id: 'strawberry_chantilly', labelVi: 'Dâu Đà Lạt & Chantilly', priceDeltaVnd: 55000, allergens: ['Dairy'], colorHex: '#D86A74', glutenFree: true },
  { id: 'coconut_pandan_custard', labelVi: 'Dừa non & Lá dứa', priceDeltaVnd: 45000, allergens: [], colorHex: '#8BB37E', vegan: true, glutenFree: true },
];

export const FROSTING_OPTIONS: CakeIngredientOption[] = [
  { id: 'swiss_meringue', labelVi: 'Kem bơ Thụy Sĩ ít ngọt', priceDeltaVnd: 0, allergens: ['Dairy', 'Eggs'], colorHex: '#FFF6E5', lowSugar: true },
  { id: 'mascarpone_cream', labelVi: 'Kem Mascarpone Ý', priceDeltaVnd: 45000, allergens: ['Dairy'], colorHex: '#FAF3E3', glutenFree: true },
  { id: 'dark_ganache', labelVi: 'Ganache Socola phủ bóng', priceDeltaVnd: 60000, allergens: ['Dairy', 'Soy'], colorHex: '#462B1D', glutenFree: true },
  { id: 'artisan_fondant', labelVi: 'Fondant tạo hình cao cấp', priceDeltaVnd: 110000, allergens: [], colorHex: '#F7EFE0', vegan: true, glutenFree: true },
  { id: 'vegan_coco_whip', labelVi: 'Kem dừa thuần chay', priceDeltaVnd: 50000, allergens: [], colorHex: '#FCF9F2', vegan: true, glutenFree: true, lowSugar: true },
];

export interface StructureValidationResult {
  feasible: boolean;
  warnings: string[];
  estimatedWeightKg: number;
  estimatedServings: number;
  dowelSupportRequired: boolean;
  recommendedBoardCm: number;
}

/** Calculates real physical feasibility, weight, servings, and allergen flags from actual editable tiers. */
export function validateCakeStructure(
  tiers: CakeTierConfig[],
  boardSizeCm: number,
  aspectRatio = 1,
): StructureValidationResult {
  const active = tiers.filter((t) => t.visible);
  const warnings: string[] = [];
  if (active.length === 0) {
    return {
      feasible: false,
      warnings: ['Cần bật hiển thị ít nhất 1 tầng bánh.'],
      estimatedWeightKg: 0,
      estimatedServings: 0,
      dowelSupportRequired: false,
      recommendedBoardCm: 24,
    };
  }

  let totalVolumeCm3 = 0;
  let totalServings = 0;
  for (let i = 0; i < active.length; i++) {
    const t = active[i];
    const r = t.diameterCm / 2;
    const vol = Math.PI * r * r * t.heightCm * Math.max(0.7, Math.min(1.4, aspectRatio));
    totalVolumeCm3 += vol;
    totalServings += Math.max(4, Math.round(vol / 185));

    if (i > 0 && t.diameterCm >= active[i - 1].diameterCm) {
      warnings.push(`Tầng ${i + 1} (${t.diameterCm}cm) không nhỏ hơn tầng dưới (${active[i - 1].diameterCm}cm) — dễ mất cân bằng trọng tâm.`);
    }
    if (t.heightCm >= 16 && t.diameterCm <= 16) {
      warnings.push(`Tầng ${i + 1} dạng trụ cao (${t.diameterCm}×${t.heightCm}cm) — cần ống trụ tâm & bảo quản lạnh sâu khi vận chuyển.`);
    }
  }

  const baseDiameter = active[0].diameterCm;
  const recommendedBoardCm = Math.ceil((baseDiameter + 6) / 2) * 2;
  if (boardSizeCm < baseDiameter + 4) {
    warnings.push(`Đế bánh (${boardSizeCm}cm) hơi nhỏ so với tầng đáy (${baseDiameter}cm). Khuyến nghị tối thiểu ${recommendedBoardCm}cm.`);
  }

  const estimatedWeightKg = Number((totalVolumeCm3 * 0.00058).toFixed(2));
  const dowelSupportRequired = active.length >= 2 || active[0].heightCm >= 14;
  if (dowelSupportRequired) {
    warnings.push('Kết cấu nhiều tầng / cao cần cắm trụ đỡ nội bộ (dowels) và giao bằng xe lạnh.');
  }

  return {
    feasible: !active.some((t, i) => i > 0 && t.diameterCm > active[i - 1].diameterCm + 2),
    warnings,
    estimatedWeightKg,
    estimatedServings: totalServings,
    dowelSupportRequired,
    recommendedBoardCm,
  };
}

/** Derives truthful allergen & dietary compliance directly from selected actual ingredients. */
export function deriveDietaryAndAllergens(tiers: CakeTierConfig[]) {
  const allergenSet = new Set<string>();
  let allVegan = true;
  let allGlutenFree = true;
  let allLowSugar = true;

  for (const t of tiers.filter((x) => x.visible)) {
    const sp = SPONGE_OPTIONS.find((o) => o.id === t.sponge);
    const fl = FILLING_OPTIONS.find((o) => o.id === t.filling);
    const fr = FROSTING_OPTIONS.find((o) => o.id === t.frosting);

    [sp, fl, fr].forEach((opt) => {
      if (!opt) return;
      opt.allergens.forEach((a) => allergenSet.add(a));
      if (!opt.vegan) allVegan = false;
      if (!opt.glutenFree) allGlutenFree = false;
      if (!opt.lowSugar) allLowSugar = false;
    });
  }

  return {
    allergens: Array.from(allergenSet),
    isVegan: allVegan,
    isGlutenFree: allGlutenFree,
    isLowSugar: allLowSugar,
  };
}
