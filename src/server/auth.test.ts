import http from 'http';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { createApp } from './app.ts';
import { computePayosSignature, verifyPayosWebhookSignature } from './payos.ts';
import { renderEmailSubject, sendTransactionalEmail } from './email.ts';
import { canAccessOrganizationResource, canAssignOwnRole, isDemoModeEnabled, type AuthRequest } from '../middleware/auth.ts';
import { getDatabaseConfigSummary } from '../db/index.ts';
import { SUPPORTED_LOCALES } from '../domain/i18n.ts';

let server: http.Server;
let baseUrl = '';

async function reqJson(
  path: string,
  options: { method?: string; headers?: Record<string, string>; body?: unknown } = {},
) {
  const res = await fetch(`${baseUrl}${path}`, {
    method: options.method ?? 'GET',
    headers: {
      ...(options.body !== undefined ? { 'Content-Type': 'application/json' } : {}),
      ...(options.headers ?? {}),
    },
    body: options.body !== undefined ? JSON.stringify(options.body) : undefined,
  });
  const text = await res.text();
  let json: Record<string, unknown> = {};
  try {
    json = text ? JSON.parse(text) : {};
  } catch {
    json = { raw: text };
  }
  return { status: res.status, json };
}

describe('BAKERA API Security, RBAC, Tenant Isolation, PayOS & Resend Adapters', () => {
  beforeAll(async () => {
    const app = createApp();
    await new Promise<void>((resolve) => {
      server = app.listen(0, '127.0.0.1', () => {
        const addr = server.address();
        if (addr && typeof addr === 'object') {
          baseUrl = `http://127.0.0.1:${addr.port}`;
        }
        resolve();
      });
    });
  });

  afterAll(async () => {
    await new Promise<void>((resolve) => server.close(() => resolve()));
  });

  it('blocks unauthenticated access (401) to all sensitive business endpoints', async () => {
    const protectedEndpoints = [
      '/api/orders',
      '/api/inventory',
      '/api/recipes',
      '/api/manufacturing',
      '/api/pos/shifts',
      '/api/analytics/overview',
      '/api/food-passports',
      '/api/admin/overview',
    ];

    for (const endpoint of protectedEndpoints) {
      const res = await reqJson(endpoint);
      expect(res.status, `Expected 401 on ${endpoint}`).toBe(401);
    }
  });

  it('rejects unauthenticated mutations (401) on inventory, orders, recipes, POS, recalls, and org registration', async () => {
    const mutations = [
      { method: 'PATCH', path: '/api/orders/1/transition', body: { status: 'confirmed' } },
      { method: 'POST', path: '/api/inventory/adjust', body: { lotId: 1, quantityDelta: -1, movementType: 'adjustment', reason: 'test' } },
      { method: 'POST', path: '/api/recipes', body: { name: 'Unauthorized Recipe', yieldQty: 10, ingredients: [{ name: 'Flour', quantity: 500, unit: 'g', unitCostVnd: 40 }] } },
      { method: 'PATCH', path: '/api/manufacturing/1/stage', body: { stage: 'baking' } },
      { method: 'POST', path: '/api/pos/shifts/open', body: { openingCashVnd: 1000000 } },
      { method: 'POST', path: '/api/food-passports/1/recall', body: { action: 'open', reason: 'test' } },
      { method: 'POST', path: '/api/organizations/register', body: { name: 'Test Bakery', businessType: 'bakery', city: 'HCMC' } },
      { method: 'PATCH', path: '/api/me/preferences', body: { activeRole: 'super_administrator' } },
    ];

    for (const m of mutations) {
      const res = await reqJson(m.path, { method: m.method, body: m.body });
      expect(res.status, `Expected 401 on ${m.method} ${m.path}`).toBe(401);
    }
  });

  it('ignores x-bakera-demo-role when DEMO_MODE is not enabled or in production', async () => {
    const prevDemo = process.env.DEMO_MODE;
    const prevEnv = process.env.NODE_ENV;
    try {
      process.env.DEMO_MODE = 'false';
      process.env.NODE_ENV = 'development';
      expect(isDemoModeEnabled()).toBe(false);

      const res = await reqJson('/api/orders', {
        headers: { 'x-bakera-demo-role': 'super_administrator' },
      });
      expect(res.status).toBe(401);

      process.env.DEMO_MODE = 'true';
      process.env.NODE_ENV = 'production';
      expect(isDemoModeEnabled()).toBe(false);
    } finally {
      process.env.DEMO_MODE = prevDemo;
      process.env.NODE_ENV = prevEnv;
    }
  });

  it('prevents self-escalation via canAssignOwnRole and enforces cross-tenant isolation', () => {
    expect(canAssignOwnRole('super_administrator', [], false)).toBe(false);
    expect(canAssignOwnRole('bakery_owner', [], false)).toBe(false);
    expect(canAssignOwnRole('consumer', [], false)).toBe(true);
    expect(
      canAssignOwnRole(
        'bakery_owner',
        [{ organizationId: 5, role: 'bakery_owner', branchName: 'Main', status: 'active' }],
        false,
      ),
    ).toBe(true);

    // Tenant isolation check
    const tenantReq = {
      activeRole: 'bakery_owner',
      memberships: [{ organizationId: 2, role: 'bakery_owner', branchName: 'Main', status: 'active' }],
    } as unknown as AuthRequest;
    expect(canAccessOrganizationResource(tenantReq, 2)).toBe(true);
    expect(canAccessOrganizationResource(tenantReq, 99)).toBe(false);
  });

  it('enforces PayOS canonical HMAC-SHA256 webhook signature verification and rejects invalid signatures (401)', async () => {
    const checksumKey = 'test_payos_checksum_secret_key_12345';
    const data = {
      amount: 185000,
      code: '00',
      desc: 'success',
      orderCode: 900001,
      reference: 'FT261224001',
    };
    const validSig = computePayosSignature(data, checksumKey);
    expect(verifyPayosWebhookSignature(data, validSig, checksumKey)).toBe(true);
    expect(verifyPayosWebhookSignature(data, '0'.repeat(64), checksumKey)).toBe(false);

    const prevKey = process.env.PAYOS_CHECKSUM_KEY;
    try {
      process.env.PAYOS_CHECKSUM_KEY = checksumKey;
      const badRes = await reqJson('/api/payments/payos/webhook', {
        method: 'POST',
        body: { data, signature: 'f'.repeat(64) },
      });
      expect(badRes.status).toBe(401);
    } finally {
      process.env.PAYOS_CHECKSUM_KEY = prevKey;
    }
  });

  it('renders transactional email subjects in all 6 languages and blocks outbound emails in non-production demo mode', async () => {
    for (const locale of SUPPORTED_LOCALES) {
      const subject = renderEmailSubject('order_confirmation', locale);
      expect(subject).toContain('BAKERA');
      expect(subject.length).toBeGreaterThan(10);
    }

    const record = await sendTransactionalEmail({
      to: 'qa@bakera.vn',
      template: 'order_confirmation',
      locale: 'es',
      summaryLine: 'Pedido #BKR-2026-TEST confirmado (245.000 ₫).',
    });
    expect(record.status).toBe('blocked_demo_mode');
    expect(record.locale).toBe('es');
  });

  it('reports hardened PostgreSQL pool configuration including explicit SQL_PORT', () => {
    const summary = getDatabaseConfigSummary();
    expect(['structured_sql', 'database_url']).toContain(summary.mode);
    expect(typeof summary.port).toBe('number');
    expect(summary.port).toBeGreaterThan(0);
    expect(summary.maxPoolSize).toBeGreaterThan(0);
  });

  it('keeps /api/health accessible (200) and /api/me strictly protected (401) for unauthenticated requests', async () => {
    const health = await reqJson('/api/health');
    expect(health.status).toBe(200);
    expect(health.json.intelligenceEnginesCount).toBe(16);

    const me = await reqJson('/api/me');
    expect(me.status).toBe(401);
  });
});
