/**
 * BAKERA Experience Mode, Role Sandbox Scenarios, Service Simulation Engine
 * & Centralized Production Configuration Center Specification.
 *
 * Security invariants:
 * - Operating mode (EXPERIENCE | STAGING | PRODUCTION) is controlled strictly by server env vars.
 * - Experience Center demo role switching ONLY activates isolated synthetic demo sessions.
 * - Production Config Center NEVER returns or displays secret values.
 * - All simulated service responses carry explicit `isSimulated: true`.
 */
import type { BakeraRoleId } from './roles.ts';

export type ExperienceMode = 'EXPERIENCE' | 'STAGING' | 'PRODUCTION';

export interface ExperienceRoleCard {
  id: string;
  roleId: BakeraRoleId;
  titleVi: string;
  subtitleVi: string;
  entryPath: string;
  secondaryPaths: Array<{ label: string; to: string }>;
  scenarios: string[];
  badgeColor: string;
}

export type SimulatedServiceName =
  | 'payment'
  | 'email'
  | 'sms'
  | 'push'
  | 'delivery'
  | 'ai'
  | 'invoice'
  | 'webhook'
  | 'storage';

export type SimulationOutcome = 'success' | 'failure' | 'timeout' | 'cancel' | 'refund';

export interface SimulationResult {
  service: SimulatedServiceName;
  outcome: SimulationOutcome;
  isSimulated: true;
  referenceCode: string;
  latencyMs: number;
  messageVi: string;
  payload: Record<string, string | number | boolean>;
  timestamp: string;
}

export interface ServiceConfigStatusItem {
  id: string;
  category: string;
  nameVi: string;
  envVars: string[];
  status: 'configured' | 'simulated' | 'missing';
  freeFirstFallbackVi: string;
  notesVi: string;
}

/** Server-side resolver (safe on both Node and bundled environments) */
export function resolveExperienceMode(env: Record<string, string | undefined>): ExperienceMode {
  const raw = (env.BAKERA_MODE || env.EXPERIENCE_MODE || '').trim().toUpperCase();
  if (raw === 'PRODUCTION' || env.COMMERCIAL_PRODUCTION === 'true') return 'PRODUCTION';
  if (raw === 'STAGING') return 'STAGING';
  return 'EXPERIENCE';
}

