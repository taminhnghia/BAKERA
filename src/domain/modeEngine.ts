/**
 * BAKERA Single Source of Truth — Mode Resolver & Unified Capability Engine (SMP10 / V1.2.1)
 *
 * Strictly separates:
 * - Operating Mode: EXPERIENCE | STAGING | PRODUCTION (primary env: BAKERA_MODE)
 * - Data Source: DEMO_CATALOG | DATABASE | PUBLIC_DIRECTORY
 * - Transaction Mode: EXPERIENCE_DEMO | READ_ONLY_FALLBACK | STAGING_SANDBOX | PRODUCTION_LIVE
 *
 * Security invariants:
 * - isDemoFallback NEVER implies read-only inside EXPERIENCE mode.
 * - Real charges (canAcceptRealPayment) are STRICTLY impossible in EXPERIENCE mode.
 * - Production DB failure enters READ_ONLY_FALLBACK (never silently routes real orders to demo).
 * - Conflicting environment variables disable real transactions safely and expose conflictReason.
 */

export type OperatingMode = 'EXPERIENCE' | 'STAGING' | 'PRODUCTION';
export type DataSourceMode = 'DEMO_CATALOG' | 'DATABASE' | 'PUBLIC_DIRECTORY';
export type TransactionMode =
  | 'EXPERIENCE_DEMO'
  | 'READ_ONLY_FALLBACK'
  | 'STAGING_SANDBOX'
  | 'PRODUCTION_LIVE';

export const CACHE_VERSION = 'bakera-v1.2.1-smp10';

export interface ModeResolution {
  operatingMode: OperatingMode;
  sourceVar: 'BAKERA_MODE' | 'EXPERIENCE_MODE' | 'BAKERA_EXPERIENCE_MODE' | 'COMMERCIAL_PRODUCTION' | 'DEFAULT_EXPERIENCE';
  configConflict: boolean;
  conflictReason: string | null;
  isDemoEnvironment: boolean;
}

export interface BakeraCapabilities {
  operatingMode: OperatingMode;
  dataSource: DataSourceMode;
  transactionMode: TransactionMode;
  canBrowse: boolean;
  canAddToCart: boolean;
  canCheckout: boolean;
  canSimulatePayment: boolean;
  canAcceptRealPayment: boolean;
  canCreateDemoOrder: boolean;
  canCreateProductionOrder: boolean;
  canCustomizeProduct: boolean;
  canBookService: boolean;
  canSubscribe: boolean;
  canAccessWorkspace: boolean;
  /** Convenience derived flag — NEVER derived solely from isDemoFallback! */
  checkoutDisabled: boolean;
  readOnlyReason: string | null;
  configConflict: boolean;
  conflictReason: string | null;
  bannerMessageVi: string;
  deploymentVersion: string;
  cacheVersion: string;
  deploymentId: string;
}

/**
 * Resolves the single authoritative OperatingMode from environment variables.
 * Supports legacy vars through this single compatibility shim only.
 */
