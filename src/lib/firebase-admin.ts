import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';

/**
 * Pure Node.js RS256 Firebase ID token verifier.
 *
 * Replaces `firebase-admin/auth` in the Express/Vercel serverless bundle to eliminate
 * the `ERR_REQUIRE_ESM` crash caused by `jwks-rsa` calling `require('jose')` on
 * Vercel's Node.js 22 runtime, while maintaining full cryptographic RS256 signature,
 * issuer, audience, expiry, and subject verification against Google's official
 * Firebase Secure Token X.509 certificates.
 */
export interface VerifiedFirebaseToken {
  uid: string;
  sub: string;
  aud: string;
  iss: string;
  exp: number;
  iat: number;
  email?: string;
  email_verified?: boolean;
  name?: string;
  picture?: string;
  auth_time?: number;
  firebase?: Record<string, unknown>;
  [key: string]: unknown;
}

const GOOGLE_CERTS_URL =
  'https://www.googleapis.com/robot/v1/metadata/x509/securetoken@system.gserviceaccount.com';

let cachedCerts: Record<string, string> | null = null;
let cachedCertsExpiresAt = 0;

function resolveFirebaseProjectId(): string | undefined {
  const fromEnv =
    process.env['FIREBASE_PROJECT_ID'] ||
    process.env['VITE_FIREBASE_PROJECT_ID'] ||
    process.env['GOOGLE_CLOUD_PROJECT'];
  if (fromEnv && fromEnv.trim()) {
    return fromEnv.trim();
  }

  const candidatePaths: Array<string | URL> = [
    path.resolve(process.cwd(), 'firebase-applet-config.json'),
    new URL('../../firebase-applet-config.json', import.meta.url),
    new URL('../firebase-applet-config.json', import.meta.url),
  ];

  for (const p of candidatePaths) {
    try {
      const raw = fs.readFileSync(p, 'utf8');
      const parsed = JSON.parse(raw) as { projectId?: string };
      if (parsed.projectId) {
        return parsed.projectId;
      }
    } catch {
      // Try next candidate path
    }
  }
  return undefined;
}

function base64UrlDecode(segment: string): Buffer {
  const normalized = segment.replace(/-/g, '+').replace(/_/g, '/');
  const padding = normalized.length % 4 === 0 ? '' : '='.repeat(4 - (normalized.length % 4));
  return Buffer.from(normalized + padding, 'base64');
}

async function fetchGoogleCertificates(forceRefresh = false): Promise<Record<string, string>> {
  const now = Date.now();
  if (!forceRefresh && cachedCerts && now < cachedCertsExpiresAt) {
    return cachedCerts;
  }

  const response = await fetch(GOOGLE_CERTS_URL, {
    headers: { Accept: 'application/json' },
  });
  if (!response.ok) {
    throw new Error(`Failed to fetch Firebase public certificates (HTTP ${response.status}).`);
  }

  const certs = (await response.json()) as Record<string, string>;
  const cacheControl = response.headers.get('cache-control') || '';
  const maxAgeMatch = cacheControl.match(/max-age=(\d+)/i);
  const maxAgeSec = maxAgeMatch ? Math.min(Math.max(Number(maxAgeMatch[1]), 60), 21600) : 3600;

  cachedCerts = certs;
  cachedCertsExpiresAt = now + maxAgeSec * 1000;
  return certs;
}

/**
 * Verifies a Firebase ID token's RS256 signature and standard claims using Node crypto.
 * Optionally accepts injected `certsOverride` and `projectIdOverride` for deterministic unit testing.
 */
export async function verifyFirebaseIdToken(
  token: string,
  options?: {
    projectIdOverride?: string;
    certsOverride?: Record<string, string>;
    nowEpochSec?: number;
  },
): Promise<VerifiedFirebaseToken> {
  if (!token || typeof token !== 'string') {
    throw new Error('Firebase ID token is required.');
  }

  const parts = token.split('.');
  if (parts.length !== 3) {
    throw new Error('Invalid Firebase ID token structure.');
  }

  const [headerB64, payloadB64, signatureB64] = parts;
  let header: { alg?: string; kid?: string };
  let payload: Record<string, unknown>;

  try {
    header = JSON.parse(base64UrlDecode(headerB64).toString('utf8'));
    payload = JSON.parse(base64UrlDecode(payloadB64).toString('utf8'));
  } catch {
    throw new Error('Malformed Firebase ID token encoding.');
  }

  if (header.alg !== 'RS256') {
    throw new Error(`Unsupported JWT algorithm: ${String(header.alg)}`);
  }
  if (!header.kid || typeof header.kid !== 'string') {
    throw new Error('Missing key ID (kid) in Firebase ID token header.');
  }

  const projectId = options?.projectIdOverride || resolveFirebaseProjectId();
  if (!projectId) {
    throw new Error('FIREBASE_PROJECT_ID is not configured.');
  }

  const nowSec = options?.nowEpochSec ?? Math.floor(Date.now() / 1000);
  const exp = Number(payload['exp']);
  const iat = Number(payload['iat']);
  const sub = typeof payload['sub'] === 'string' ? payload['sub'] : '';
  const iss = typeof payload['iss'] === 'string' ? payload['iss'] : '';
  const aud = typeof payload['aud'] === 'string' ? payload['aud'] : '';

  if (!Number.isFinite(exp) || exp <= nowSec) {
    throw new Error('Firebase ID token has expired.');
  }
  if (!Number.isFinite(iat) || iat > nowSec + 300) {
    throw new Error('Firebase ID token issued-at (iat) claim is invalid.');
  }
  if (aud !== projectId) {
    throw new Error('Firebase ID token audience (aud) does not match projectId.');
  }
  if (iss !== `https://securetoken.google.com/${projectId}`) {
    throw new Error('Firebase ID token issuer (iss) is invalid.');
  }
  if (!sub || sub.length > 128) {
    throw new Error('Firebase ID token subject (sub) is invalid.');
  }

  const certs = options?.certsOverride || (await fetchGoogleCertificates(false));
  let pemCert = certs[header.kid];
  if (!pemCert && !options?.certsOverride) {
    const refreshed = await fetchGoogleCertificates(true);
    pemCert = refreshed[header.kid];
  }
  if (!pemCert) {
    throw new Error('Unable to match Firebase ID token kid to a valid Google certificate.');
  }

  const verifier = crypto.createVerify('RSA-SHA256');
  verifier.update(`${headerB64}.${payloadB64}`);
  verifier.end();

  const sigBuffer = base64UrlDecode(signatureB64);
  const isValid = verifier.verify(pemCert, sigBuffer);
  if (!isValid) {
    throw new Error('Firebase ID token cryptographic signature verification failed.');
  }

  return {
    ...payload,
    uid: sub,
    sub,
    aud,
    iss,
    exp,
    iat,
    email: typeof payload['email'] === 'string' ? payload['email'] : undefined,
    email_verified: Boolean(payload['email_verified']),
    name: typeof payload['name'] === 'string' ? payload['name'] : undefined,
    picture: typeof payload['picture'] === 'string' ? payload['picture'] : undefined,
  };
}

export const adminAuth = {
  verifyIdToken: (token: string, _checkRevoked?: boolean) => verifyFirebaseIdToken(token),
};