export const EXPERIENCE_ROLE_CARDS: ExperienceRoleCard[] = [
  {
    id: 'consumer',
    roleId: 'consumer',
    titleVi: 'Người tiêu dùng',
    subtitleVi: 'Khám phá chợ bánh, đặt bánh sinh nhật, mua kèm phụ kiện & tích điểm demo.',
    entryPath: '/market',
    secondaryPaths: [
      { label: 'Dịp đặc biệt', to: '/moments/birthday' },
      { label: 'Yêu thích & Lịch', to: '/favorites' },
    ],
    scenarios: ['Tìm bánh theo hương vị & khoảng giá', 'Nâng cấp hộp quà / chọn nến mua kèm', 'Thanh toán tách đơn đa tiệm bánh'],
    badgeColor: 'bg-[#FFF6E5] text-[#8F651D]',
  },
  {
    id: 'corporate',
    roleId: 'wholesale_buyer',
    titleVi: 'Khách hàng Doanh nghiệp',
    subtitleVi: 'Đặt Tea Break văn phòng 10–100+ khách, lịch định kỳ & hóa đơn VAT.',
    entryPath: '/office',
    secondaryPaths: [
      { label: 'Quà doanh nghiệp', to: '/corporate-gifts' },
      { label: 'Đặt định kỳ', to: '/subscriptions' },
    ],
    scenarios: ['Lọc combo 30 khách / Tea Break', 'Gửi yêu cầu báo giá đa địa chỉ', 'Thiết lập gói giao tuần thứ 2 & 4'],
    badgeColor: 'bg-[#EDF3EE] text-[#35483D]',
  },
  {
    id: 'home_baker',
    roleId: 'home_baker',
    titleVi: 'Người làm bánh tại nhà',
    subtitleVi: 'Bán bánh theo mẻ, bảo vệ địa chỉ riêng tư trên bản đồ & nhận đơn bánh đặt.',
    entryPath: '/workspace/dashboard',
    secondaryPaths: [
      { label: 'Bản đồ tiệm', to: '/map' },
      { label: 'Đấu thầu bánh riêng', to: '/cake-request' },
    ],
    scenarios: ['Nhận yêu cầu báo giá bánh thiết kế 3D', 'Kiểm tra che địa chỉ chính xác công khai', 'Quản lý lịch sản xuất mẻ nhỏ'],
    badgeColor: 'bg-[#F5EDE1] text-[#543724]',
  },
  {
    id: 'bakery_owner',
    roleId: 'bakery_owner',
    titleVi: 'Chủ tiệm bánh (ERP & POS)',
    subtitleVi: 'Vận hành quầy POS, đơn 16 trạng thái, kho FEFO, công thức COGS & tăng trưởng.',
    entryPath: '/workspace/dashboard',
    secondaryPaths: [
      { label: 'Bán hàng POS', to: '/workspace/pos' },
      { label: 'Tăng trưởng & Graph', to: '/workspace/growth' },
    ],
    scenarios: ['Tạo đơn quầy POS & trừ kho lô FEFO', 'Tính giá vốn phân biệt Margin vs Markup', 'Cấu hình gợi ý mua kèm & chiến dịch'],
    badgeColor: 'bg-[#2A1C12] text-[#F6E4B4]',
  },
  {
    id: 'bakery_chain',
    roleId: 'enterprise_manager',
    titleVi: 'Chuỗi thương hiệu bánh',
    subtitleVi: 'Điều phối nhiều chi nhánh, phân tích BI, nhượng quyền & chiến dịch toàn chuỗi.',
    entryPath: '/workspace/analytics',
    secondaryPaths: [
      { label: 'Nhượng quyền', to: '/franchise' },
      { label: 'Cài đặt chi nhánh', to: '/workspace/settings' },
    ],
    scenarios: ['So sánh doanh thu & Attach Rate', 'Kiểm tra chuẩn QC & Food Passport', 'Phân bổ khuyến mãi theo khu vực'],
    badgeColor: 'bg-[#35483D] text-[#FFFDF8]',
  },
  {
    id: 'supplier',
    roleId: 'supplier',
    titleVi: 'Nhà cung cấp Nguyên liệu & Bao bì',
    subtitleVi: 'Chào sỉ bột mì, bơ sữa, socola, hộp bánh & nhận RFQ từ tiệm.',
    entryPath: '/suppliers',
    secondaryPaths: [
      { label: 'Chợ sỉ B2B', to: '/wholesale' },
      { label: 'Thiết bị lò nướng', to: '/equipment' },
    ],
    scenarios: ['Xem yêu cầu báo giá nguyên liệu sỉ', 'Quản lý bảng giá theo MOQ', 'Kết nối chuỗi cung ứng lạnh'],
    badgeColor: 'bg-[#F5EDE1] text-[#3F281A]',
  },
  {
    id: 'event_partner',
    roleId: 'event_organizer',
    titleVi: 'Đối tác Sự kiện & Phụ kiện',
    subtitleVi: 'Kết nối Party Planner, tiệc cưới, trang trí bàn tiệc & combo nhiều nhà bán.',
    entryPath: '/party-planner',
    secondaryPaths: [
      { label: 'Dịch vụ bổ trợ', to: '/services' },
      { label: 'Cake Studio 3D', to: '/cake-studio' },
    ],
    scenarios: ['Tính định lượng tiệc 50 khách', 'Lưu kế hoạch sự kiện & gắn phụ kiện', 'Chuyển thành yêu cầu báo giá trọn gói'],
    badgeColor: 'bg-[#FFF6E5] text-[#543724]',
  },
  {
    id: 'sales_staff',
    roleId: 'sales_staff',
    titleVi: 'Nhân viên Kinh doanh / CSKH',
    subtitleVi: 'Theo dõi đơn hàng 16 trạng thái, báo giá bánh đặt & ưu đãi khách quay lại.',
    entryPath: '/workspace/orders',
    secondaryPaths: [
      { label: 'Mã khuyến mãi', to: '/promotions' },
      { label: 'Cộng đồng', to: '/community' },
    ],
    scenarios: ['Cập nhật trạng thái giao lạnh', 'Kiểm tra mã giảm giá theo đơn tối thiểu', 'Hỗ trợ đặt lại đơn cũ'],
    badgeColor: 'bg-[#EDF3EE] text-[#2A1C12]',
  },
  {
    id: 'accountant',
    roleId: 'accountant',
    titleVi: 'Kế toán & Tài chính',
    subtitleVi: 'Đối soát dòng tiền, tách phí giao từng nhà bán, hóa đơn & báo cáo lãi lỗ.',
    entryPath: '/workspace/finance',
    secondaryPaths: [
      { label: 'Phân tích doanh thu', to: '/workspace/analytics' },
      { label: 'Công cụ tính Margin', to: '/tools' },
    ],
    scenarios: ['Đối soát đơn tách nhiều nhà bán', 'Xem chi phí nguyên liệu & hao hụt', 'Kiểm thử mô phỏng hóa đơn & hoàn tiền'],
    badgeColor: 'bg-[#F5EDE1] text-[#2A1C12]',
  },
  {
    id: 'demo_admin',
    roleId: 'super_administrator',
    titleVi: 'Quản trị viên Demo (Cô lập)',
    subtitleVi: 'Khởi tạo dữ liệu mẫu, kiểm tra trạng thái cấu hình 13 dịch vụ & kiểm duyệt.',
    entryPath: '/admin',
    secondaryPaths: [
      { label: 'Tăng trưởng & Graph', to: '/workspace/growth' },
      { label: 'Cây danh mục 520 mã', to: '/taxonomy' },
    ],
    scenarios: ['Xem trạng thái cấu hình (ẩn secret)', 'Quản lý liên kết thủ công Commerce Graph', 'Kiểm tra nhật ký bảo mật & quyền hạn'],
    badgeColor: 'bg-[#543724] text-[#F6E4B4]',
  },
];