export function resolveOperatingMode(env: Record<string, string | undefined>): ModeResolution {
  const primary = (env.BAKERA_MODE || '').trim().toUpperCase();
  const legacyMode = (env.EXPERIENCE_MODE || '').trim().toUpperCase();
  const legacyExpFlag = (env.BAKERA_EXPERIENCE_MODE || '').trim().toLowerCase() === 'true';
  const legacyProdFlag = (env.COMMERCIAL_PRODUCTION || '').trim().toLowerCase() === 'true';

  // Detect explicit conflict between demo flags and commercial production flag
  const wantsDemo = primary === 'EXPERIENCE' || legacyMode === 'EXPERIENCE' || legacyExpFlag;
  const wantsProd = primary === 'PRODUCTION' || legacyMode === 'PRODUCTION' || legacyProdFlag;
  const configConflict = wantsDemo && wantsProd;

  if (configConflict) {
    return {
      operatingMode: 'PRODUCTION', // Fail-safe toward restricting demo mutations on conflict
      sourceVar: primary ? 'BAKERA_MODE' : 'COMMERCIAL_PRODUCTION',
      configConflict: true,
      conflictReason:
        'Phát hiện mâu thuẫn cấu hình môi trường (vừa bật chế độ EXPERIENCE vừa bật PRODUCTION). Hệ thống tạm khóa giao dịch thật để bảo đảm an toàn.',
      isDemoEnvironment: false,
    };
  }

  if (primary === 'PRODUCTION') {
    return {
      operatingMode: 'PRODUCTION',
      sourceVar: 'BAKERA_MODE',
      configConflict: false,
      conflictReason: null,
      isDemoEnvironment: false,
    };
  }
  if (primary === 'STAGING') {
    return {
      operatingMode: 'STAGING',
      sourceVar: 'BAKERA_MODE',
      configConflict: false,
      conflictReason: null,
      isDemoEnvironment: false,
    };
  }
  if (primary === 'EXPERIENCE') {
    return {
      operatingMode: 'EXPERIENCE',
      sourceVar: 'BAKERA_MODE',
      configConflict: false,
      conflictReason: null,
      isDemoEnvironment: true,
    };
  }

  // Legacy compatibility shim
  if (legacyProdFlag || legacyMode === 'PRODUCTION') {
    return {
      operatingMode: 'PRODUCTION',
      sourceVar: legacyProdFlag ? 'COMMERCIAL_PRODUCTION' : 'EXPERIENCE_MODE',
      configConflict: false,
      conflictReason: null,
      isDemoEnvironment: false,
    };
  }
  if (legacyMode === 'STAGING') {
    return {
      operatingMode: 'STAGING',
      sourceVar: 'EXPERIENCE_MODE',
      configConflict: false,
      conflictReason: null,
      isDemoEnvironment: false,
    };
  }
  if (legacyExpFlag || legacyMode === 'EXPERIENCE') {
    return {
      operatingMode: 'EXPERIENCE',
      sourceVar: legacyExpFlag ? 'BAKERA_EXPERIENCE_MODE' : 'EXPERIENCE_MODE',
      configConflict: false,
      conflictReason: null,
      isDemoEnvironment: true,
    };
  }

  return {
    operatingMode: 'EXPERIENCE',
    sourceVar: 'DEFAULT_EXPERIENCE',
    configConflict: false,
    conflictReason: null,
    isDemoEnvironment: true,
  };
}

export interface BuildCapabilitiesInput {
  env: Record<string, string | undefined>;
  databaseConfigured: boolean;
  databaseHealthy?: boolean;
  paymentConfigured?: boolean;
  demoAdapterAvailable?: boolean;
  deploymentVersion?: string;
}

