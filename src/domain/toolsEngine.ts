export interface BakeryToolDefinition {
  id: string;
  number: number;
  slug: string;
  nameVi: string;
  nameEn: string;
  nameEs: string;
  category: 'costing' | 'baking' | 'operations' | 'compliance' | 'planning';
  descriptionVi: string;
  descriptionEn: string;
  descriptionEs: string;
  limitationNote: string;
}

export const FORTY_BAKERY_TOOLS: BakeryToolDefinition[] = [
  { id: 'bakery-cost', number: 1, slug: 'bakery-cost-calculator', nameVi: 'Tính giá vốn bánh (COGS)', nameEn: 'Bakery Cost Calculator', nameEs: 'Calculadora de costo de panadería', category: 'costing', descriptionVi: 'Tính tổng chi phí nguyên liệu, nhân công, điện năng, bao bì và hao hụt.', descriptionEn: 'Calculate raw materials, direct labor, energy, packaging, and expected waste per unit.', descriptionEs: 'Calcula materias primas, mano de obra directa, energía, empaque y merma por unidad.', limitationNote: 'Kết quả mang tính ước tính vận hành; chưa bao gồm khấu hao tài sản dài hạn.' },
  { id: 'selling-price', number: 2, slug: 'selling-price-calculator', nameVi: 'Tính giá bán & Biên lợi nhuận', nameEn: 'Selling Price Calculator', nameEs: 'Calculadora de precio de venta', category: 'costing', descriptionVi: 'Phân biệt chính xác Markup (%) và Biên lợi nhuận gộp (Gross Margin %) kèm thuế VAT.', descriptionEn: 'Distinguishes Gross Margin from Markup with configurable VAT and transaction fee buffers.', descriptionEs: 'Distingue margen bruto y recargo con IVA y comisiones configurables.', limitationNote: 'Không thay thế tư vấn thuế hoặc chính sách giá theo từng kênh bán hàng.' },
  { id: 'unit-converter', number: 3, slug: 'ingredient-unit-converter', nameVi: 'Quy đổi đơn vị nguyên liệu', nameEn: 'Ingredient Unit Converter', nameEs: 'Conversor de unidades de ingredientes', category: 'baking', descriptionVi: 'Chuyển đổi gam, kg, ml, lít, cup, muỗng theo tỷ trọng riêng của bột, bơ, đường, sữa.', descriptionEn: 'Convert g, kg, ml, l, cups, and oz using ingredient-specific density factors.', descriptionEs: 'Convierte g, kg, ml, l, tazas y onzas usando densidades específicas.', limitationNote: 'Khối lượng theo cup phụ thuộc độ nén nguyên liệu; cân điện tử theo gam luôn chính xác nhất.' },
  { id: 'pan-converter', number: 4, slug: 'cake-pan-size-converter', nameVi: 'Quy đổi kích thước khuôn bánh', nameEn: 'Cake Pan Size Converter', nameEs: 'Conversor de moldes de pastel', category: 'baking', descriptionVi: 'Tính hệ số nhân công thức khi đổi giữa khuôn tròn, khuôn vuông và đường kính khác nhau.', descriptionEn: 'Compute batter scaling factor between round and square pans of any diameter or side length.', descriptionEs: 'Calcula el factor de escala entre moldes redondos y cuadrados.', limitationNote: 'Thay đổi chiều cao khuôn có thể yêu cầu điều chỉnh thời gian và nhiệt độ nướng.' },
  { id: 'recipe-scaling', number: 5, slug: 'recipe-scaling-calculator', nameVi: 'Nhân chia công thức theo mẻ', nameEn: 'Recipe Scaling Calculator', nameEs: 'Escalador de recetas por lote', category: 'baking', descriptionVi: 'Nhân hoặc chia định lượng mẻ bánh chuẩn xác đến 0.1g cho sản xuất hàng loạt.', descriptionEn: 'Scale batch yields accurately with automatic decimal precision.', descriptionEs: 'Escala rendimientos de lote con precisión decimal automática.', limitationNote: 'Men nở và bột nở ở mẻ rất lớn (>10x) nên kiểm tra thử nghiệm trước khi sản xuất đại trà.' },
  { id: 'bakers-percentage', number: 6, slug: 'bakers-percentage-calculator', nameVi: 'Tính Baker’s Percentage', nameEn: 'Baker’s Percentage Calculator', nameEs: 'Calculadora de porcentaje panadero', category: 'baking', descriptionVi: 'Chuẩn hóa công thức bánh mì chuyên nghiệp với tổng khối lượng bột mì = 100%.', descriptionEn: 'Standardize artisan bread formulas relative to total flour weight (100%).', descriptionEs: 'Estandariza fórmulas de pan artesanal respecto al peso total de harina (100%).', limitationNote: 'Áp dụng cho công thức có bột mì/ngũ cốc làm nền tảng.' },
  { id: 'dough-hydration', number: 7, slug: 'dough-hydration-calculator', nameVi: 'Tính độ ẩm bột (Hydration %)', nameEn: 'Dough Hydration Calculator', nameEs: 'Calculadora de hidratación de masa', category: 'baking', descriptionVi: 'Tính chính xác tỷ lệ thủy hóa bao gồm cả men cái (Levain/Sourdough Starter).', descriptionEn: 'Compute true dough hydration including liquid contributed by levain or preferments.', descriptionEs: 'Calcula la hidratación real incluyendo el líquido de la masa madre.', limitationNote: 'Khả năng hút nước thực tế thay đổi theo hàm lượng protein của từng loại bột.' },
  { id: 'cake-serving', number: 8, slug: 'cake-serving-calculator', nameVi: 'Tính khẩu phần bánh kem', nameEn: 'Cake Serving Calculator', nameEs: 'Calculadora de porciones de pastel', category: 'baking', descriptionVi: 'Ước tính số phần cắt tiệc cưới hoặc tiệc sinh nhật theo hình dáng và số tầng.', descriptionEn: 'Estimate party and wedding portions by shape, diameter, and tier count.', descriptionEs: 'Estima porciones para bodas o fiestas según forma, diámetro y pisos.', limitationNote: 'Khẩu phần tiêu chuẩn tiệc cưới (2.5x5cm) nhỏ hơn khẩu phần sinh nhật (4x5cm).' },
  { id: 'nutrition-estimator', number: 9, slug: 'nutrition-estimator', nameVi: 'Ước tính dinh dưỡng (Kcal)', nameEn: 'Nutrition Estimator', nameEs: 'Estimador nutricional (Kcal)', category: 'compliance', descriptionVi: 'Ước tính năng lượng, tinh bột, đạm, chất béo từ bảng thành phần cơ bản.', descriptionEn: 'Estimate calories, carbs, protein, and fat from standard bakery ingredients.', descriptionEs: 'Estima calorías, carbohidratos, proteínas y grasas de ingredientes estándar.', limitationNote: 'Ước tính tham khảo — KHÔNG thay thế phiếu kiểm nghiệm phòng thí nghiệm được chứng nhận.' },
  { id: 'oven-electricity', number: 10, slug: 'oven-electricity-cost', nameVi: 'Tính tiền điện lò nướng', nameEn: 'Oven Electricity Cost Calculator', nameEs: 'Calculadora de electricidad del horno', category: 'costing', descriptionVi: 'Tính chi phí điện năng theo công suất (kW), thời gian làm nóng và nướng thực tế.', descriptionEn: 'Calculate oven electricity cost by kW rating, duty cycle, baking duration, and tariff.', descriptionEs: 'Calcula el gasto eléctrico según potencia en kW, ciclo útil y tarifa.', limitationNote: 'Hệ số chu kỳ nhiệt (duty cycle) thực tế phụ thuộc độ cách nhiệt của từng dòng lò.' },
  { id: 'labor-cost', number: 11, slug: 'labor-cost-calculator', nameVi: 'Tính chi phí nhân công trực tiếp', nameEn: 'Labor Cost Calculator', nameEs: 'Calculadora de mano de obra directa', category: 'costing', descriptionVi: 'Phân bổ chi phí giờ công thợ bánh và phụ bếp vào từng đơn vị thành phẩm.', descriptionEn: 'Allocate direct baker and decorator hours plus payroll overhead per batch.', descriptionEs: 'Asigna horas de panaderos y cargas sociales por lote producido.', limitationNote: 'Chưa bao gồm chi phí quản lý gián tiếp ngoài ca sản xuất.' },
  { id: 'break-even', number: 12, slug: 'break-even-calculator', nameVi: 'Tính điểm hòa vốn tiệm bánh', nameEn: 'Break-Even Calculator', nameEs: 'Calculadora de punto de equilibrio', category: 'planning', descriptionVi: 'Xác định số sản phẩm và doanh thu tối thiểu hàng tháng để hòa vốn.', descriptionEn: 'Determine monthly units and revenue required to cover fixed and variable costs.', descriptionEs: 'Determina unidades e ingresos mensuales mínimos para cubrir costos.', limitationNote: 'Giả định cơ cấu sản phẩm và biên lợi nhuận gộp bình quân ổn định trong kỳ.' },
  { id: 'production-capacity', number: 13, slug: 'production-capacity-calculator', nameVi: 'Tính công suất lò & dây chuyền', nameEn: 'Production Capacity Calculator', nameEs: 'Calculadora de capacidad de producción', category: 'operations', descriptionVi: 'Tính sản lượng tối đa theo số tầng lò, số khay, sản phẩm/khay và chu kỳ nướng.', descriptionEn: 'Calculate daily oven throughput based on decks, trays, batch time, and operating shifts.', descriptionEs: 'Calcula la producción diaria según pisos de horno, bandejas y turnos.', limitationNote: 'Cần trừ thời gian vệ sinh, xoay khay và hồi nhiệt giữa các mẻ.' },
  { id: 'product-label', number: 14, slug: 'product-label-generator', nameVi: 'Tạo tem nhãn sản phẩm bánh', nameEn: 'Product Label Generator', nameEs: 'Generador de etiquetas de producto', category: 'compliance', descriptionVi: 'Tạo bố cục nhãn mác có thành phần, cảnh báo dị ứng, NSX, HSD và hướng dẫn bảo quản.', descriptionEn: 'Generate structured bakery product labels with allergens, batch code, and shelf life.', descriptionEs: 'Genera etiquetas con ingredientes, alérgenos, lote y fecha de caducidad.', limitationNote: 'Doanh nghiệp cần rà soát quy định ghi nhãn thực phẩm hiện hành tại địa phương trước khi in.' },
  { id: 'traceability-qr', number: 15, slug: 'traceability-qr-generator', nameVi: 'Tạo mã QR Food Passport', nameEn: 'Traceability QR Generator', nameEs: 'Generador QR de Food Passport', category: 'compliance', descriptionVi: 'Tạo mã truy xuất nguồn gốc lô bánh liên kết trang Food Passport công khai.', descriptionEn: 'Generate verifiable batch traceability codes linking to public BAKERA Food Passports.', descriptionEs: 'Crea códigos QR verificables conectados al Food Passport público.', limitationNote: 'Chỉ hiển thị thông tin an toàn thực phẩm công khai đã được QC phê duyệt.' },
  { id: 'ingredient-planner', number: 16, slug: 'ingredient-requirement-planner', nameVi: 'Hoạch định nhu cầu nguyên liệu (MRP)', nameEn: 'Ingredient Requirement Planner', nameEs: 'Planificador de requisitos de ingredientes', category: 'operations', descriptionVi: 'Tính tổng lượng nguyên liệu cần đặt mua cho nhiều mẻ sản xuất trừ tồn kho khả dụng.', descriptionEn: 'Calculate net ingredient purchase requirements across production batches minus available stock.', descriptionEs: 'Calcula las compras netas de ingredientes descontando el inventario disponible.', limitationNote: 'Luôn kiểm tra MOQ và thời gian giao hàng của nhà cung cấp trước khi phát hành PO.' },
  { id: 'delivery-fee', number: 17, slug: 'delivery-fee-estimator', nameVi: 'Ước tính phí giao bánh chuyên dụng', nameEn: 'Delivery Fee Estimator', nameEs: 'Estimador de tarifa de entrega', category: 'operations', descriptionVi: 'Tính phí giao hàng theo khoảng cách km, phụ phí bánh dễ vỡ và bảo quản lạnh.', descriptionEn: 'Estimate delivery charges by distance, fragile multi-tier handling, and cold-chain needs.', descriptionEs: 'Estima costos de envío por distancia, manejo frágil y cadena de frío.', limitationNote: 'Phí thực tế có thể thay đổi theo giờ cao điểm hoặc điều kiện thời tiết.' },
  { id: 'production-schedule', number: 18, slug: 'production-scheduling-tool', nameVi: 'Lập lịch trình nướng & ủ bột', nameEn: 'Production Scheduling Tool', nameEs: 'Programador de horneado y fermentación', category: 'operations', descriptionVi: 'Tính ngược thời điểm bắt đầu nhào bột, ủ lạnh, nướng và trang trí theo giờ giao hàng.', descriptionEn: 'Back-schedule mixing, proofing, baking, cooling, and decorating from target dispatch time.', descriptionEs: 'Programa hacia atrás amasado, fermentación, horneado y decoración.', limitationNote: 'Nên dự phòng tối thiểu 30 phút cho khâu kiểm tra chất lượng và đóng gói.' },
  { id: 'startup-cost', number: 19, slug: 'bakery-startup-cost-calculator', nameVi: 'Dự toán vốn mở tiệm bánh', nameEn: 'Bakery Startup Cost Calculator', nameEs: 'Calculadora de capital inicial', category: 'planning', descriptionVi: 'Tổng hợp chi phí mặt bằng, thiết bị lò/máy trộn, nguyên liệu đầu kỳ và vốn lưu động.', descriptionEn: 'Estimate initial capital for lease deposit, ovens, mixers, fit-out, and working capital.', descriptionEs: 'Estima la inversión inicial en alquiler, hornos, obra y capital de trabajo.', limitationNote: 'Nên dự phòng tối thiểu 3-6 tháng chi phí vận hành cố định.' },
  { id: 'business-plan', number: 20, slug: 'bakery-business-planning-tool', nameVi: 'Lập kế hoạch kinh doanh tiệm bánh', nameEn: 'Bakery Business Planning Tool', nameEs: 'Planificador financiero de panadería', category: 'planning', descriptionVi: 'Dự phóng doanh thu, chi phí, lợi nhuận hoạt động và thời gian hoàn vốn (Payback).', descriptionEn: 'Project monthly P&L, operating margin, and capital payback period for a bakery.', descriptionEs: 'Proyecta estado de resultados mensual, margen operativo y retorno.', limitationNote: 'Mô hình tài chính tham khảo; kết quả thực tế phụ thuộc lưu lượng khách và kiểm soát hao hụt.' },

  // Tools 21 - 40 (SMP03 Expansion)
  { id: 'recipe-yield', number: 21, slug: 'recipe-yield-calculator', nameVi: 'Tính tỷ lệ thu hồi thành phẩm (Yield %)', nameEn: 'Recipe Yield Calculator', nameEs: 'Calculadora de rendimiento de receta', category: 'baking', descriptionVi: 'Tính hiệu suất thu hồi khối lượng sau nướng và cắt gọt (Baking Loss & Trim Loss).', descriptionEn: 'Calculate net finished weight yield percentage after baking evaporation and trimming.', descriptionEs: 'Calcula el rendimiento neto tras pérdida por horneado y recorte.', limitationNote: 'Tỷ lệ mất nước khi nướng bánh mì thường dao động 12% - 18%.' },
  { id: 'ingredient-waste', number: 22, slug: 'ingredient-waste-calculator', nameVi: 'Tính chi phí hao hụt nguyên liệu', nameEn: 'Ingredient Waste Calculator', nameEs: 'Calculadora de merma de ingredientes', category: 'costing', descriptionVi: 'Tính giá trị thiệt hại hao hụt mỗi tháng và chi phí thực sau khi điều chỉnh tỷ lệ sử dụng.', descriptionEn: 'Quantify monthly waste cost and true usable ingredient unit cost after trim/spoilage.', descriptionEs: 'Cuantifica el costo mensual de merma y el costo real aprovechable.', limitationNote: 'Theo dõi thực tế theo từng lô FEFO giúp giảm mạnh tỷ lệ hủy hàng.' },
  { id: 'gross-margin', number: 23, slug: 'gross-margin-calculator', nameVi: 'Tính Biên lợi nhuận gộp (Gross Margin)', nameEn: 'Gross Margin Calculator', nameEs: 'Calculadora de margen bruto', category: 'costing', descriptionVi: 'Tính lợi nhuận gộp và tỷ suất biên gộp chính xác từ giá bán ròng và giá vốn COGS.', descriptionEn: 'Compute gross profit and gross margin percentage from net selling price and unit COGS.', descriptionEs: 'Calcula utilidad bruta y porcentaje de margen bruto desde precio y costo.', limitationNote: 'Gross Margin luôn nhỏ hơn 100% và khác hoàn toàn với Markup.' },
  { id: 'contribution-margin', number: 24, slug: 'contribution-margin-calculator', nameVi: 'Tính Số dư đảm phí (Contribution Margin)', nameEn: 'Contribution Margin Calculator', nameEs: 'Calculadora de margen de contribución', category: 'costing', descriptionVi: 'Xác định phần đóng góp của mỗi sản phẩm vào định phí sau khi trừ toàn bộ biến phí.', descriptionEn: 'Determine unit contribution margin and ratio after deducting variable production and channel costs.', descriptionEs: 'Determina el margen de contribución unitario tras deducir costos variables.', limitationNote: 'Sản phẩm có số dư đảm phí cao nên được ưu tiên đẩy bán tại quầy.' },
  { id: 'markup-calculator', number: 25, slug: 'markup-calculator', nameVi: 'Tính Hệ số nhân giá (Markup %)', nameEn: 'Markup Calculator', nameEs: 'Calculadora de recargo (Markup)', category: 'costing', descriptionVi: 'Tính giá bán theo hệ số cộng thêm trên giá vốn và quy đổi sang Gross Margin tương ứng.', descriptionEn: 'Calculate selling price from cost markup percentage and view equivalent gross margin.', descriptionEs: 'Calcula el precio de venta por recargo sobre costo y su margen equivalente.', limitationNote: 'Markup 150% tương đương biên lợi nhuận gộp 60%.' },
  { id: 'discount-impact', number: 26, slug: 'discount-impact-calculator', nameVi: 'Đánh giá tác động khuyến mãi', nameEn: 'Discount Impact Calculator', nameEs: 'Calculadora de impacto de descuentos', category: 'planning', descriptionVi: 'Tính lượng đơn cần tăng thêm để giữ nguyên lợi nhuận khi giảm giá khuyến mãi.', descriptionEn: 'Calculate additional volume required to maintain profit when offering a promotional discount.', descriptionEs: 'Calcula el volumen extra necesario para sostener la utilidad con descuentos.', limitationNote: 'Giảm giá sâu trên sản phẩm biên mỏng dễ gây lỗ dù doanh số tăng.' },
  { id: 'wholesale-pricing', number: 27, slug: 'wholesale-pricing-calculator', nameVi: 'Tính giá bán sỉ B2B theo MOQ', nameEn: 'Wholesale Pricing Calculator', nameEs: 'Calculadora de precios mayoristas B2B', category: 'costing', descriptionVi: 'Xây dựng khung giá sỉ cho quán cà phê, nhà hàng, khách sạn và đối tác phân phối.', descriptionEn: 'Structure B2B wholesale pricing tiers for cafes, hotels, and distributors while protecting margin.', descriptionEs: 'Estructura tarifas mayoristas B2B protegiendo tu margen objetivo.', limitationNote: 'Cần tính thêm chi phí vận chuyển lạnh và điều khoản công nợ B2B.' },
  { id: 'marketplace-commission', number: 28, slug: 'marketplace-commission-calculator', nameVi: 'Tính thực nhận sau phí sàn & thanh toán', nameEn: 'Marketplace Commission Calculator', nameEs: 'Calculadora de comisión de plataformas', category: 'costing', descriptionVi: 'Tính tiền thực nhận và giá niêm yết bù phí khi bán qua sàn giao đồ ăn hoặc ví điện tử.', descriptionEn: 'Compute net payout after marketplace commission and payment gateway fees, plus break-even menu price.', descriptionEs: 'Calcula el ingreso neto tras comisiones de plataformas y pasarelas de pago.', limitationNote: 'Kiểm tra biểu phí chiến dịch và thuế nhà thầu cập nhật từ từng nền tảng.' },
  { id: 'cash-flow-planner', number: 29, slug: 'cash-flow-planner', nameVi: 'Hoạch định dòng tiền tiệm bánh', nameEn: 'Cash Flow Planner', nameEs: 'Planificador de flujo de caja', category: 'planning', descriptionVi: 'Tính dòng tiền ròng cuối kỳ và số tháng dự trữ tiền mặt (Runway) của tiệm bánh.', descriptionEn: 'Project monthly net cash flow, ending cash balance, and operating runway.', descriptionEs: 'Proyecta el flujo de caja neto mensual, saldo final y meses de liquidez.', limitationNote: 'Chưa bao gồm biến động chu kỳ mùa lễ Tết hoặc trả nợ gốc vay.' },
  { id: 'monthly-sales-target', number: 30, slug: 'monthly-sales-target-calculator', nameVi: 'Tính mục tiêu doanh số tháng & ngày', nameEn: 'Monthly Sales Target Calculator', nameEs: 'Calculadora de meta mensual de ventas', category: 'planning', descriptionVi: 'Quy đổi mục tiêu lợi nhuận ròng hàng tháng thành số đơn và doanh thu cần đạt mỗi ngày.', descriptionEn: 'Convert desired monthly net profit into required daily orders and revenue targets.', descriptionEs: 'Convierte tu meta de utilidad mensual en pedidos diarios requeridos.', limitationNote: 'Nên phân bổ mục tiêu cao hơn cho các ngày cuối tuần (T6–CN).' },
  { id: 'oven-batch-planning', number: 31, slug: 'oven-batch-planning-calculator', nameVi: 'Lập kế hoạch số mẻ nướng lò', nameEn: 'Oven Batch Planning Calculator', nameEs: 'Planificador de tandas de horno', category: 'operations', descriptionVi: 'Tính số mẻ nướng, tổng thời gian chiếm lò và khay cần dùng cho đơn hàng lớn.', descriptionEn: 'Calculate required oven batches, trays, and total bake hours for a target order quantity.', descriptionEs: 'Calcula tandas de horno, bandejas y horas requeridas para una orden.', limitationNote: 'Cần dự phòng 10 phút giữa các mẻ để lò phục hồi nhiệt độ ổn định.' },
  { id: 'equipment-utilization', number: 32, slug: 'equipment-utilization-calculator', nameVi: 'Đo hiệu suất khai thác thiết bị', nameEn: 'Equipment Utilization Calculator', nameEs: 'Calculadora de utilización de equipos', category: 'operations', descriptionVi: 'Tính tỷ lệ sử dụng lò nướng/máy trộn thực tế so với công suất thiết kế để tránh quá tải.', descriptionEn: 'Measure actual oven or mixer utilization rate against scheduled available capacity.', descriptionEs: 'Mide el porcentaje de utilización real de hornos y amasadoras.', limitationNote: 'Ngưỡng khai thác bền vững nên giữ dưới 85% để có thời gian bảo trì.' },
  { id: 'inventory-reorder', number: 33, slug: 'inventory-reorder-calculator', nameVi: 'Tính điểm đặt hàng lại (Reorder Point)', nameEn: 'Inventory Reorder Calculator', nameEs: 'Calculadora de punto de reposición', category: 'operations', descriptionVi: 'Xác định mức tồn kho kích hoạt mua hàng và tồn kho an toàn theo thời gian giao của NCC.', descriptionEn: 'Calculate reorder point (ROP) and safety stock from daily usage and supplier lead time.', descriptionEs: 'Calcula el punto de pedido y stock de seguridad según consumo diario.', limitationNote: 'Với nguyên liệu lạnh hạn ngắn (kem tươi, bơ), tránh đặt vượt sức tiêu thụ FEFO.' },
  { id: 'ingredient-purchase-planner', number: 34, slug: 'ingredient-purchase-planner', nameVi: 'Lập đơn đặt mua nguyên liệu theo quy cách', nameEn: 'Ingredient Purchase Planner', nameEs: 'Planificador de compra por empaque', category: 'operations', descriptionVi: 'Quy đổi nhu cầu gam/kg sang số bao/thùng nguyên kiện và dự toán ngân sách mua hàng.', descriptionEn: 'Convert net kg requirements into full supplier packs/bags and estimate PO subtotal.', descriptionEs: 'Convierte kilos requeridos en sacos o cajas completas de proveedor.', limitationNote: 'Làm tròn lên theo đơn vị đóng gói tối thiểu của nhà cung cấp.' },
  { id: 'packaging-cost', number: 35, slug: 'packaging-cost-calculator', nameVi: 'Tính chi phí bao bì & phụ kiện bánh', nameEn: 'Packaging Cost Calculator', nameEs: 'Calculadora de costo de empaque', category: 'costing', descriptionVi: 'Tổng hợp chi phí hộp bánh, đế bánh, ruy băng, dao nĩa, nến, túi giữ nhiệt và tem dán.', descriptionEn: 'Itemize cake box, board, ribbon, cutlery, thermal bag, and sticker cost per order.', descriptionEs: 'Detalla el costo de caja, base, cinta, cubiertos y bolsa térmica por pedido.', limitationNote: 'Bao bì bánh kem thường chiếm 6% - 12% giá bán sản phẩm.' },
  { id: 'cake-deposit', number: 36, slug: 'cake-deposit-calculator', nameVi: 'Tính tiền đặt cọc & số dư bánh đặt', nameEn: 'Cake Deposit Calculator', nameEs: 'Calculadora de anticipo de pasteles', category: 'planning', descriptionVi: 'Tính nhanh mức cọc 30%–50%, phí giao lạnh và khoản thanh toán còn lại khi nhận bánh.', descriptionEn: 'Compute deposit amount, cold-chain delivery fee, and remaining balance due on pickup/delivery.', descriptionEs: 'Calcula anticipo, envío refrigerado y saldo pendiente contra entrega.', limitationNote: 'Khuyến nghị thu cọc tối thiểu 40% với bánh nhiều tầng hoặc bánh tạo hình riêng.' },
  { id: 'event-cake-qty', number: 37, slug: 'event-cake-quantity-planner', nameVi: 'Hoạch định bánh tiệc & Tea-break sự kiện', nameEn: 'Event Cake Quantity Planner', nameEs: 'Planificador de pastelería para eventos', category: 'planning', descriptionVi: 'Tính tổng số bánh ngọt, bánh mặn, bánh trung tâm và ngân sách cho tiệc doanh nghiệp/cưới.', descriptionEn: 'Estimate pastry pieces, centerpiece cake servings, and total catering budget by guest count.', descriptionEs: 'Estima piezas de pastelería y presupuesto según número de invitados.', limitationNote: 'Nên dự phòng 10% sản lượng cho khách phát sinh tại sự kiện.' },
  { id: 'bakery-staffing', number: 38, slug: 'bakery-staffing-planner', nameVi: 'Hoạch định nhân sự ca sản xuất & bán hàng', nameEn: 'Bakery Staffing Planner', nameEs: 'Planificador de personal de panadería', category: 'operations', descriptionVi: 'Ước tính số thợ bánh, nhân viên quầy và tỷ lệ quỹ lương trên doanh thu mục tiêu.', descriptionEn: 'Estimate bakers, counter staff headcount, and labor-to-revenue ratio by daily order volume.', descriptionEs: 'Estima dotación de panaderos, caja y proporción de nómina sobre ventas.', limitationNote: 'Tỷ lệ quỹ lương lành mạnh ngành bánh thường ở mức 18% - 26% doanh thu.' },
  { id: 'product-profitability', number: 39, slug: 'product-profitability-analyzer', nameVi: 'Phân tích hiệu quả lợi nhuận danh mục (Menu Matrix)', nameEn: 'Product Profitability Analyzer', nameEs: 'Analizador de rentabilidad de producto', category: 'planning', descriptionVi: 'Đánh giá lợi nhuận ròng hàng tháng theo sản lượng bán để phân loại sản phẩm chủ lực (Star).', descriptionEn: 'Evaluate monthly profit contribution per SKU to classify Star, Cash Cow, or Review items.', descriptionEs: 'Evalúa la utilidad mensual por SKU para clasificar productos estrella.', limitationNote: 'Nên kết hợp phân tích tỷ lệ hủy cuối ngày trước khi điều chỉnh thực đơn.' },
  { id: 'investment-payback', number: 40, slug: 'investment-payback-calculator', nameVi: 'Tính thời gian hoàn vốn thiết bị / chi nhánh (ROI)', nameEn: 'Investment Payback Calculator', nameEs: 'Calculadora de retorno de inversión (ROI)', category: 'planning', descriptionVi: 'Tính số tháng hoàn vốn và ROI hàng năm khi đầu tư lò mới hoặc mở thêm chi nhánh.', descriptionEn: 'Compute payback months and annualized ROI for a new oven line or branch expansion.', descriptionEs: 'Calcula meses de recuperación y ROI anualizado para equipos o sucursales.', limitationNote: 'Không tính chiết khấu dòng tiền (NPV/IRR); mang tính thẩm định nhanh.' },
];

