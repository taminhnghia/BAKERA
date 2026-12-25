import crypto from 'node:crypto';
import { describe, expect, it } from 'vitest';
import {
  MARKETPLACE_CATEGORIES,
  PRODUCT_TAXONOMY,
  SERVICE_DEFINITIONS,
  VIETNAM_PROVINCES_34,
} from './taxonomy.ts';
import { getDemoFallbackCatalog, normalizeSearchText } from './demoCatalog.ts';
import {
  B2B_ORDER_TRANSITIONS,
  canTransition,
  CONSUMER_ORDER_TRANSITIONS,
  CUSTOM_CAKE_TRANSITIONS,
  SERVICE_BOOKING_TRANSITIONS,
} from './transactionStates.ts';
import {
  CAKE_SHAPE_PRESETS,
  deriveDietaryAndAllergens,
  PIPING_PRESETS,
  validateCakeStructure,
} from './cakeStudioEngine.ts';
import { verifyFirebaseIdToken } from '../lib/firebase-admin.ts';

function toBase64Url(input: Buffer | string): string {
  return Buffer.from(input)
    .toString('base64')
    .replace(/=/g, '')
    .replace(/\+/g, '-')
    .replace(/\//g, '_');
}

function signTestJwt(
  privateKey: crypto.KeyObject,
  header: Record<string, unknown>,
  payload: Record<string, unknown>,
): string {
  const h = toBase64Url(JSON.stringify(header));
  const p = toBase64Url(JSON.stringify(payload));
  const signer = crypto.createSign('RSA-SHA256');
  signer.update(`${h}.${p}`);
  signer.end();
  const sig = signer.sign(privateKey);
  return `${h}.${p}.${toBase64Url(sig)}`;
}

describe('SMP04.1 / SMP04 Ecosystem Data & Taxonomy Integrity', () => {
  it('provides 19 real marketplace categories plus "all"', () => {
    expect(MARKETPLACE_CATEGORIES.length).toBe(20);
    expect(MARKETPLACE_CATEGORIES[0].id).toBe('all');
  });

  it('contains at least 500 product taxonomy records across 13 families', () => {
    expect(PRODUCT_TAXONOMY.length).toBeGreaterThanOrEqual(500);
    const families = new Set(PRODUCT_TAXONOMY.map((t) => t.family));
    expect(families.size).toBe(13);
  });

  it('contains at least 100 service definitions across 27 types', () => {
    expect(SERVICE_DEFINITIONS.length).toBeGreaterThanOrEqual(100);
    const types = new Set(SERVICE_DEFINITIONS.map((s) => s.type));
    expect(types.size).toBe(27);
  });

  it('models exactly 34 Vietnamese provincial-level administrative units', () => {
    expect(VIETNAM_PROVINCES_34.length).toBe(34);
    const codes = new Set(VIETNAM_PROVINCES_34.map((p) => p.code));
    expect(codes.size).toBe(34);
  });

  it('generates 3,000 deterministic beta demo products across all 19 categories', () => {
    const catalog = getDemoFallbackCatalog();
    expect(catalog.length).toBe(3000);
    expect(catalog.every((p) => p.isDemoFallback === true)).toBe(true);
    const cats = new Set(catalog.map((p) => p.category));
    expect(cats.size).toBe(19);
  });

  it('normalizes Vietnamese diacritics and đ/Đ for accent-insensitive search', () => {
    expect(normalizeSearchText('Bánh mì Sourdough đặc biệt Đắk Lắk')).toBe(
      'banh mi sourdough dac biet dak lak',
    );
  });
});

describe('SMP04 Universal Transaction State Engine', () => {
  it('validates legal and illegal transitions across all 4 workflows', () => {
    expect(canTransition(CONSUMER_ORDER_TRANSITIONS, 'DRAFT', 'PENDING_PAYMENT')).toBe(true);
    expect(canTransition(CONSUMER_ORDER_TRANSITIONS, 'REFUNDED', 'CONFIRMED')).toBe(false);
    expect(canTransition(CUSTOM_CAKE_TRANSITIONS, 'REQUESTED', 'QUOTED')).toBe(true);
    expect(canTransition(CUSTOM_CAKE_TRANSITIONS, 'CANCELLED', 'IN_PRODUCTION')).toBe(false);
    expect(canTransition(B2B_ORDER_TRANSITIONS, 'RFQ', 'QUOTED')).toBe(true);
    expect(canTransition(B2B_ORDER_TRANSITIONS, 'RECONCILED', 'PURCHASE_ORDER')).toBe(false);
    expect(canTransition(SERVICE_BOOKING_TRANSITIONS, 'REQUESTED', 'CONFIRMED')).toBe(true);
    expect(canTransition(SERVICE_BOOKING_TRANSITIONS, 'REJECTED', 'COMPLETED')).toBe(false);
  });
});

describe('SMP04.2 Cake Studio 3.0 Engine', () => {
  it('provides at least 100 shape presets and 80 cream piping presets', () => {
    expect(CAKE_SHAPE_PRESETS.length).toBeGreaterThanOrEqual(100);
    expect(PIPING_PRESETS.length).toBeGreaterThanOrEqual(80);
  });

  it('validates physical feasibility and flags unstable oversized upper tiers', () => {
    const unstable = validateCakeStructure(
      [
        {
          id: 't1', label: 'Tầng 1', diameterCm: 16, heightCm: 10, spongeLayers: 3, spacingCm: 0,
          colorHex: '#fff', accentHex: '#c9963f', sponge: 'vanilla_bean', filling: 'salted_caramel_fig',
          frosting: 'swiss_meringue', pipingId: 'PIP-001', visible: true,
        },
        {
          id: 't2', label: 'Tầng 2', diameterCm: 22, heightCm: 10, spongeLayers: 3, spacingCm: 0,
          colorHex: '#fff', accentHex: '#c9963f', sponge: 'vanilla_bean', filling: 'salted_caramel_fig',
          frosting: 'swiss_meringue', pipingId: 'PIP-001', visible: true,
        },
      ],
      20,
    );
    expect(unstable.feasible).toBe(false);
    expect(unstable.dowelSupportRequired).toBe(true);
    expect(unstable.warnings.length).toBeGreaterThanOrEqual(2);
  });

  it('derives dietary & allergen flags truthfully from selected ingredients', () => {
    const veganInfo = deriveDietaryAndAllergens([
      {
        id: 't1', label: 'T1', diameterCm: 18, heightCm: 10, spongeLayers: 3, spacingCm: 0,
        colorHex: '#fff', accentHex: '#000', sponge: 'vegan_oat_cacao', filling: 'mango_passion_compote',
        frosting: 'vegan_coco_whip', pipingId: 'PIP-001', visible: true,
      },
    ]);
    expect(veganInfo.isVegan).toBe(true);
    expect(veganInfo.allergens).toContain('Gluten');

    const dairyInfo = deriveDietaryAndAllergens([
      {
        id: 't1', label: 'T1', diameterCm: 18, heightCm: 10, spongeLayers: 3, spacingCm: 0,
        colorHex: '#fff', accentHex: '#000', sponge: 'vanilla_bean', filling: 'valrhona_ganache',
        frosting: 'swiss_meringue', pipingId: 'PIP-001', visible: true,
      },
    ]);
    expect(dairyInfo.isVegan).toBe(false);
    expect(dairyInfo.allergens).toContain('Dairy');
  });
});

describe('Pure Node.js RS256 Firebase ID Token Verifier', () => {
  const { publicKey, privateKey } = crypto.generateKeyPairSync('rsa', { modulusLength: 2048 });
  const publicPem = publicKey.export({ type: 'spki', format: 'pem' }).toString();
  const certs = { 'test-kid-1': publicPem };
  const projectId = 'aqueous-zephyr-v4cnq';
  const now = 1798190000;

  it('verifies a valid RS256 token with matching claims', async () => {
    const token = signTestJwt(
      privateKey,
      { alg: 'RS256', kid: 'test-kid-1', typ: 'JWT' },
      {
        sub: 'user-123',
        aud: projectId,
        iss: `https://securetoken.google.com/${projectId}`,
        iat: now - 30,
        exp: now + 3600,
        email: 'baker@bakera.vn',
        email_verified: true,
      },
    );
    const verified = await verifyFirebaseIdToken(token, {
      projectIdOverride: projectId,
      certsOverride: certs,
      nowEpochSec: now,
    });
    expect(verified.uid).toBe('user-123');
    expect(verified.email).toBe('baker@bakera.vn');
  });

  it('rejects expired tokens, wrong audience, wrong algorithm, and tampered signatures', async () => {
    const expired = signTestJwt(
      privateKey,
      { alg: 'RS256', kid: 'test-kid-1' },
      { sub: 'u', aud: projectId, iss: `https://securetoken.google.com/${projectId}`, iat: now - 100, exp: now - 10 },
    );
    await expect(
      verifyFirebaseIdToken(expired, { projectIdOverride: projectId, certsOverride: certs, nowEpochSec: now }),
    ).rejects.toThrow(/expired/i);

    const wrongAud = signTestJwt(
      privateKey,
      { alg: 'RS256', kid: 'test-kid-1' },
      { sub: 'u', aud: 'other-project', iss: `https://securetoken.google.com/${projectId}`, iat: now - 10, exp: now + 100 },
    );
    await expect(
      verifyFirebaseIdToken(wrongAud, { projectIdOverride: projectId, certsOverride: certs, nowEpochSec: now }),
    ).rejects.toThrow(/audience/i);

    const tampered =
      signTestJwt(
        privateKey,
        { alg: 'RS256', kid: 'test-kid-1' },
        { sub: 'admin', aud: projectId, iss: `https://securetoken.google.com/${projectId}`, iat: now - 10, exp: now + 100 },
      ).slice(0, -4) + 'AAAA';
    await expect(
      verifyFirebaseIdToken(tampered, { projectIdOverride: projectId, certsOverride: certs, nowEpochSec: now }),
    ).rejects.toThrow();

    const hs256 = `${toBase64Url(JSON.stringify({ alg: 'HS256', kid: 'test-kid-1' }))}.${toBase64Url('{}')}.sig`;
    await expect(
      verifyFirebaseIdToken(hs256, { projectIdOverride: projectId, certsOverride: certs, nowEpochSec: now }),
    ).rejects.toThrow(/algorithm/i);
  });
});
