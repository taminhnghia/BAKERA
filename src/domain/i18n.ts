export type SupportedLocale = 'vi' | 'en' | 'zh-CN' | 'ja' | 'ko' | 'es';

export const SUPPORTED_LOCALES: SupportedLocale[] = ['vi', 'en', 'zh-CN', 'ja', 'ko', 'es'];

export const LOCALE_OPTIONS: Array<{ code: SupportedLocale; label: string; nativeName: string }> = [
  { code: 'vi', label: 'VI', nativeName: 'Tiếng Việt' },
  { code: 'en', label: 'EN', nativeName: 'English' },
  { code: 'zh-CN', label: '中文', nativeName: '简体中文' },
  { code: 'ja', label: '日本語', nativeName: '日本語' },
  { code: 'ko', label: '한국어', nativeName: '한국어' },
  { code: 'es', label: 'ES', nativeName: 'Español' },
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
  suppliersTitle: string;
  equipmentTitle: string;
  factoriesTitle: string;
  franchiseTitle: string;
  recipeLibraryTitle: string;
  journalTitle: string;
  academyTitle: string;
  communityTitle: string;
  toolsTitle: string;
  pricingTitle: string;
  workspaceTitle: string;
  dashboardTitle: string;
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
  authRequiredTitle: string;
  authRequiredDesc: string;
  errorUnauthorized: string;
  errorForbidden: string;
  errorValidation: string;
}