export const TWENTY_BAKERY_TOOLS = FORTY_BAKERY_TOOLS;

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

// Pure validated calculators for Tools 21 - 40
export function calculateRecipeYield(rawWeightG: number, bakedWeightG: number) {
  const raw = Math.max(1, rawWeightG);
  const baked = Math.max(0, bakedWeightG);
  const yieldPct = Number(((baked / raw) * 100).toFixed(1));
  const lossPct = Number((100 - yieldPct).toFixed(1));
  return { yieldPct, lossPct, lossGrams: Math.max(0, Number((raw - baked).toFixed(1))) };
}

export function calculateIngredientWaste(monthlySpendVnd: number, wastePct: number) {
  const clamped = Math.min(90, Math.max(0, wastePct));
  const monthlyLossVnd = Math.round(monthlySpendVnd * (clamped / 100));
  const effectiveMultiplier = Number((1 / (1 - clamped / 100)).toFixed(3));
  return { monthlyLossVnd, annualLossVnd: monthlyLossVnd * 12, effectiveMultiplier };
}

export function calculateGrossMargin(sellingPriceVnd: number, cogsVnd: number) {
  const price = Math.max(1, sellingPriceVnd);
  const grossProfitVnd = price - cogsVnd;
  const grossMarginPct = Number(((grossProfitVnd / price) * 100).toFixed(2));
  const markupPct = cogsVnd > 0 ? Number(((grossProfitVnd / cogsVnd) * 100).toFixed(2)) : 0;
  return { grossProfitVnd, grossMarginPct, markupPct };
}

