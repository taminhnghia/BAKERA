export type SupportedLocale = 'vi' | 'en' | 'zh-CN' | 'ja' | 'ko';

export const LOCALE_OPTIONS: Array<{ code: SupportedLocale; label: string; nativeName: string }> = [
  { code: 'vi', label: 'VI', nativeName: 'Tiếng Việt' },
  { code: 'en', label: 'EN', nativeName: 'English' },
  { code: 'zh-CN', label: '中文', nativeName: '简体中文' },
  { code: 'ja', label: '日本語', nativeName: '日本語' },
  { code: 'ko', label: '한국어', nativeName: '한국어' },
];

export interface TranslationDictionary {
  tagline: string;
  navDiscover: string;
  navMarket: string;
  navMap: string;
  navCakeStudio: string;
  navTools: string;
  navWorkspace: string;
  navSignIn: string;
  navSignOut: string;
  heroTitle: string;
  heroSubtitle: string;
  heroCtaPrimary: string;
  heroCtaSecondary: string;
  featuredCollection: string;
  featuredSub: string;
  exploreBakeries: string;
  viewAllProducts: string;
  addToCart: string;
  cartTitle: string;
  cartEmpty: string;
  checkoutNow: string;
  subtotal: string;
  deliveryFee: string;
  total: string;
  cakeStudioTitle: string;
  cakeStudioSubtitle: string;
  cakeRequestTitle: string;
  freshRescueTitle: string;
  wholesaleTitle: string;
  academyTitle: string;
  communityTitle: string;
  toolsTitle: string;
  pricingTitle: string;
  workspaceTitle: string;
  posTitle: string;
  productionTitle: string;
  recipesTitle: string;
  inventoryTitle: string;
  qualityTitle: string;
  financeTitle: string;
  analyticsTitle: string;
  adminTitle: string;
  copilotTitle: string;
  copilotPlaceholder: string;
  copilotSend: string;
  demoPaymentLabel: string;
  searchPlaceholder: string;
  filterAll: string;
  inStock: string;
  sameDayReady: string;
  loading: string;
  saveChanges: string;
  reset: string;
  exportSummary: string;
}

