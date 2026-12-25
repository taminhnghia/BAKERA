import { GoogleGenAI } from '@google/genai';

let cachedClient: GoogleGenAI | null = null;

function getGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env['GEMINI_API_KEY'];
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    return null;
  }
  if (!cachedClient) {
    cachedClient = new GoogleGenAI({
      apiKey,
      httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
    });
  }
  return cachedClient;
}

export async function generateCakeConceptWithGemini(params: {
  shape: string;
  sizeCm: number;
  tiers: number;
  sponge: string;
  filling: string;
  frosting: string;
  decoration: string;
  dietaryNotes: string;
  inscription: string;
  locale: string;
}): Promise<{ source: 'gemini' | 'rule_assistant'; text: string }> {
  const ai = getGeminiClient();
  const prompt = `Bạn là chuyên gia thiết kế bánh kem cao cấp của hệ sinh thái BAKERA. Hãy tạo một mô tả ý tưởng bánh kem (Concept Illustration Note) súc tích trong 4-5 câu theo ngôn ngữ "${params.locale}" dựa trên cấu hình sau:
- Hình dáng: ${params.shape}, đường kính đáy ${params.sizeCm}cm, ${params.tiers} tầng
- Cốt bánh: ${params.sponge}
- Nhân bánh: ${params.filling}
- Phủ kem: ${params.frosting}
- Trang trí: ${params.decoration}
- Lưu ý dinh dưỡng/dị ứng: ${params.dietaryNotes || 'Tiêu chuẩn'}
- Dòng chữ: ${params.inscription || 'Không ghi chữ'}

Bắt buộc nêu rõ: đây là ý tưởng minh họa (concept illustration), cần tiệm bánh xác nhận tính khả thi kỹ thuật và lịch lò trước khi sản xuất.`;

  if (!ai) {
    return {
      source: 'rule_assistant',
      text: `[Trợ lý Quy tắc BAKERA — Không kết nối AI] Ý tưởng minh họa: Bánh ${params.tiers} tầng dáng ${params.shape} (${params.sizeCm}cm), kết hợp cốt ${params.sponge} cùng nhân ${params.filling} và lớp phủ ${params.frosting} phong cách ${params.decoration}. Lưu ý: Đây là mô tả minh họa mang tính tham khảo và cần tiệm bánh xác nhận kỹ thuật trước khi sản xuất.`,
    };
  }

  const interaction = await ai.interactions.create({
    model: 'gemini-helium',
    input: prompt,
    system_instruction:
      'You are an artisan pastry design consultant for BAKERA. Provide concise, realistic, bakery-feasible styling and flavor pairing notes. Never guarantee physical reproducibility without bakery approval.',
    generation_config: { thinking_level: 'low' },
    store: false,
  });

  return {
    source: 'gemini',
    text:
      interaction.output_text?.trim() ||
      'Ý tưởng minh họa đã được khởi tạo. Vui lòng gửi yêu cầu báo giá để tiệm bánh xác nhận khả năng tái tạo thực tế.',
  };
}

export async function runBakeraCopilot(params: {
  question: string;
  locale: string;
  liveContext: {
    totalRevenueVnd: number;
    orderCount: number;
    pendingOrders: number;
    lowStockCount: number;
    expiringSoonCount: number;
    activeProductionOrders: number;
    avgGrossMarginPct: number;
  };
}): Promise<{ source: 'gemini' | 'rule_assistant'; answer: string }> {
  const ai = getGeminiClient();
  const ctx = params.liveContext;

  if (!ai) {
    const bullets = [
      `Doanh thu thực tế ghi nhận trên cơ sở dữ liệu: ${ctx.totalRevenueVnd.toLocaleString('vi-VN')} ₫ trên ${ctx.orderCount} đơn hàng.`,
      `Đơn chờ xử lý/sản xuất: ${ctx.pendingOrders} đơn; Lệnh sản xuất đang chạy: ${ctx.activeProductionOrders}.`,
      `Cảnh báo tồn kho dưới mức đặt lại: ${ctx.lowStockCount} lô; Lô cận hạn cần ưu tiên FEFO: ${ctx.expiringSoonCount}.`,
      `Biên lợi nhuận gộp bình quân công thức: ${ctx.avgGrossMarginPct}%.`,
    ];
    return {
      source: 'rule_assistant',
      answer: `[Chế độ Trợ lý Quy tắc BAKERA]\n${bullets.join('\n')}\n\nKhuyến nghị hành động: Ưu tiên sử dụng lô nguyên liệu cận hạn theo FEFO và kiểm tra công suất lò trước khi nhận thêm đơn bánh nhiều tầng. Mọi thay đổi dữ liệu tài chính/sản xuất đều yêu cầu xác nhận thủ công từ người có thẩm quyền.`,
    };
  }

  const interaction = await ai.interactions.create({
    model: 'gemini-helium',
    input: `Dữ liệu vận hành thực tế hiện tại từ PostgreSQL:
- Tổng doanh thu: ${ctx.totalRevenueVnd.toLocaleString('vi-VN')} VND (${ctx.orderCount} đơn)
- Đơn chưa hoàn tất: ${ctx.pendingOrders}
- Lệnh sản xuất đang hoạt động: ${ctx.activeProductionOrders}
- Số lô tồn kho dưới mức tái đặt hàng: ${ctx.lowStockCount}
- Số lô sắp hết hạn (FEFO): ${ctx.expiringSoonCount}
- Biên lợi nhuận gộp trung bình công thức: ${ctx.avgGrossMarginPct}%

Câu hỏi của người quản lý (${params.locale}): ${params.question}`,
    system_instruction:
      'You are BAKERA AI, a precise bakery ERP and manufacturing copilot. Answer concisely using ONLY the live database metrics provided. Never fabricate statistics or financial figures. Clearly state uncertainty and remind the user that any operational or financial modifications require human authorization.',
    generation_config: { thinking_level: 'low' },
    store: false,
  });

  return {
    source: 'gemini',
    answer:
      interaction.output_text?.trim() ||
      'Không nhận được phản hồi từ hệ thống phân tích. Vui lòng thử lại.',
  };
}
