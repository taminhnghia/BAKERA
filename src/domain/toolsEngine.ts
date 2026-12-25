export interface BakeryToolDefinition {
  id: string;
  number: number;
  slug: string;
  nameVi: string;
  nameEn: string;
  category: 'costing' | 'baking' | 'operations' | 'compliance' | 'planning';
  descriptionVi: string;
  descriptionEn: string;
  limitationNote: string;
}

export const TWENTY_BAKERY_TOOLS: BakeryToolDefinition[] = [
  { id: 'bakery-cost', number: 1, slug: 'bakery-cost-calculator', nameVi: 'Tính giá vốn bánh (COGS)', nameEn: 'Bakery Cost Calculator', category: 'costing', descriptionVi: 'Tính tổng chi phí nguyên liệu, nhân công, điện năng, bao bì và hao hụt.', descriptionEn: 'Calculate raw materials, direct labor, energy, packaging, and expected waste per unit.', limitationNote: 'Kết quả mang tính ước tính vận hành; chưa bao gồm khấu hao tài sản dài hạn.' },
  { id: 'selling-price', number: 2, slug: 'selling-price-calculator', nameVi: 'Tính giá bán & Biên lợi nhuận', nameEn: 'Selling Price Calculator', category: 'costing', descriptionVi: 'Phân biệt chính xác Markup (%) và Biên lợi nhuận gộp (Gross Margin %) kèm thuế VAT.', descriptionEn: 'Distinguishes Gross Margin from Markup with configurable VAT and transaction fee buffers.', limitationNote: 'Không thay thế tư vấn thuế hoặc chính sách giá theo từng kênh bán hàng.' },
  { id: 'unit-converter', number: 3, slug: 'ingredient-unit-converter', nameVi: 'Quy đổi đơn vị nguyên liệu', nameEn: 'Ingredient Unit Converter', category: 'baking', descriptionVi: 'Chuyển đổi gam, kg, ml, lít, cup, muỗng theo tỷ trọng riêng của bột, bơ, đường, sữa.', descriptionEn: 'Convert g, kg, ml, l, cups, and oz using ingredient-specific density factors.', limitationNote: 'Khối lượng theo cup phụ thuộc độ nén nguyên liệu; cân điện tử theo gam luôn chính xác nhất.' },
  { id: 'pan-converter', number: 4, slug: 'cake-pan-size-converter', nameVi: 'Quy đổi kích thước khuôn bánh', nameEn: 'Cake Pan Size Converter', category: 'baking', descriptionVi: 'Tính hệ số nhân công thức khi đổi giữa khuôn tròn, khuôn vuông và đường kính khác nhau.', descriptionEn: 'Compute batter scaling factor between round and square pans of any diameter or side length.', limitationNote: 'Thay đổi chiều cao khuôn có thể yêu cầu điều chỉnh thời gian và nhiệt độ nướng.' },
  { id: 'recipe-scaling', number: 5, slug: 'recipe-scaling-calculator', nameVi: 'Nhân chia công thức theo mẻ', nameEn: 'Recipe Scaling Calculator', category: 'baking', descriptionVi: 'Nhân hoặc chia định lượng mẻ bánh chuẩn xác đến 0.1g cho sản xuất hàng loạt.', descriptionEn: 'Scale batch yields accurately with automatic decimal precision.', limitationNote: 'Men nở và bột nở ở mẻ rất lớn (>10x) nên kiểm tra thử nghiệm trước khi sản xuất đại trà.' },
  { id: 'bakers-percentage', number: 6, slug: 'bakers-percentage-calculator', nameVi: 'Tính Baker’s Percentage', nameEn: 'Baker’s Percentage Calculator', category: 'baking', descriptionVi: 'Chuẩn hóa công thức bánh mì chuyên nghiệp với tổng khối lượng bột mì = 100%.', descriptionEn: 'Standardize artisan bread formulas relative to total flour weight (100%).', limitationNote: 'Áp dụng cho công thức có bột mì/ngũ cốc làm nền tảng.' },
  { id: 'dough-hydration', number: 7, slug: 'dough-hydration-calculator', nameVi: 'Tính độ ẩm bột (Hydration %)', nameEn: 'Dough Hydration Calculator', category: 'baking', descriptionVi: 'Tính chính xác tỷ lệ thủy hóa bao gồm cả men cái (Levain/Sourdough Starter).', descriptionEn: 'Compute true dough hydration including liquid contributed by levain or preferments.', limitationNote: 'Khả năng hút nước thực tế thay đổi theo hàm lượng protein của từng loại bột.' },
  { id: 'cake-serving', number: 8, slug: 'cake-serving-calculator', nameVi: 'Tính khẩu phần bánh kem', nameEn: 'Cake Serving Calculator', category: 'baking', descriptionVi: 'Ước tính số phần cắt tiệc cưới hoặc tiệc sinh nhật theo hình dáng và số tầng.', descriptionEn: 'Estimate party and wedding portions by shape, diameter, and tier count.', limitationNote: 'Khẩu phần tiêu chuẩn tiệc cưới (2.5x5cm) nhỏ hơn khẩu phần sinh nhật (4x5cm).' },
  { id: 'nutrition-estimator', number: 9, slug: 'nutrition-estimator', nameVi: 'Ước tính dinh dưỡng (Kcal)', nameEn: 'Nutrition Estimator', category: 'compliance', descriptionVi: 'Ước tính năng lượng, tinh bột, đạm, chất béo từ bảng thành phần cơ bản.', descriptionEn: 'Estimate calories, carbs, protein, and fat from standard bakery ingredients.', limitationNote: 'Ước tính tham khảo — KHÔNG thay thế phiếu kiểm nghiệm phòng thí nghiệm được chứng nhận.' },
  { id: 'oven-electricity', number: 10, slug: 'oven-electricity-cost', nameVi: 'Tính tiền điện lò nướng', nameEn: 'Oven Electricity Cost Calculator', category: 'costing', descriptionVi: 'Tính chi phí điện năng theo công suất (kW), thời gian làm nóng và nướng thực tế.', descriptionEn: 'Calculate oven electricity cost by kW rating, duty cycle, baking duration, and tariff.', limitationNote: 'Hệ số chu kỳ nhiệt (duty cycle) thực tế phụ thuộc độ cách nhiệt của từng dòng lò.' },
  { id: 'labor-cost', number: 11, slug: 'labor-cost-calculator', nameVi: 'Tính chi phí nhân công trực tiếp', nameEn: 'Labor Cost Calculator', category: 'costing', descriptionVi: 'Phân bổ chi phí giờ công thợ bánh và phụ bếp vào từng đơn vị thành phẩm.', descriptionEn: 'Allocate direct baker and decorator hours plus payroll overhead per batch.', limitationNote: 'Chưa bao gồm chi phí quản lý gián tiếp ngoài ca sản xuất.' },
  { id: 'break-even', number: 12, slug: 'break-even-calculator', nameVi: 'Tính điểm hòa vốn tiệm bánh', nameEn: 'Break-Even Calculator', category: 'planning', descriptionVi: 'Xác định số sản phẩm và doanh thu tối thiểu hàng tháng để hòa vốn.', descriptionEn: 'Determine monthly units and revenue required to cover fixed and variable costs.', limitationNote: 'Giả định cơ cấu sản phẩm và biên lợi nhuận gộp bình quân ổn định trong kỳ.' },
  { id: 'production-capacity', number: 13, slug: 'production-capacity-calculator', nameVi: 'Tính công suất lò & dây chuyền', nameEn: 'Production Capacity Calculator', category: 'operations', descriptionVi: 'Tính sản lượng tối đa theo số tầng lò, số khay, sản phẩm/khay và chu kỳ nướng.', descriptionEn: 'Calculate daily oven throughput based on decks, trays, batch time, and operating shifts.', limitationNote: 'Cần trừ thời gian vệ sinh, xoay khay và hồi nhiệt giữa các mẻ.' },
  { id: 'product-label', number: 14, slug: 'product-label-generator', nameVi: 'Tạo tem nhãn sản phẩm bánh', nameEn: 'Product Label Generator', category: 'compliance', descriptionVi: 'Tạo bố cục nhãn mác có thành phần, cảnh báo dị ứng, NSX, HSD và hướng dẫn bảo quản.', descriptionEn: 'Generate structured bakery product labels with allergens, batch code, and shelf life.', limitationNote: 'Doanh nghiệp cần rà soát quy định ghi nhãn thực phẩm hiện hành tại địa phương trước khi in.' },
  { id: 'traceability-qr', number: 15, slug: 'traceability-qr-generator', nameVi: 'Tạo mã QR Food Passport', nameEn: 'Traceability QR Generator', category: 'compliance', descriptionVi: 'Tạo mã truy xuất nguồn gốc lô bánh liên kết trang Food Passport công khai.', descriptionEn: 'Generate verifiable batch traceability codes linking to public BAKERA Food Passports.', limitationNote: 'Chỉ hiển thị thông tin an toàn thực phẩm công khai đã được QC phê duyệt.' },
  { id: 'ingredient-planner', number: 16, slug: 'ingredient-requirement-planner', nameVi: 'Hoạch định nhu cầu nguyên liệu (MRP)', nameEn: 'Ingredient Requirement Planner', category: 'operations', descriptionVi: 'Tính tổng lượng nguyên liệu cần đặt mua cho nhiều mẻ sản xuất trừ tồn kho khả dụng.', descriptionEn: 'Calculate net ingredient purchase requirements across production batches minus available stock.', limitationNote: 'Luôn kiểm tra MOQ và thời gian giao hàng của nhà cung cấp trước khi phát hành PO.' },
  { id: 'delivery-fee', number: 17, slug: 'delivery-fee-estimator', nameVi: 'Ước tính phí giao bánh chuyên dụng', nameEn: 'Delivery Fee Estimator', category: 'operations', descriptionVi: 'Tính phí giao hàng theo khoảng cách km, phụ phí bánh dễ vỡ và bảo quản lạnh.', descriptionEn: 'Estimate delivery charges by distance, fragile multi-tier handling, and cold-chain needs.', limitationNote: 'Phí thực tế có thể thay đổi theo giờ cao điểm hoặc điều kiện thời tiết.' },
  { id: 'production-schedule', number: 18, slug: 'production-scheduling-tool', nameVi: 'Lập lịch trình nướng & ủ bột', nameEn: 'Production Scheduling Tool', category: 'operations', descriptionVi: 'Tính ngược thời điểm bắt đầu nhào bột, ủ lạnh, nướng và trang trí theo giờ giao hàng.', descriptionEn: 'Back-schedule mixing, proofing, baking, cooling, and decorating from target dispatch time.', limitationNote: 'Nên dự phòng tối thiểu 30 phút cho khâu kiểm tra chất lượng và đóng gói.' },
  { id: 'startup-cost', number: 19, slug: 'bakery-startup-cost-calculator', nameVi: 'Dự toán vốn mở tiệm bánh', nameEn: 'Bakery Startup Cost Calculator', category: 'planning', descriptionVi: 'Tổng hợp chi phí mặt bằng, thiết bị lò/máy trộn, nguyên liệu đầu kỳ và vốn lưu động.', descriptionEn: 'Estimate initial capital for lease deposit, ovens, mixers, fit-out, and working capital.', limitationNote: 'Nên dự phòng tối thiểu 3-6 tháng chi phí vận hành cố định.' },
  { id: 'business-plan', number: 20, slug: 'bakery-business-planning-tool', nameVi: 'Lập kế hoạch kinh doanh tiệm bánh', nameEn: 'Bakery Business Planning Tool', category: 'planning', descriptionVi: 'Dự phóng doanh thu, chi phí, lợi nhuận hoạt động và thời gian hoàn vốn (Payback).', descriptionEn: 'Project monthly P&L, operating margin, and capital payback period for a bakery.', limitationNote: 'Mô hình tài chính tham khảo; kết quả thực tế phụ thuộc lưu lượng khách và kiểm soát hao hụt.' },
];