export function calculateContributionMargin(priceVnd: number, variableCostVnd: number, channelFeePct = 0) {
  const feeVnd = Math.round(priceVnd * (Math.max(0, channelFeePct) / 100));
  const contributionVnd = priceVnd - variableCostVnd - feeVnd;
  const ratioPct = priceVnd > 0 ? Number(((contributionVnd / priceVnd) * 100).toFixed(2)) : 0;
  return { feeVnd, contributionVnd, ratioPct };
}

export function calculateMarkupPrice(costVnd: number, markupPct: number) {
  const priceVnd = Math.round(costVnd * (1 + Math.max(0, markupPct) / 100));
  const equivalentMarginPct = priceVnd > 0 ? Number((((priceVnd - costVnd) / priceVnd) * 100).toFixed(2)) : 0;
  return { priceVnd, profitVnd: priceVnd - costVnd, equivalentMarginPct };
}

export function calculateDiscountImpact(currentMarginPct: number, discountPct: number) {
  const newMarginPct = Number((currentMarginPct - discountPct).toFixed(2));
  const requiredVolumeIncreasePct =
    newMarginPct > 0 ? Number((((currentMarginPct / newMarginPct) - 1) * 100).toFixed(1)) : Infinity;
  return { newMarginPct, requiredVolumeIncreasePct, profitable: newMarginPct > 0 };
}