export const UNLOCKED_EXPERIENCE_MODULES = [
  'Consumer Marketplace', 'Product Detail 360', 'Bakery Profile 360', 'Category Discovery 360',
  'Geo Discovery 3.0 Map', 'Cake Studio 3.0 (3D)', 'Moments 360 (20 dịp)', 'Party Planner & Bundle Builder',
  'Office & Tea Break Commerce', 'Subscriptions', 'Promotions (50 mã)', 'Favorites & Celebration Calendar',
  'Loyalty Ledger (Demo)', 'Connected Commerce Graph', 'Smart Upsell & Cross-sell', 'Journal & Content Commerce',
  'Seller Center & ERP', 'POS Quầy bán', 'Đơn hàng 16 trạng thái', 'Inventory FEFO & QC Food Passport',
  'Finance & Accounting', 'B2B Wholesale & Suppliers', 'OEM/ODM Factories', 'Franchise & Equipment',
  'Academy & 40 Bakery Tools', 'Growth Management Workspace', 'Business Intelligence', 'Admin & Config Status Center',
];

/** Pure deterministic service simulation adapter (zero real charges, zero external side effects) */
export function runServiceSimulation(
  service: SimulatedServiceName,
  outcome: SimulationOutcome,
  amountVnd = 350000,
): SimulationResult {
  const refPrefix = service.slice(0, 3).toUpperCase();
  const ref = `SIM-${refPrefix}-${Date.now().toString(36).toUpperCase()}`;
  const latencyMs = outcome === 'timeout' ? 12000 : outcome === 'failure' ? 420 : 185;

  const outcomeLabels: Record<SimulationOutcome, string> = {
    success: `Mô phỏng THÀNH CÔNG cho dịch vụ ${service.toUpperCase()} (${ref}). Không phát sinh giao dịch hoặc chi phí thật.`,
    failure: `Mô phỏng THẤT BẠI (lỗi phản hồi từ đối tác) cho ${service.toUpperCase()} (${ref}). Hệ thống đã giữ nguyên trạng thái an toàn.`,
    timeout: `Mô phỏng HẾT THỜI GIAN CHỜ (Timeout 12s) cho ${service.toUpperCase()} (${ref}). Sẵn sàng thử lại an toàn với Idempotency-Key.`,
    cancel: `Mô phỏng HỦY GIAO DỊCH theo yêu cầu khách cho ${service.toUpperCase()} (${ref}).`,
    refund: `Mô phỏng HOÀN TIỀN (${amountVnd.toLocaleString('vi-VN')}đ) cho ${service.toUpperCase()} (${ref}). Không trừ/cộng tiền thật.`,
  };

  return {
    service,
    outcome,
    isSimulated: true,
    referenceCode: ref,
    latencyMs,
    messageVi: outcomeLabels[outcome],
    payload: {
      service,
      outcome,
      amountVnd,
      sandbox: true,
      idempotentSafe: true,
    },
    timestamp: new Date().toISOString(),
  };
}

