# VERCEL DEPLOYMENT & ROOT-CAUSE RECOVERY GUIDE (BAKERA v1.2.1)

## 1. Root Cause of `500 FUNCTION_INVOCATION_FAILED`
Live inspection of `https://bakera-beta.vercel.app/api/health` returned:
```
ERR_REQUIRE_ESM: require() of ES Module .../node_modules/jose/dist/webapi/index.js from .../node_modules/jwks-rsa/src/utils.js not supported.
```
- **Cause**: `firebase-admin@14.7.0` pulled in `jwks-rsa` (CommonJS), which called `require('jose')` (pure ESM) under Vercel's Node.js 22 Serverless runtime.
- **Fix**: Replaced `firebase-admin/auth` in `src/lib/firebase-admin.ts` with a pure Node.js `node:crypto` RS256 Firebase ID token verifier validating signature, `alg`, `kid`, `iss`, `aud`, `exp`, `iat`, and `sub` against Google's official Firebase Secure Token X.509 certificates.
- **Secondary Cause of Read-Only Demo Banner**: Ad-hoc env flags caused `checkoutDisabled: true` on demo fallback even when running in Experience Mode. Fixed in **V1.2.1 (SMP10)** via single authoritative `BAKERA_MODE` resolver (`src/domain/modeEngine.ts`).

## 2. Build & Bundle Verification
```bash
npm run build
# Generates dist/ (Vite SPA) and server-dist/app.mjs (esbuild ESM Node 22 bundle)
```
Ensure zero matches for `jwks-rsa`, `jose`, or `firebase-admin` inside `server-dist/app.mjs`.

## 3. Canonical Vercel Environment Variables (`BAKERA_MODE`)
### Preview / Demo (`bakera-beta.vercel.app`)
- `BAKERA_MODE=EXPERIENCE` *(Full interactive demo + Demo Transaction Adapter, NO real charges)*
- `ALLOW_BETA_DEMO_FALLBACK=true` *(Allows catalog fallback if DB not attached)*
- Do **NOT** set `COMMERCIAL_PRODUCTION=true` alongside `BAKERA_MODE=EXPERIENCE` (conflict detection safely locks checkout).

### Commercial Production (Future Launch)
- `BAKERA_MODE=PRODUCTION` *(Strict DB & RBAC, NO silent demo fallback on DB outages)*
- `DATABASE_URL` *(or structured `SQL_HOST`, `SQL_PORT`, `SQL_USER`, `SQL_PASSWORD`, `SQL_DB_NAME`, `SQL_SSL=true`)*
- `FIREBASE_PROJECT_ID=aqueous-zephyr-v4cnq`
- `DEMO_MODE=false`
- `ALLOW_BETA_DEMO_FALLBACK=false`
- Canonical PayOS flag: `PAYOS_LIVE_ENABLED=false` (set `true` only after setting `PAYOS_CLIENT_ID`, `PAYOS_API_KEY`, `PAYOS_CHECKSUM_KEY`).

## 4. Explicit Idempotent Seeding (Non-Production Only)
```bash
# Stage A (600 demo products)
npx tsx src/db/seedScale.ts --stage=A --confirm-demo

# Stage B (5,000 demo products)
npx tsx src/db/seedScale.ts --stage=B --confirm-demo
```
Both scripts and `POST /api/admin/seed-demo` refuse execution when `NODE_ENV=production` or `COMMERCIAL_PRODUCTION=true`.