export const TRANSLATIONS: Record<SupportedLocale, TranslationDictionary> = {
  vi: {
    tagline: 'Kỷ nguyên mới của ngành bánh',
    navDiscover: 'Khám phá',
    navMarket: 'Chợ bánh',
    navMap: 'Bản đồ',
    navCakeStudio: 'Thiết kế bánh 3D',
    navTools: '40 Công cụ',
    navWorkspace: 'Không gian làm việc',
    navSignIn: 'Đăng nhập',
    navSignOut: 'Đăng xuất',
    heroTitle: 'Hệ sinh thái toàn diện vận hành ngành bánh hiện đại',
    heroSubtitle:
      'Kết nối người yêu bánh, xưởng thủ công, thiết kế bánh 3D AI, bán hàng tại quầy, sản xuất thông minh, truy xuất Food Passport và chuỗi cung ứng B2B trên một nền tảng hợp nhất.',
    heroCtaPrimary: 'Khám phá chợ bánh',
    heroCtaSecondary: 'Mở Thiết kế bánh 3D',
    featuredCollection: 'Tuyển chọn từ các tiệm bánh thủ công',
    featuredSub: 'Nướng mới mỗi sáng từ các xưởng đạt chứng nhận vệ sinh an toàn thực phẩm',
    exploreBakeries: 'Hệ thống tiệm & xưởng tiêu biểu',
    viewAllProducts: 'Xem toàn bộ danh mục',
    addToCart: 'Thêm vào giỏ',
    cartTitle: 'Giỏ hàng của bạn',
    cartEmpty: 'Chưa có sản phẩm nào trong giỏ hàng.',
    checkoutNow: 'Thanh toán ngay',
    subtotal: 'Tạm tính',
    deliveryFee: 'Phí giao lạnh',
    total: 'Tổng thanh toán',
    cakeStudioTitle: 'BAKERA Thiết kế bánh 3D AI',
    cakeStudioSubtitle: 'Tùy biến hình dáng, số tầng, cốt bánh, nhân kem và nhận báo giá trực tiếp',
    cakeRequestTitle: 'Sàn đấu giá & Báo giá bánh theo yêu cầu',
    freshRescueTitle: 'BAKERA Fresh & Giải cứu bánh trong ngày',
    wholesaleTitle: 'Thương mại B2B, Nhà cung cấp, Gia công & Nhượng quyền',
    suppliersTitle: 'Danh bạ Nhà cung cấp Nguyên liệu & Báo giá sỉ (RFQ)',
    equipmentTitle: 'Thiết bị, Máy móc Ngành bánh, Cho thuê & Bảo trì',
    factoriesTitle: 'Nhà máy Sản xuất, Gia công OEM/ODM & Duyệt mẫu',
    franchiseTitle: 'Cơ hội Nhượng quyền Thương hiệu & Tiêu chuẩn Chi nhánh',
    recipeLibraryTitle: 'Thư viện Công thức Ngành bánh Chuẩn hóa',
    journalTitle: 'Tạp chí Chuyên ngành & Kiến thức Vận hành Tiệm bánh',
    academyTitle: 'Học viện BAKERA & Workshop nghề bánh',
    communityTitle: 'Cộng đồng nghệ nhân & Chia sẻ kinh nghiệm',
    toolsTitle: '40 Công cụ miễn phí cho chủ tiệm bánh',
    pricingTitle: 'Bảng giá gói giải pháp BAKERA',
    workspaceTitle: 'Không gian làm việc doanh nghiệp (ERP)',
    dashboardTitle: 'Tổng quan',
    posTitle: 'Bán hàng tại quầy (POS)',
    productionTitle: 'Sản xuất & Nhà máy thông minh',
    recipesTitle: 'Công thức, Định mức BOM & Tính giá vốn',
    inventoryTitle: 'Quản lý kho, Lô hạn sử dụng (FEFO) & Thu mua',
    qualityTitle: 'An toàn thực phẩm & Food Passport QR',
    financeTitle: 'Tài chính, Dòng tiền & Lợi nhuận',
    analyticsTitle: 'Phân tích kinh doanh (BI) & 16 Động cơ trí tuệ',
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
    authRequiredTitle: 'Yêu cầu đăng nhập Không gian làm việc',
    authRequiredDesc: 'Vui lòng đăng nhập tài khoản BAKERA để truy cập dữ liệu vận hành, đơn hàng, quản lý kho và báo cáo doanh nghiệp.',
    errorUnauthorized: 'Bạn cần đăng nhập để thực hiện thao tác này.',
    errorForbidden: 'Vai trò hiện tại của bạn không có quyền thực hiện thao tác này.',
    errorValidation: 'Dữ liệu nhập chưa hợp lệ, vui lòng kiểm tra lại.',
  },
  en: {
    tagline: 'A New Era of Baking',
    navDiscover: 'Discover',
    navMarket: 'Marketplace',
    navMap: 'Geo Map',
    navCakeStudio: '3D Cake Studio',
    navTools: '40 Free Tools',
    navWorkspace: 'Workspace',
    navSignIn: 'Sign In',
    navSignOut: 'Sign Out',
    heroTitle: 'The unified operating system for the global bakery industry',
    heroSubtitle:
      'Connecting artisan bakeries, 3D AI cake customization, touch POS, smart manufacturing, Food Passport traceability, and B2B supply chains in one integrated platform.',
    heroCtaPrimary: 'Explore Marketplace',
    heroCtaSecondary: 'Launch 3D Cake Studio',
    featuredCollection: 'Curated from verified artisan bakeries',
    featuredSub: 'Baked fresh every morning with full batch traceability and transparent pricing',
    exploreBakeries: 'Featured bakeries and production ateliers',
    viewAllProducts: 'Browse full catalog',
    addToCart: 'Add to cart',
    cartTitle: 'Your Bakery Bag',
    cartEmpty: 'Your bag is currently empty.',
    checkoutNow: 'Checkout Now',
    subtotal: 'Subtotal',
    deliveryFee: 'Cold-chain delivery',
    total: 'Total',
    cakeStudioTitle: 'BAKERA AI 3D Cake Studio',
    cakeStudioSubtitle: 'Configure shape, tiers, sponge, fillings, and live structural quotation',
    cakeRequestTitle: 'Multi-Bakery Custom Cake Quotation Hub',
    freshRescueTitle: 'BAKERA Fresh & Same-Day Food Rescue',
    wholesaleTitle: 'B2B Wholesale, Suppliers, OEM & Franchise',
    suppliersTitle: 'Ingredient Suppliers Directory & Wholesale RFQ',
    equipmentTitle: 'Bakery Machinery, Equipment Comparison & Maintenance',
    factoriesTitle: 'OEM / ODM Bakery Factories & Sample Approval',
    franchiseTitle: 'Bakery Franchise Opportunities & Branch Standards',
    recipeLibraryTitle: 'Standardized Artisan Recipe Library',
    journalTitle: 'Bakery Industry Journal & Editorial Insights',
    academyTitle: 'BAKERA Academy & Culinary Workshops',
    communityTitle: 'Artisan Community & Industry Network',
    toolsTitle: '40 Free Bakery Business Calculators',
    pricingTitle: 'Configurable BAKERA Subscription Plans',
    workspaceTitle: 'Bakery Business Workspace (ERP)',
    dashboardTitle: 'Overview',
    posTitle: 'Touch Counter Point of Sale (POS)',
    productionTitle: 'Smart Manufacturing & 12-Stage Production',
    recipesTitle: 'Versioned Recipes, Multi-Level BOM & Costing',
    inventoryTitle: 'Inventory Management, FEFO Lots & Procurement',
    qualityTitle: 'Food Safety, Quality Control & Food Passport',
    financeTitle: 'Finance, Cash Flow & Profitability',
    analyticsTitle: 'Business Intelligence & 16 Intelligence Engines',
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
    authRequiredTitle: 'Workspace Sign-In Required',
    authRequiredDesc: 'Sign in with your BAKERA account to access orders, inventory, manufacturing, and analytics.',
    errorUnauthorized: 'Authentication is required to perform this action.',
    errorForbidden: 'Your current role does not have permission for this action.',
    errorValidation: 'Please verify your input fields and try again.',
  },
  'zh-CN': {
    tagline: '烘焙行业的新纪元',
    navDiscover: '发现',
    navMarket: '烘焙市集',
    navMap: '门店地图',
    navCakeStudio: '3D 蛋糕设计',
    navTools: '40款工具',
    navWorkspace: '企业工作台',
    navSignIn: '登录',
    navSignOut: '退出',
    heroTitle: '面向全球烘焙产业的一体化操作系统',
    heroSubtitle:
      '在同一平台连接匠心烘焙坊、3D AI 蛋糕定制、收银 POS、智能制造、食品溯源护照与 B2B 供应链。',
    heroCtaPrimary: '浏览烘焙市集',
    heroCtaSecondary: '开启 3D 蛋糕设计',
    featuredCollection: '认证匠心烘焙坊精选',
    featuredSub: '每日清晨现烤，提供完整批次溯源与透明定价',
    exploreBakeries: '精选烘焙门店与工坊',
    viewAllProducts: '查看全部产品',
    addToCart: '加入购物袋',
    cartTitle: '您的购物袋',
    cartEmpty: '购物袋暂无商品。',
    checkoutNow: '立即结算',
    subtotal: '小计',
    deliveryFee: '冷链配送费',
    total: '应付总额',
    cakeStudioTitle: 'BAKERA AI 3D 蛋糕设计工坊',
    cakeStudioSubtitle: '实时配置蛋糕形状、层数、胚体、夹心与动态报价',
    cakeRequestTitle: '多门店定制蛋糕竞价需求大厅',
    freshRescueTitle: 'BAKERA Fresh 当日余量惜食计划',
    wholesaleTitle: 'B2B 批发、原料供应、OEM 与加盟',
    suppliersTitle: '烘焙原料供应商名录与批发询价 (RFQ)',
    equipmentTitle: '烘焙机械设备、参数对比与维护保养',
    factoriesTitle: 'OEM/ODM 烘焙代工厂与打样审批',
    franchiseTitle: '品牌加盟机会与门店运营标准',
    recipeLibraryTitle: '标准化烘焙配方资料库',
    journalTitle: '烘焙产业期刊与经营洞察',
    academyTitle: 'BAKERA 烘焙学院与线下工坊',
    communityTitle: '烘焙师社区与经验交流',
    toolsTitle: '40款免费烘焙经营计算工具',
    pricingTitle: 'BAKERA 订阅方案',
    workspaceTitle: '烘焙企业经营管理工作台 (ERP)',
    dashboardTitle: '经营总览',
    posTitle: '门店触控收银 (POS)',
    productionTitle: '智能制造与 12 道生产工序',
    recipesTitle: '配方版本、BOM 与成本核算',
    inventoryTitle: '库存管理、FEFO 效期与采购',
    qualityTitle: '食品安全、质检与二维码食品护照',
    financeTitle: '财务收支、现金流与盈利分析',
    analyticsTitle: '商业智能与 16 大智能引擎',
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
    authRequiredTitle: '需要登录企业工作台',
    authRequiredDesc: '请登录您的 BAKERA 账号以访问订单、库存、生产与商业分析数据。',
    errorUnauthorized: '请先登录后再执行此操作。',
    errorForbidden: '您当前的角色无权执行此操作。',
    errorValidation: '提交信息有误，请检查后重试。',
  },
  ja: {
    tagline: 'ベーカリー産業の新時代',
    navDiscover: '発見',
    navMarket: 'マーケット',
    navMap: 'マップ',
    navCakeStudio: '3D ケーキ設計',
    navTools: '40種のツール',
    navWorkspace: 'ワークスペース',
    navSignIn: 'ログイン',
    navSignOut: 'ログアウト',
    heroTitle: 'ベーカリー産業全体を統合する次世代オペレーティングシステム',
    heroSubtitle:
      '職人のベーカリー、3D AIカスタムケーキ、POSレジ、スマート製造管理、フードパスポート追跡、B2Bサプライチェーンを一つに統合します。',
    heroCtaPrimary: 'マーケットを見る',
    heroCtaSecondary: '3Dケーキ設計を開く',
    featuredCollection: '認定アルチザンベーカリーの厳選品',
    featuredSub: '毎朝焼き上げるフレッシュなパンと菓子をロット追跡付きでお届け',
    exploreBakeries: '注目のベーカリーと工房',
    viewAllProducts: 'すべての商品を見る',
    addToCart: 'カートに追加',
    cartTitle: 'ショッピングバッグ',
    cartEmpty: 'カートに商品は入っていません。',
    checkoutNow: 'お会計へ進む',
    subtotal: '小計',
    deliveryFee: '冷蔵配送料',
    total: '合計金額',
    cakeStudioTitle: 'BAKERA AI 3D ケーキスタジオ',
    cakeStudioSubtitle: '形状・段数・スポンジ・クリームを自在に構成し即時見積もり',
    cakeRequestTitle: 'カスタムケーキ一括見積もりマーケット',
    freshRescueTitle: 'BAKERA Fresh 当日フードレスキュー',
    wholesaleTitle: 'B2B卸売・資材調達・OEM・フランチャイズ',
    suppliersTitle: '製菓製パン資材サプライヤー＆卸売見積依頼 (RFQ)',
    equipmentTitle: 'ベーカリー機器比較・レンタル・保守管理',
    factoriesTitle: 'OEM/ODM製造工場＆サンプル承認',
    franchiseTitle: 'フランチャイズ加盟募集＆店舗基準管理',
    recipeLibraryTitle: '標準化アルチザンレシピライブラリ',
    journalTitle: 'ベーカリー業界ジャーナル＆経営コラム',
    academyTitle: 'BAKERA アカデミー＆ワークショップ',
    communityTitle: '職人コミュニティ＆交流広場',
    toolsTitle: 'ベーカリー経営のための無料40ツール',
    pricingTitle: 'BAKERA 料金プラン',
    workspaceTitle: 'ベーカリー統合業務ワークスペース (ERP)',
    dashboardTitle: '総合ダッシュボード',
    posTitle: '店舗タッチPOSレジ',
    productionTitle: 'スマート製造・12工程スケジュール',
    recipesTitle: 'レシピ管理・BOM・原価計算',
    inventoryTitle: '在庫管理・FEFOロット・発注',
    qualityTitle: '食品安全・品質検査・フードパスポート',
    financeTitle: '財務・キャッシュフロー・収益分析',
    analyticsTitle: 'BI分析＆16知能エンジン',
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
    authRequiredTitle: 'ワークスペースへのログインが必要です',
    authRequiredDesc: '注文・在庫・製造・分析データにアクセスするにはBAKERAアカウントでログインしてください。',
    errorUnauthorized: 'この操作を行うにはログインが必要です。',
    errorForbidden: '現在のロールにはこの操作の権限がありません。',
    errorValidation: '入力内容を確認してもう一度お試しください。',
  },
  ko: {
    tagline: '베이커리 산업의 새로운 시대',
    navDiscover: '둘러보기',
    navMarket: '마켓플레이스',
    navMap: '지도 탐색',
    navCakeStudio: '3D 케이크 설계',
    navTools: '40가지 도구',
    navWorkspace: '워크스페이스',
    navSignIn: '로그인',
    navSignOut: '로그아웃',
    heroTitle: '글로벌 베이커리 산업을 하나로 잇는 통합 운영 플랫폼',
    heroSubtitle:
      '아티장 베이커리 마켓, 3D AI 맞춤 케이크, 매장 POS, 스마트 제조, 푸드 패스포트 이력 추적, B2B 공급망을 단일 플랫폼에서 운영합니다.',
    heroCtaPrimary: '마켓 둘러보기',
    heroCtaSecondary: '3D 케이크 설계 열기',
    featuredCollection: '검증된 아티장 베이커리 큐레이션',
    featuredSub: '매일 아침 갓 구운 제품과 투명한 원산지·로트 추적 정보',
    exploreBakeries: '대표 베이커리 및 생산 아틀리에',
    viewAllProducts: '전체 상품 보기',
    addToCart: '장바구니 담기',
    cartTitle: '장바구니',
    cartEmpty: '장바구니가 비어 있습니다.',
    checkoutNow: '결제하기',
    subtotal: '소계',
    deliveryFee: '냉장 배송비',
    total: '총 결제금액',
    cakeStudioTitle: 'BAKERA AI 3D 케이크 스튜디오',
    cakeStudioSubtitle: '모양, 단수, 시트, 필링을 실시간 3D로 구성하고 견적을 확인하세요',
    cakeRequestTitle: '맞춤 케이크 다중 베이커리 견적 요청',
    freshRescueTitle: 'BAKERA Fresh 당일 마감 세이브',
    wholesaleTitle: 'B2B 도매, 원재료 공급사, OEM & 프랜차이즈',
    suppliersTitle: '원재료 공급사 디렉토리 및 도매 견적 (RFQ)',
    equipmentTitle: '제과제빵 장비 비교, 렌탈 및 유지보수',
    factoriesTitle: 'OEM/ODM 제빵 공장 및 샘플 승인',
    franchiseTitle: '프랜차이즈 가맹 안내 및 지점 표준 관리',
    recipeLibraryTitle: '표준화 아티장 레시피 라이브러리',
    journalTitle: '베이커리 산업 저널 및 운영 인사이트',
    academyTitle: 'BAKERA 아카데미 & 베이킹 워크숍',
    communityTitle: '베이커 커뮤니티 & 업계 네트워크',
    toolsTitle: '베이커리 창업을 위한 40가지 무료 계산기',
    pricingTitle: 'BAKERA 구독 요금제',
    workspaceTitle: '베이커리 통합 비즈니스 워크스페이스 (ERP)',
    dashboardTitle: '운영 개요',
    posTitle: '매장 터치 POS',
    productionTitle: '스마트 제조 & 12단계 생산 관리',
    recipesTitle: '레시피 버전 관리, BOM & 원가 계산',
    inventoryTitle: '재고 관리, FEFO 로트 & 발주',
    qualityTitle: '식품 안전, 품질검사 & QR 푸드 패스포트',
    financeTitle: '재무, 현금흐름 & 수익성 분석',
    analyticsTitle: '비즈니스 인텔리전스 & 16대 지능 엔진',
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
    authRequiredTitle: '워크스페이스 로그인 필요',
    authRequiredDesc: '주문, 재고, 생산 및 분석 데이터에 접근하려면 BAKERA 계정으로 로그인하세요.',
    errorUnauthorized: '이 작업을 수행하려면 로그인이 필요합니다.',
    errorForbidden: '현재 역할에는 이 작업을 수행할 권한이 없습니다.',
    errorValidation: '입력한 정보를 확인한 후 다시 시도해 주세요.',
  },
  es: {
    tagline: 'Una nueva era de la panadería',
    navDiscover: 'Descubrir',
    navMarket: 'Mercado',
    navMap: 'Mapa GEO',
    navCakeStudio: 'Diseño 3D',
    navTools: '40 Herramientas',
    navWorkspace: 'Espacio de trabajo',
    navSignIn: 'Iniciar sesión',
    navSignOut: 'Cerrar sesión',
    heroTitle: 'El sistema operativo unificado para la industria global de la panadería',
    heroSubtitle:
      'Conectamos panaderías artesanales, diseño de pasteles 3D con IA, punto de venta táctil, manufactura inteligente, trazabilidad Food Passport y cadenas de suministro B2B en una sola plataforma.',
    heroCtaPrimary: 'Explorar mercado',
    heroCtaSecondary: 'Abrir Diseño 3D',
    featuredCollection: 'Selección de panaderías artesanales verificadas',
    featuredSub: 'Horneado cada mañana con trazabilidad completa por lote y precios transparentes',
    exploreBakeries: 'Panaderías y obradores destacados',
    viewAllProducts: 'Ver catálogo completo',
    addToCart: 'Añadir a la bolsa',
    cartTitle: 'Tu bolsa de panadería',
    cartEmpty: 'Tu bolsa está vacía en este momento.',
    checkoutNow: 'Finalizar compra',
    subtotal: 'Subtotal',
    deliveryFee: 'Envío refrigerado',
    total: 'Total',
    cakeStudioTitle: 'BAKERA Estudio de Pasteles 3D con IA',
    cakeStudioSubtitle: 'Configura forma, pisos, bizcocho, rellenos y cotización estructural en tiempo real',
    cakeRequestTitle: 'Mercado de cotizaciones para pasteles personalizados',
    freshRescueTitle: 'BAKERA Fresh y rescate diario de alimentos',
    wholesaleTitle: 'Comercio B2B, proveedores, OEM y franquicias',
    suppliersTitle: 'Directorio de proveedores de ingredientes y solicitudes RFQ',
    equipmentTitle: 'Maquinaria de panadería, comparación y mantenimiento',
    factoriesTitle: 'Fábricas OEM / ODM y aprobación de muestras',
    franchiseTitle: 'Oportunidades de franquicia y estándares de sucursal',
    recipeLibraryTitle: 'Biblioteca de recetas artesanales estandarizadas',
    journalTitle: 'Revista de la industria panadera y análisis editorial',
    academyTitle: 'Academia BAKERA y talleres prácticos',
    communityTitle: 'Comunidad de panaderos y red profesional',
    toolsTitle: '40 calculadoras gratuitas para negocios de panadería',
    pricingTitle: 'Planes configurables de suscripción BAKERA',
    workspaceTitle: 'Espacio de trabajo empresarial (ERP)',
    dashboardTitle: 'Resumen general',
    posTitle: 'Punto de venta táctil (POS)',
    productionTitle: 'Manufactura inteligente y 12 etapas de producción',
    recipesTitle: 'Recetas versionadas, lista de materiales (BOM) y costos',
    inventoryTitle: 'Gestión de inventario, lotes FEFO y compras',
    qualityTitle: 'Inocuidad alimentaria, control de calidad y Food Passport',
    financeTitle: 'Finanzas, flujo de caja y rentabilidad',
    analyticsTitle: 'Inteligencia de negocios y 16 motores inteligentes',
    adminTitle: 'Administración de plataforma y registros de auditoría',
    copilotTitle: 'Copiloto empresarial BAKERA AI',
    copilotPlaceholder: 'Pregunta sobre márgenes de recetas, capacidad de hornos o inventario FEFO...',
    copilotSend: 'Enviar',
    demoPaymentLabel: 'Pago en modo demostración — no se realiza ningún cobro real',
    searchPlaceholder: 'Buscar pasteles, masa madre, croissants o panaderías...',
    filterAll: 'Todos',
    inStock: 'Disponible',
    sameDayReady: 'Entrega el mismo día',
    loading: 'Cargando datos...',
    saveChanges: 'Guardar cambios',
    reset: 'Restablecer',
    exportSummary: 'Copiar informe',
    authRequiredTitle: 'Inicio de sesión requerido',
    authRequiredDesc: 'Inicia sesión con tu cuenta BAKERA para acceder a pedidos, inventario, producción y analítica.',
    errorUnauthorized: 'Se requiere autenticación para realizar esta acción.',
    errorForbidden: 'Tu rol actual no tiene permiso para ejecutar esta acción.',
    errorValidation: 'Revisa los datos ingresados e inténtalo de nuevo.',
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
            : locale === 'ko'
              ? 'ko-KR'
              : 'es-ES';
  return `${new Intl.NumberFormat(intlLocale).format(Math.round(amount))} ₫`;
}

export function findMissingTranslations(): Array<{ locale: SupportedLocale; key: string }> {
  const baseKeys = Object.keys(TRANSLATIONS.vi) as Array<keyof TranslationDictionary>;
  const missing: Array<{ locale: SupportedLocale; key: string }> = [];
  for (const locale of SUPPORTED_LOCALES) {
    const dict = TRANSLATIONS[locale];
    if (!dict) {
      missing.push({ locale, key: '*' });
      continue;
    }
    for (const key of baseKeys) {
      if (!dict[key] || dict[key].trim() === '') {
        missing.push({ locale, key });
      }
    }
  }
  return missing;
}

const DISALLOWED_VI_ENGLISH_TERMS = [
  'Cake Studio 3D',
  'Dashboard',
  'Workspace',
  'Checkout',
  'Inventory',
  'Manufacturing',
];

export function findTerminologyViolationsInVi(): Array<{ key: string; term: string }> {
  const violations: Array<{ key: string; term: string }> = [];
  for (const [key, val] of Object.entries(TRANSLATIONS.vi)) {
    for (const term of DISALLOWED_VI_ENGLISH_TERMS) {
      if (val.includes(term)) {
        violations.push({ key, term });
      }
    }
  }
  return violations;
}