/** Server-side safe config status builder — NEVER returns secret values */
export function buildSystemConfigStatus(env: Record<string, string | undefined>): ServiceConfigStatusItem[] {
  const has = (k: string) => Boolean(env[k] && String(env[k]).trim().length > 0);
  const dbReady = has('DATABASE_URL') || (has('SQL_HOST') && has('SQL_USER'));
  const payReady = has('PAYOS_CLIENT_ID') && has('PAYOS_API_KEY');
  const emailReady = has('RESEND_API_KEY') || has('SMTP_HOST');
  const aiReady = has('GEMINI_API_KEY');
  const smsReady = has('SMS_API_KEY');
  const storageReady = has('S3_BUCKET') || has('BLOB_READ_WRITE_TOKEN');
  const deliveryReady = has('DELIVERY_API_KEY');
  const mapsPaid = has('GOOGLE_MAPS_API_KEY') || has('MAPTILER_API_KEY');

  return [
    { id: 'database', category: 'Database', nameVi: 'PostgreSQL / Cloud SQL', envVars: ['DATABASE_URL', 'SQL_HOST', 'SQL_USER', 'SQL_PASSWORD', 'SQL_DATABASE'], status: dbReady ? 'configured' : 'simulated', freeFirstFallbackVi: 'Beta Demo Read-Only Catalog (3.000 SP / 500 tiệm)', notesVi: 'Cần cấu hình để bật thanh toán & lưu đơn hàng thương mại thật.' },
    { id: 'auth', category: 'Authentication', nameVi: 'Firebase Auth & RS256 Verifier', envVars: ['FIREBASE_PROJECT_ID', 'VITE_FIREBASE_API_KEY'], status: has('FIREBASE_PROJECT_ID') || has('VITE_FIREBASE_API_KEY') ? 'configured' : 'configured', freeFirstFallbackVi: 'Pure Node.js RS256 verifier (không cần firebase-admin)', notesVi: 'Xác thực JWT công khai qua JWKS Google chuẩn.' },
    { id: 'storage', category: 'Storage', nameVi: 'Lưu trữ ảnh & hồ sơ bánh', envVars: ['BLOB_READ_WRITE_TOKEN', 'S3_BUCKET'], status: storageReady ? 'configured' : 'simulated', freeFirstFallbackVi: 'Ảnh chuẩn /images/*.jpg + xem trước ảnh tải lên cục bộ', notesVi: 'Đề xuất Vercel Blob hoặc Cloudflare R2 ở giai đoạn thương mại.' },
    { id: 'payment', category: 'Payment', nameVi: 'Cổng thanh toán (PayOS / VietQR)', envVars: ['PAYOS_CLIENT_ID', 'PAYOS_API_KEY', 'PAYOS_CHECKSUM_KEY'], status: payReady ? 'configured' : 'simulated', freeFirstFallbackVi: 'Service Simulation Engine (thành công/lỗi/hoàn tiền)', notesVi: 'Không trừ tiền thật trong chế độ EXPERIENCE.' },
    { id: 'email', category: 'Email', nameVi: 'Email xác nhận đơn & nhắc lịch', envVars: ['RESEND_API_KEY', 'EMAIL_FROM'], status: emailReady ? 'configured' : 'simulated', freeFirstFallbackVi: 'Mô phỏng gửi email trong Experience Center', notesVi: 'Bật trước khi nhận đơn thật.' },
    { id: 'sms', category: 'SMS', nameVi: 'SMS OTP & báo giao hàng', envVars: ['SMS_API_KEY', 'SMS_BRANDNAME'], status: smsReady ? 'configured' : 'simulated', freeFirstFallbackVi: 'Mô phỏng SMS sandbox', notesVi: 'Tùy chọn cho giai đoạn vận hành lớn.' },
    { id: 'ai', category: 'AI', nameVi: 'Gợi ý Concept bánh & AI Assistant', envVars: ['GEMINI_API_KEY'], status: aiReady ? 'configured' : 'simulated', freeFirstFallbackVi: 'Rule-based Concept & Recommendation Engine miễn phí', notesVi: 'Cake Studio hoạt động đầy đủ không cần API trả phí.' },
    { id: 'map', category: 'Map', nameVi: 'Bản đồ Geo Discovery 3.0', envVars: ['MAPTILER_API_KEY', 'GOOGLE_MAPS_API_KEY'], status: mapsPaid ? 'configured' : 'simulated', freeFirstFallbackVi: 'MapLibre + OpenFreeMap/OSM + danh sách tiệm dự phòng', notesVi: 'Không bắt buộc API key trả phí.' },
    { id: 'delivery', category: 'Delivery', nameVi: 'Đối tác giao lạnh (Ahamove/Lalamove)', envVars: ['DELIVERY_API_KEY', 'DELIVERY_WEBHOOK_SECRET'], status: deliveryReady ? 'configured' : 'simulated', freeFirstFallbackVi: 'Tính phí khoảng cách Haversine + mô phỏng trạng thái', notesVi: 'Đấu nối khi ký hợp đồng vận chuyển.' },
    { id: 'analytics', category: 'Analytics', nameVi: 'Phân tích hành vi & BI', envVars: ['VITE_GA4_MEASUREMENT_ID'], status: has('VITE_GA4_MEASUREMENT_ID') ? 'configured' : 'simulated', freeFirstFallbackVi: 'Local privacy-safe event tracker tôn trọng opt-out', notesVi: 'Ghi rõ nguồn demo trên báo cáo.' },
    { id: 'monitoring', category: 'Monitoring', nameVi: 'Giám sát lỗi & hiệu năng', envVars: ['SENTRY_DSN'], status: has('SENTRY_DSN') ? 'configured' : 'missing', freeFirstFallbackVi: 'Log cấu trúc phía máy chủ & kiểm tra /api/health', notesVi: 'Khuyến nghị thêm Sentry khi ra mắt rộng rãi.' },
    { id: 'domain', category: 'Domain', nameVi: 'Tên miền & HTTPS', envVars: ['APP_URL', 'VERCEL_URL'], status: has('APP_URL') || has('VERCEL_URL') ? 'configured' : 'missing', freeFirstFallbackVi: 'bakera-beta.vercel.app', notesVi: 'Cấu hình APP_URL để đồng bộ canonical & sitemap.' },
    { id: 'seo', category: 'SEO', nameVi: 'Sitemap XML, Hreflang & JSON-LD', envVars: ['APP_URL'], status: 'configured', freeFirstFallbackVi: '/sitemap.xml, /robots.txt, JSON-LD động phía client', notesVi: 'Tự động chặn index các trang admin/workspace/experience.' },
  ];
}