export const TRANSLATIONS: Record<SupportedLocale, TranslationDictionary> = {
  vi: {
    tagline: 'Kỷ nguyên mới của ngành bánh',
    navDiscover: 'Khám phá',
    navMarket: 'Chợ bánh',
    navMap: 'Bản đồ',
    navCakeStudio: 'Cake Studio 3D',
    navTools: '20 Công cụ',
    navWorkspace: 'Quản trị ERP',
    navSignIn: 'Đăng nhập',
    navSignOut: 'Đăng xuất',
    heroTitle: 'Hệ sinh thái toàn diện vận hành ngành bánh hiện đại',
    heroSubtitle:
      'Kết nối người yêu bánh, xưởng thủ công, thiết kế bánh 3D AI, bán hàng POS, sản xuất thông minh, truy xuất Food Passport và chuỗi cung ứng B2B trên một nền tảng hợp nhất.',
    heroCtaPrimary: 'Khám phá chợ bánh',
    heroCtaSecondary: 'Mở Cake Studio 3D',
    featuredCollection: 'Tuyển chọn từ các tiệm bánh thủ công',
    featuredSub: 'Nướng mới mỗi sáng từ các xưởng đạt chứng nhận vệ sinh an toàn thực phẩm',
    exploreBakeries: 'Hệ thống tiệm & xưởng tiêu biểu',
    viewAllProducts: 'Xem toàn bộ danh mục',
    addToCart: 'Thêm vào giỏ',
    cartTitle: 'Giỏ hàng của bạn',
    cartEmpty: 'Chưa có sản phẩm nào trong giỏ hàng.',
    checkoutNow: 'Đặt hàng ngay',
    subtotal: 'Tạm tính',
    deliveryFee: 'Phí giao lạnh',
    total: 'Tổng thanh toán',
    cakeStudioTitle: 'BAKERA AI Cake Studio 3D',
    cakeStudioSubtitle: 'Tùy biến hình dáng, số tầng, cốt bánh, nhân kem và nhận báo giá trực tiếp',
    cakeRequestTitle: 'Sàn đấu giá & Báo giá bánh theo yêu cầu',
    freshRescueTitle: 'BAKERA Fresh & Giải cứu bánh trong ngày',
    wholesaleTitle: 'Thương mại B2B, Nhà cung cấp, OEM & Nhượng quyền',
    academyTitle: 'BAKERA Academy & Workshop nghề bánh',
    communityTitle: 'Cộng đồng nghệ nhân & Chia sẻ công thức',
    toolsTitle: '20 Công cụ miễn phí cho chủ tiệm bánh',
    pricingTitle: 'Bảng giá gói giải pháp BAKERA',
    workspaceTitle: 'Không gian vận hành doanh nghiệp (ERP)',
    posTitle: 'Bán hàng tại quầy (POS)',
    productionTitle: 'Nhà máy thông minh & Kế hoạch sản xuất',
    recipesTitle: 'Công thức, BOM & Tính giá vốn',
    inventoryTitle: 'Kho vận, Lô hạn sử dụng (FEFO) & Thu mua',
    qualityTitle: 'An toàn thực phẩm & Food Passport QR',
    financeTitle: 'Tài chính, Dòng tiền & Lợi nhuận',
    analyticsTitle: 'Phân tích kinh doanh (BI) & 15 Động cơ trí tuệ',
    adminTitle: 'Quản trị nền tảng & Nhật ký kiểm toán',
    copilotTitle: 'Trợ lý BAKERA AI Copilot',
    copilotPlaceholder: 'Hỏi về giá vốn, biên lợi nhuận, lịch lò hoặc công thức...',
    copilotSend: 'Gửi câu hỏi',
    demoPaymentLabel: 'Thanh toán mô phỏng (Chế độ Demo — không phát sinh giao dịch thật)',
    searchPlaceholder: 'Tìm bánh sinh nhật, sourdough, croissant, tiệm bánh...',
    filterAll: 'Tất cả',
    inStock: 'Còn hàng',
    sameDayReady: 'Giao trong ngày',
    loading: 'Đang tải dữ liệu...',
    saveChanges: 'Lưu thay đổi',
    reset: 'Đặt lại',
    exportSummary: 'Sao chép báo cáo',
  },
  en: {
    tagline: 'A New Era of Baking',
    navDiscover: 'Discover',
    navMarket: 'Marketplace',
    navMap: 'Geo Map',
    navCakeStudio: '3D Cake Studio',
    navTools: '20 Free Tools',
    navWorkspace: 'Business ERP',
    navSignIn: 'Sign In',
    navSignOut: 'Sign Out',
    heroTitle: 'The unified operating system for the global bakery industry',
    heroSubtitle:
      'Connecting artisan bakeries, 3D AI cake customization, touch POS, smart factory scheduling, Food Passport traceability, and B2B supply chains in one integrated platform.',
    heroCtaPrimary: 'Explore Marketplace',
    heroCtaSecondary: 'Launch 3D Cake Studio',
    featuredCollection: 'Curated from verified artisan bakeries',
    featuredSub: 'Baked fresh every morning with full batch traceability and transparent pricing',
    exploreBakeries: 'Featured bakeries and production ateliers',
    viewAllProducts: 'Browse full catalog',
    addToCart: 'Add to cart',
    cartTitle: 'Your Bakery Bag',
    cartEmpty: 'Your bag is currently empty.',
    checkoutNow: 'Place Order',
    subtotal: 'Subtotal',
    deliveryFee: 'Cold-chain delivery',
    total: 'Total',
    cakeStudioTitle: 'BAKERA AI 3D Cake Studio',
    cakeStudioSubtitle: 'Configure shape, tiers, sponge, fillings, and live structural quotation',
    cakeRequestTitle: 'Multi-Bakery Custom Cake Quotation Hub',
    freshRescueTitle: 'BAKERA Fresh & Same-Day Food Rescue',
    wholesaleTitle: 'B2B Wholesale, Suppliers, OEM & Franchise',
    academyTitle: 'BAKERA Academy & Culinary Workshops',
    communityTitle: 'Artisan Community & Industry Network',
    toolsTitle: '20 Free Bakery Business Calculators',
    pricingTitle: 'Configurable BAKERA Subscription Plans',
    workspaceTitle: 'Bakery Business Operating System (ERP)',
    posTitle: 'Touch Counter Point of Sale (POS)',
    productionTitle: 'Smart Factory & 12-Stage Production',
    recipesTitle: 'Versioned Recipes, Multi-Level BOM & Costing',
    inventoryTitle: 'Multi-Warehouse FEFO Inventory & Procurement',
    qualityTitle: 'Food Safety, Quality Control & Food Passport',
    financeTitle: 'Finance, Cash Flow & Profitability',
    analyticsTitle: 'Business Intelligence & 15 Intelligence Engines',
    adminTitle: 'Platform Administration & Audit Trail',
    copilotTitle: 'BAKERA AI Business Copilot',
    copilotPlaceholder: 'Ask about recipe margins, oven bottlenecks, or FEFO stock...',
    copilotSend: 'Send',
    demoPaymentLabel: 'Simulated Demo Payment — no real financial charge is executed',
    searchPlaceholder: 'Search cakes, sourdough, croissants, or bakeries...',
    filterAll: 'All',
    inStock: 'In stock',
    sameDayReady: 'Same-day eligible',
    loading: 'Loading data...',
    saveChanges: 'Save changes',
    reset: 'Reset',
    exportSummary: 'Copy report',
  },
  'zh-CN': {
    tagline: '烘焙行业的新纪元',
    navDiscover: '发现',
    navMarket: '烘焙市集',
    navMap: '门店地图',
    navCakeStudio: '3D 蛋糕工坊',
    navTools: '20款工具',
    navWorkspace: '企业 ERP',
    navSignIn: '登录',
    navSignOut: '退出',
    heroTitle: '面向全球烘焙产业的一体化操作系统',
    heroSubtitle:
      '在同一平台连接匠心烘焙坊、3D AI 蛋糕定制、收银 POS、智能排产、食品溯源护照与 B2B 供应链。',
    heroCtaPrimary: '浏览烘焙市集',
    heroCtaSecondary: '开启 3D 蛋糕工坊',
    featuredCollection: '认证匠心烘焙坊精选',
    featuredSub: '每日清晨现烤，提供完整批次溯源与透明定价',
    exploreBakeries: '精选烘焙门店与工坊',
    viewAllProducts: '查看全部产品',
    addToCart: '加入购物袋',
    cartTitle: '您的购物袋',
    cartEmpty: '购物袋暂无商品。',
    checkoutNow: '立即下单',
    subtotal: '小计',
    deliveryFee: '冷链配送费',
    total: '应付总额',
    cakeStudioTitle: 'BAKERA AI 3D 蛋糕定制工坊',
    cakeStudioSubtitle: '实时配置蛋糕形状、层数、胚体、夹心与动态报价',
    cakeRequestTitle: '多门店定制蛋糕竞价需求大厅',
    freshRescueTitle: 'BAKERA Fresh 当日余量惜食计划',
    wholesaleTitle: 'B2B 批发、原料供应、OEM 与加盟',
    academyTitle: 'BAKERA 烘焙学院与线下工坊',
    communityTitle: '烘焙师社区与配方交流',
    toolsTitle: '20款免费烘焙经营计算工具',
    pricingTitle: 'BAKERA 订阅方案',
    workspaceTitle: '烘焙企业经营管理工作台 (ERP)',
    posTitle: '门店触控收银 (POS)',
    productionTitle: '智能工厂与 12 道生产工序',
    recipesTitle: '配方版本、BOM 与成本核算',
    inventoryTitle: '多仓 FEFO 效期库存与采购',
    qualityTitle: '食品安全、质检与二维码食品护照',
    financeTitle: '财务收支、现金流与盈利分析',
    analyticsTitle: '商业智能与 15 大智能引擎',
    adminTitle: '平台管理与审计日志',
    copilotTitle: 'BAKERA AI 经营助手',
    copilotPlaceholder: '询问配方毛利、烤箱产能或临期原料...',
    copilotSend: '发送',
    demoPaymentLabel: '演示模式支付 — 不会产生真实扣款',
    searchPlaceholder: '搜索生日蛋糕、酸种面包、可颂或门店...',
    filterAll: '全部',
    inStock: '现货',
    sameDayReady: '支持当日达',
    loading: '正在加载...',
    saveChanges: '保存更改',
    reset: '重置',
    exportSummary: '复制报告',
  },
  ja: {
    tagline: 'ベーカリー産業の新時代',
    navDiscover: '発見',
    navMarket: 'マーケット',
    navMap: 'マップ',
    navCakeStudio: '3D ケーキ工房',
    navTools: '20種のツール',
    navWorkspace: '業務 ERP',
    navSignIn: 'ログイン',
    navSignOut: 'ログアウト',
    heroTitle: 'ベーカリー産業全体を統合する次世代オペレーティングシステム',
    heroSubtitle:
      '職人のベーカリー、3D AIカスタムケーキ、POSレジ、スマート製造管理、フードパスポート追跡、B2Bサプライチェーンを一つに統合します。',
    heroCtaPrimary: 'マーケットを見る',
    heroCtaSecondary: '3Dケーキ工房を開く',
    featuredCollection: '認定アルチザンベーカリーの厳選品',
    featuredSub: '毎朝焼き上げるフレッシュなパンと菓子をロット追跡付きでお届け',
    exploreBakeries: '注目のベーカリーと工房',
    viewAllProducts: 'すべての商品を見る',
    addToCart: 'カートに追加',
    cartTitle: 'ショッピングバッグ',
    cartEmpty: 'カートに商品は入っていません。',
    checkoutNow: '注文を確定する',
    subtotal: '小計',
    deliveryFee: '冷蔵配送料',
    total: '合計金額',
    cakeStudioTitle: 'BAKERA AI 3D ケーキスタジオ',
    cakeStudioSubtitle: '形状・段数・スポンジ・クリームを自在に構成し即時見積もり',
    cakeRequestTitle: 'カスタムケーキ一括見積もりマーケット',
    freshRescueTitle: 'BAKERA Fresh 当日フードレスキュー',
    wholesaleTitle: 'B2B卸売・資材調達・OEM・フランチャイズ',
    academyTitle: 'BAKERA アカデミー＆ワークショップ',
    communityTitle: '職人コミュニティ＆レシピ共有',
    toolsTitle: 'ベーカリー経営のための無料20ツール',
    pricingTitle: 'BAKERA 料金プラン',
    workspaceTitle: 'ベーカリー統合業務ワークスペース (ERP)',
    posTitle: '店舗タッチPOSレジ',
    productionTitle: 'スマート製造・12工程スケジュール',
    recipesTitle: 'レシピ管理・BOM・原価計算',
    inventoryTitle: '多拠点FEFO在庫・発注管理',
    qualityTitle: '食品安全・品質検査・フードパスポート',
    financeTitle: '財務・キャッシュフロー・収益分析',
    analyticsTitle: 'BIダッシュボード＆15知能エンジン',
    adminTitle: 'プラットフォーム管理＆監査ログ',
    copilotTitle: 'BAKERA AI ビジネスコパイロット',
    copilotPlaceholder: '原価率、オーブン稼働率、在庫期限について質問...',
    copilotSend: '送信',
    demoPaymentLabel: 'デモ決済モード — 実際の課金は発生しません',
    searchPlaceholder: 'ケーキ、サワードウ、クロワッサン、店舗を検索...',
    filterAll: 'すべて',
    inStock: '在庫あり',
    sameDayReady: '当日受取可',
    loading: '読み込み中...',
    saveChanges: '保存',
    reset: 'リセット',
    exportSummary: 'レポートをコピー',
  },
  ko: {
    tagline: '베이커리 산업의 새로운 시대',
    navDiscover: '둘러보기',
    navMarket: '마켓플레이스',
    navMap: '지도 탐색',
    navCakeStudio: '3D 케이크 스튜디오',
    navTools: '20가지 도구',
    navWorkspace: '비즈니스 ERP',
    navSignIn: '로그인',
    navSignOut: '로그아웃',
    heroTitle: '글로벌 베이커리 산업을 하나로 잇는 통합 운영 플랫폼',
    heroSubtitle:
      '아티장 베이커리 마켓, 3D AI 맞춤 케이크, 매장 POS, 스마트 제조, 푸드 패스포트 이력 추적, B2B 공급망을 단일 플랫폼에서 운영합니다.',
    heroCtaPrimary: '마켓 둘러보기',
    heroCtaSecondary: '3D 케이크 스튜디오',
    featuredCollection: '검증된 아티장 베이커리 큐레이션',
    featuredSub: '매일 아침 갓 구운 제품과 투명한 원산지·로트 추적 정보',
    exploreBakeries: '대표 베이커리 및 생산 아틀리에',
    viewAllProducts: '전체 상품 보기',
    addToCart: '장바구니 담기',
    cartTitle: '장바구니',
    cartEmpty: '장바구니가 비어 있습니다.',
    checkoutNow: '주문하기',
    subtotal: '소계',
    deliveryFee: '냉장 배송비',
    total: '총 결제금액',
    cakeStudioTitle: 'BAKERA AI 3D 케이크 스튜디오',
    cakeStudioSubtitle: '모양, 단수, 시트, 필링을 실시간 3D로 구성하고 견적을 확인하세요',
    cakeRequestTitle: '맞춤 케이크 다중 베이커리 견적 요청',
    freshRescueTitle: 'BAKERA Fresh 당일 마감 세이브',
    wholesaleTitle: 'B2B 도매, 원재료 공급사, OEM & 프랜차이즈',
    academyTitle: 'BAKERA 아카데미 & 베이킹 워크숍',
    communityTitle: '베이커 커뮤니티 & 레시피 네트워크',
    toolsTitle: '베이커리 창업을 위한 20가지 무료 계산기',
    pricingTitle: 'BAKERA 구독 요금제',
    workspaceTitle: '베이커리 통합 비즈니스 ERP',
    posTitle: '매장 터치 POS',
    productionTitle: '스마트 팩토리 & 12단계 생산 관리',
    recipesTitle: '레시피 버전 관리, BOM & 원가 계산',
    inventoryTitle: '다지점 FEFO 재고 및 발주 관리',
    qualityTitle: '식품 안전, 품질검사 & QR 푸드 패스포트',
    financeTitle: '재무, 현금흐름 & 수익성 분석',
    analyticsTitle: '비즈니스 인텔리전스 & 15대 지능 엔진',
    adminTitle: '플랫폼 관리 & 감사 로그',
    copilotTitle: 'BAKERA AI 비즈니스 코파일럿',
    copilotPlaceholder: '레시피 마진, 오븐 가동률, 유통기한 재고를 물어보세요...',
    copilotSend: '전송',
    demoPaymentLabel: '데모 결제 모드 — 실제 결제가 이루어지지 않습니다',
    searchPlaceholder: '케이크, 사워도우, 크루아상, 베이커리 검색...',
    filterAll: '전체',
    inStock: '재고 있음',
    sameDayReady: '당일 픽업 가능',
    loading: '불러오는 중...',
    saveChanges: '저장',
    reset: '초기화',
    exportSummary: '보고서 복사',
  },
};

export function formatVnd(amount: number, locale: SupportedLocale = 'vi'): string {
  const intlLocale =
    locale === 'vi'
      ? 'vi-VN'
      : locale === 'en'
        ? 'en-US'
        : locale === 'zh-CN'
          ? 'zh-CN'
          : locale === 'ja'
            ? 'ja-JP'
            : 'ko-KR';
  return `${new Intl.NumberFormat(intlLocale).format(Math.round(amount))} ₫`;
}

export function findMissingTranslations(): Array<{ locale: SupportedLocale; key: string }> {
  const baseKeys = Object.keys(TRANSLATIONS.vi) as Array<keyof TranslationDictionary>;
  const missing: Array<{ locale: SupportedLocale; key: string }> = [];
  for (const locale of Object.keys(TRANSLATIONS) as SupportedLocale[]) {
    for (const key of baseKeys) {
      if (!TRANSLATIONS[locale][key] || TRANSLATIONS[locale][key].trim() === '') {
        missing.push({ locale, key });
      }
    }
  }
  return missing;
}