export function buildCapabilities(input: BuildCapabilitiesInput): BakeraCapabilities {
  const resolution = resolveOperatingMode(input.env);
  const dbHealthy = input.databaseHealthy ?? input.databaseConfigured;
  const demoAdapterAvailable = input.demoAdapterAvailable ?? true;
  const paymentConfigured = input.paymentConfigured ?? false;
  const deploymentVersion = input.deploymentVersion || '1.2.1';
  const deploymentId =
    input.env.VERCEL_GIT_COMMIT_SHA?.slice(0, 8) ||
    input.env.VERCEL_DEPLOYMENT_ID?.slice(0, 12) ||
    'local-dev';

  let dataSource: DataSourceMode = 'DEMO_CATALOG';
  let transactionMode: TransactionMode = 'EXPERIENCE_DEMO';
  let readOnlyReason: string | null = null;

  if (resolution.configConflict) {
    dataSource = input.databaseConfigured && dbHealthy ? 'DATABASE' : 'DEMO_CATALOG';
    transactionMode = 'READ_ONLY_FALLBACK';
    readOnlyReason = resolution.conflictReason;
  } else if (resolution.operatingMode === 'EXPERIENCE') {
    // In EXPERIENCE mode, missing PostgreSQL NEVER forces read-only!
    dataSource = input.databaseConfigured && dbHealthy ? 'DATABASE' : 'DEMO_CATALOG';
    if (demoAdapterAvailable) {
      transactionMode = 'EXPERIENCE_DEMO';
    } else {
      transactionMode = 'READ_ONLY_FALLBACK';
      readOnlyReason = 'Demo Transaction Adapter tạm thời chưa sẵn sàng.';
    }
  } else if (resolution.operatingMode === 'STAGING') {
    if (input.databaseConfigured && dbHealthy) {
      dataSource = 'DATABASE';
      transactionMode = 'STAGING_SANDBOX';
    } else if (demoAdapterAvailable) {
      dataSource = 'DEMO_CATALOG';
      transactionMode = 'EXPERIENCE_DEMO';
    } else {
      dataSource = 'DEMO_CATALOG';
      transactionMode = 'READ_ONLY_FALLBACK';
      readOnlyReason = 'Chưa có cơ sở dữ liệu staging hoạt động.';
    }
  } else {
    // PRODUCTION: NEVER fall back to demo transactions when DB fails!
    if (input.databaseConfigured && dbHealthy) {
      dataSource = 'DATABASE';
      transactionMode = 'PRODUCTION_LIVE';
    } else {
      dataSource = 'DEMO_CATALOG';
      transactionMode = 'READ_ONLY_FALLBACK';
      readOnlyReason = !input.databaseConfigured
        ? 'Cơ sở dữ liệu PostgreSQL production chưa được cấu hình. Không thể tạo đơn thật.'
        : 'Kết nối PostgreSQL production đang gián đoạn. Hệ thống tạm dừng nhận đơn để bảo toàn dữ liệu.';
    }
  }

  const isReadOnly = transactionMode === 'READ_ONLY_FALLBACK';
  const canCreateDemoOrder = transactionMode === 'EXPERIENCE_DEMO';
  const canCreateProductionOrder = transactionMode === 'PRODUCTION_LIVE';
  const canAcceptRealPayment = transactionMode === 'PRODUCTION_LIVE' && paymentConfigured;
  const canSimulatePayment = transactionMode === 'EXPERIENCE_DEMO' || transactionMode === 'STAGING_SANDBOX';
  const canAddToCart = !isReadOnly;
  const canCheckout = !isReadOnly;

  const bannerMessageVi =
    transactionMode === 'EXPERIENCE_DEMO'
      ? 'BAKERA – Chế độ trải nghiệm đầy đủ. Bạn có thể lựa chọn sản phẩm, thiết kế bánh, thêm giỏ hàng và đặt đơn mô phỏng. Không phát sinh thanh toán thật.'
      : transactionMode === 'STAGING_SANDBOX'
        ? 'BAKERA – Môi trường kiểm thử Staging Sandbox. Đơn hàng và thanh toán chạy trên sandbox.'
        : transactionMode === 'READ_ONLY_FALLBACK'
          ? readOnlyReason || 'Hệ thống tạm thời chuyển sang chế độ chỉ xem để bảo toàn dữ liệu.'
          : '';

  return {
    operatingMode: resolution.operatingMode,
    dataSource,
    transactionMode,
    canBrowse: true,
    canAddToCart,
    canCheckout,
    canSimulatePayment,
    canAcceptRealPayment,
    canCreateDemoOrder,
    canCreateProductionOrder,
    canCustomizeProduct: !isReadOnly,
    canBookService: !isReadOnly,
    canSubscribe: !isReadOnly,
    canAccessWorkspace: true,
    checkoutDisabled: !canCheckout,
    readOnlyReason,
    configConflict: resolution.configConflict,
    conflictReason: resolution.conflictReason,
    bannerMessageVi,
    deploymentVersion,
    cacheVersion: CACHE_VERSION,
    deploymentId,
  };
}

/** Default client bootstrap capabilities prior to /api/capabilities round-trip. */
export const DEFAULT_EXPERIENCE_CAPABILITIES: BakeraCapabilities = buildCapabilities({
  env: { BAKERA_MODE: 'EXPERIENCE' },
  databaseConfigured: false,
  databaseHealthy: false,
  paymentConfigured: false,
  demoAdapterAvailable: true,
  deploymentVersion: '1.2.1',
});