export const INGREDIENT_DENSITIES_G_PER_CUP: Record<string, number> = {
  bread_flour: 128,
  cake_flour: 114,
  granulated_sugar: 200,
  brown_sugar: 215,
  unsalted_butter: 227,
  whole_milk: 244,
  heavy_cream: 238,
  cocoa_powder: 85,
  honey: 340,
};

export function convertIngredientUnit(
  amount: number,
  fromUnit: 'g' | 'kg' | 'ml' | 'l' | 'cup' | 'tbsp' | 'oz',
  toUnit: 'g' | 'kg' | 'ml' | 'l' | 'cup' | 'tbsp' | 'oz',
  ingredientKey: keyof typeof INGREDIENT_DENSITIES_G_PER_CUP,
): number {
  const gPerCup = INGREDIENT_DENSITIES_G_PER_CUP[ingredientKey] ?? 128;
  const gPerMl = gPerCup / 236.588;

  // Convert input to grams
  let grams = 0;
  switch (fromUnit) {
    case 'g': grams = amount; break;
    case 'kg': grams = amount * 1000; break;
    case 'oz': grams = amount * 28.3495; break;
    case 'cup': grams = amount * gPerCup; break;
    case 'tbsp': grams = (amount / 16) * gPerCup; break;
    case 'ml': grams = amount * gPerMl; break;
    case 'l': grams = amount * 1000 * gPerMl; break;
  }

  // Convert grams to target
  let out = 0;
  switch (toUnit) {
    case 'g': out = grams; break;
    case 'kg': out = grams / 1000; break;
    case 'oz': out = grams / 28.3495; break;
    case 'cup': out = grams / gPerCup; break;
    case 'tbsp': out = (grams / gPerCup) * 16; break;
    case 'ml': out = grams / gPerMl; break;
    case 'l': out = grams / (1000 * gPerMl); break;
  }
  return Number(out.toFixed(2));
}

