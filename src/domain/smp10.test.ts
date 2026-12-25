import { describe, expect, it } from 'vitest';
import {
  buildCapabilities,
  CACHE_VERSION,
  DEFAULT_EXPERIENCE_CAPABILITIES,
  resolveOperatingMode,
} from './modeEngine.ts';
import { resolveExperienceMode } from './experienceConfig.ts';

describe('SMP10 Mode Resolver & Unified Capability Engine', () => {
  it('defaults safely to EXPERIENCE mode with DEMO_CATALOG and EXPERIENCE_DEMO checkout enabled', () => {
    const res = resolveOperatingMode({});
    expect(res.operatingMode).toBe('EXPERIENCE');
    expect(res.sourceVar).toBe('DEFAULT_EXPERIENCE');
    expect(res.configConflict).toBe(false);
    expect(res.isDemoEnvironment).toBe(true);

    const caps = buildCapabilities({
      env: {},
      databaseConfigured: false,
      databaseHealthy: false,
      paymentConfigured: false,
    });
    expect(caps.operatingMode).toBe('EXPERIENCE');
    expect(caps.dataSource).toBe('DEMO_CATALOG');
    expect(caps.transactionMode).toBe('EXPERIENCE_DEMO');
    expect(caps.canAddToCart).toBe(true);
    expect(caps.canCheckout).toBe(true);
    expect(caps.canCreateDemoOrder).toBe(true);
    expect(caps.canCreateProductionOrder).toBe(false);
    expect(caps.canAcceptRealPayment).toBe(false);
    expect(caps.checkoutDisabled).toBe(false);
    expect(caps.readOnlyReason).toBeNull();
    expect(caps.bannerMessageVi).toContain('Chế độ trải nghiệm đầy đủ');
    expect(caps.bannerMessageVi).not.toContain('chỉ đọc');
    expect(caps.cacheVersion).toBe(CACHE_VERSION);
  });

  it('never enables real payment in EXPERIENCE mode even if DB and payment secrets exist', () => {
    const caps = buildCapabilities({
      env: { BAKERA_MODE: 'EXPERIENCE' },
      databaseConfigured: true,
      databaseHealthy: true,
      paymentConfigured: true,
    });
    expect(caps.operatingMode).toBe('EXPERIENCE');
    expect(caps.dataSource).toBe('DATABASE');
    expect(caps.transactionMode).toBe('EXPERIENCE_DEMO');
    expect(caps.canAcceptRealPayment).toBe(false);
    expect(caps.canCreateDemoOrder).toBe(true);
    expect(caps.canCreateProductionOrder).toBe(false);
    expect(caps.checkoutDisabled).toBe(false);
  });

  it('locks checkout into READ_ONLY_FALLBACK when PRODUCTION lacks PostgreSQL (no silent demo fallback)', () => {
    const caps = buildCapabilities({
      env: { BAKERA_MODE: 'PRODUCTION' },
      databaseConfigured: false,
      databaseHealthy: false,
      paymentConfigured: true,
    });
    expect(caps.operatingMode).toBe('PRODUCTION');
    expect(caps.transactionMode).toBe('READ_ONLY_FALLBACK');
    expect(caps.canAddToCart).toBe(false);
    expect(caps.canCheckout).toBe(false);
    expect(caps.canCreateDemoOrder).toBe(false);
    expect(caps.canCreateProductionOrder).toBe(false);
    expect(caps.canAcceptRealPayment).toBe(false);
    expect(caps.checkoutDisabled).toBe(true);
    expect(caps.readOnlyReason).toContain('PostgreSQL production');
  });

  it('locks checkout into READ_ONLY_FALLBACK when PRODUCTION database outage occurs', () => {
    const caps = buildCapabilities({
      env: { BAKERA_MODE: 'PRODUCTION' },
      databaseConfigured: true,
      databaseHealthy: false,
      paymentConfigured: true,
    });
    expect(caps.transactionMode).toBe('READ_ONLY_FALLBACK');
    expect(caps.canCreateDemoOrder).toBe(false);
    expect(caps.canAcceptRealPayment).toBe(false);
    expect(caps.checkoutDisabled).toBe(true);
    expect(caps.readOnlyReason).toContain('gián đoạn');
  });

  it('enables PRODUCTION_LIVE orders and real payment only when DB healthy and payment configured', () => {
    const caps = buildCapabilities({
      env: { BAKERA_MODE: 'PRODUCTION' },
      databaseConfigured: true,
      databaseHealthy: true,
      paymentConfigured: true,
    });
    expect(caps.operatingMode).toBe('PRODUCTION');
    expect(caps.dataSource).toBe('DATABASE');
    expect(caps.transactionMode).toBe('PRODUCTION_LIVE');
    expect(caps.canCreateProductionOrder).toBe(true);
    expect(caps.canAcceptRealPayment).toBe(true);
    expect(caps.canCreateDemoOrder).toBe(false);
    expect(caps.canSimulatePayment).toBe(false);
    expect(caps.checkoutDisabled).toBe(false);
    expect(caps.bannerMessageVi).toBe('');
  });

  it('detects conflicting EXPERIENCE + PRODUCTION env vars and fails safe to READ_ONLY_FALLBACK', () => {
    const res = resolveOperatingMode({
      BAKERA_MODE: 'EXPERIENCE',
      COMMERCIAL_PRODUCTION: 'true',
    });
    expect(res.configConflict).toBe(true);
    expect(res.operatingMode).toBe('PRODUCTION');
    expect(res.conflictReason).toContain('mâu thuẫn');

    const caps = buildCapabilities({
      env: { BAKERA_MODE: 'EXPERIENCE', COMMERCIAL_PRODUCTION: 'true' },
      databaseConfigured: true,
      databaseHealthy: true,
      paymentConfigured: true,
    });
    expect(caps.configConflict).toBe(true);
    expect(caps.transactionMode).toBe('READ_ONLY_FALLBACK');
    expect(caps.canAcceptRealPayment).toBe(false);
    expect(caps.canCreateDemoOrder).toBe(false);
    expect(caps.checkoutDisabled).toBe(true);
  });

  it('supports STAGING sandbox cleanly with or without staging DB', () => {
    const withDb = buildCapabilities({
      env: { BAKERA_MODE: 'STAGING' },
      databaseConfigured: true,
      databaseHealthy: true,
      paymentConfigured: false,
    });
    expect(withDb.operatingMode).toBe('STAGING');
    expect(withDb.transactionMode).toBe('STAGING_SANDBOX');
    expect(withDb.canSimulatePayment).toBe(true);
    expect(withDb.canAcceptRealPayment).toBe(false);
    expect(withDb.checkoutDisabled).toBe(false);

    const withoutDb = buildCapabilities({
      env: { BAKERA_MODE: 'STAGING' },
      databaseConfigured: false,
      databaseHealthy: false,
    });
    expect(withoutDb.transactionMode).toBe('EXPERIENCE_DEMO');
    expect(withoutDb.canCreateDemoOrder).toBe(true);
    expect(withoutDb.checkoutDisabled).toBe(false);
  });

  it('preserves legacy env compatibility through the single shim', () => {
    expect(resolveOperatingMode({ COMMERCIAL_PRODUCTION: 'true' }).operatingMode).toBe('PRODUCTION');
    expect(resolveOperatingMode({ BAKERA_EXPERIENCE_MODE: 'true' }).operatingMode).toBe('EXPERIENCE');
    expect(resolveExperienceMode({ COMMERCIAL_PRODUCTION: 'true' })).toBe('PRODUCTION');
    expect(resolveExperienceMode({ BAKERA_EXPERIENCE_MODE: 'true' })).toBe('EXPERIENCE');
    expect(DEFAULT_EXPERIENCE_CAPABILITIES.checkoutDisabled).toBe(false);
    expect(DEFAULT_EXPERIENCE_CAPABILITIES.canCreateDemoOrder).toBe(true);
  });
});
