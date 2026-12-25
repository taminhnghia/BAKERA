# BAKERA TEST RESULTS — v1.1.0 (SMP04.1 + SMP04 + SMP04.2)

- **Date**: 2026-12-25
- **Unit Test Suite (`npm test`)**: **3 test files passed, 29/29 tests passed**
  - `src/domain/engines.test.ts`: 9/9 passed
  - `src/domain/smp04.test.ts`: 12/12 passed (520 taxonomy records, 108 services, 34 Vietnamese provinces, 540 demo catalog products across 18 categories, Vietnamese accent-insensitive search, 4 transaction state machines, 108 Cake Studio 3.0 shape presets, 84 piping presets, structure feasibility validator, ingredient-derived allergens, pure-Node RS256 Firebase ID token verification)
  - `src/server/auth.test.ts`: 8/8 passed
- **Build (`npm run build`)**: Passed (`vite build` + `esbuild` → `server-dist/app.mjs` 264.0 KB, zero `jwks-rsa` / `jose` / `firebase-admin` imports).
- **Simulated Vercel Node.js 22 Cold Start (`env -i VERCEL=1 NODE_ENV=production`)**:
  - `GET /api/health` → `200 {"status":"ok","version":"1.1.0","firebaseVerifier":"node-crypto-rs256","taxonomyCount":520,"servicesCount":108,"provincesCount":34}` (no `bootError`)
  - `GET /api/orders` → `401`
  - `GET /api/products?limit=2&search=banh+mi` (unconfigured beta) → `200 total=120 source=demo_fallback checkoutDisabled=true`
  - `GET /api/products` (`COMMERCIAL_PRODUCTION=true`, unconfigured DB) → `503 DATABASE_NOT_CONFIGURED`
  - `GET /api/public/taxonomy` → `200 total=520`
  - `GET /api/public/services` → `200 total=108`
  - `GET /api/public/provinces` → `200 total=34`