export function calculatePanAreaFactor(
  fromShape: 'round' | 'square',
  fromSizeCm: number,
  toShape: 'round' | 'square',
  toSizeCm: number,
): number {
  const area = (s: 'round' | 'square', d: number) =>
    s === 'round' ? Math.PI * Math.pow(d / 2, 2) : d * d;
  const a1 = Math.max(1, area(fromShape, fromSizeCm));
  const a2 = Math.max(1, area(toShape, toSizeCm));
  return Number((a2 / a1).toFixed(2));
}

export function calculateDoughHydration(params: {
  flourG: number;
  waterG: number;
  starterG: number;
  starterHydrationPct: number;
}): { totalFlourG: number; totalWaterG: number; hydrationPct: number } {
  const ratio = Math.max(0, params.starterHydrationPct) / 100;
  const starterFlour = params.starterG / (1 + ratio);
  const starterWater = params.starterG - starterFlour;
  const totalFlourG = Math.max(1, params.flourG + starterFlour);
  const totalWaterG = Math.max(0, params.waterG + starterWater);
  return {
    totalFlourG: Number(totalFlourG.toFixed(1)),
    totalWaterG: Number(totalWaterG.toFixed(1)),
    hydrationPct: Number(((totalWaterG / totalFlourG) * 100).toFixed(1)),
  };
}