export function calculateWholesalePricing(unitCostVnd: number, targetWholesaleMarginPct: number, moq: number) {
  const margin = Math.min(85, Math.max(5, targetWholesaleMarginPct));
  const wholesaleUnitPriceVnd = Math.round(unitCostVnd / (1 - margin / 100));
  const orderMinTotalVnd = wholesaleUnitPriceVnd * Math.max(1, moq);
  return { wholesaleUnitPriceVnd, unitProfitVnd: wholesaleUnitPriceVnd - unitCostVnd, orderMinTotalVnd };
}

export function calculateMarketplaceCommission(menuPriceVnd: number, commissionPct: number, paymentFeePct: number) {
  const totalFeePct = Math.min(60, Math.max(0, commissionPct + paymentFeePct));
  const feeVnd = Math.round(menuPriceVnd * (totalFeePct / 100));
  const netPayoutVnd = menuPriceVnd - feeVnd;
  const grossedUpPriceVnd = Math.round(menuPriceVnd / (1 - totalFeePct / 100));
  return { feeVnd, netPayoutVnd, grossedUpPriceVnd };
}

export function calculateInventoryReorder(dailyUsage: number, leadTimeDays: number, safetyDays: number) {
  const safetyStock = Number((Math.max(0, dailyUsage) * Math.max(0, safetyDays)).toFixed(2));
  const reorderPoint = Number((Math.max(0, dailyUsage) * Math.max(0, leadTimeDays) + safetyStock).toFixed(2));
  return { safetyStock, reorderPoint };
}

export function calculateInvestmentPayback(investmentVnd: number, monthlyNetProfitVnd: number) {
  const paybackMonths = monthlyNetProfitVnd > 0 ? Number((investmentVnd / monthlyNetProfitVnd).toFixed(1)) : null;
  const annualRoiPct = investmentVnd > 0 ? Number((((monthlyNetProfitVnd * 12) / investmentVnd) * 100).toFixed(1)) : 0;
  return { paybackMonths, annualRoiPct };
}
