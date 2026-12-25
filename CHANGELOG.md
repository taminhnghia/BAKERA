# CHANGELOG — BAKERA

## v1.1.0 (2026-12-25) — SMP04.1 + SMP04.2 + SMP05 + SMP06 Consumer-First
- **Fixed (P0)**: Eliminated Vercel `ERR_REQUIRE_ESM` cold-start crash (`firebase-admin` → `jwks-rsa` → `jose`) by implementing a pure Node.js `crypto` RS256 Firebase ID token verifier in `src/lib/firebase-admin.ts`.
- **Fixed (P0)**: Hardened `GET /api/products`, `GET /api/products/:slug`, and `GET /api/organizations` to return structured `503` errors on commercial DB failures instead of HTTP `200 []`, with explicit read-only beta fallback when unconfigured in non-commercial mode.
- **Fixed (P0)**: Replaced all `/src/assets/images/` literal URLs with production-safe `/images/*.jpg` assets (10 curated images in `public/images/`), fixed hardcoded HCMC coordinates on `POST /api/organizations/register`, removed hardcoded customer PII defaults from cart checkout and Cake Studio quote requests (added inline validated inputs).
- **Security**: Defaulted TLS certificate verification (`rejectUnauthorized: true`) for `sslmode=require` URLs in `src/db/index.ts`; masked `home_baker` exact addresses and blurred coordinates on public map APIs.
- **Added (SMP05–06 Consumer-First)**: 32 product groups / 160 subcategories, 19 marketplace categories (+ `Party Accessories`), 500 demo bakeries across 34 provinces, 3,000 demo products (retail `moq: 1`), 20 occasions, 50 collections, 100 office combos, 200 cake templates, 50 transparent promo programs (`POST /api/public/promotions/validate`), Vietnamese discovery synonyms, and privacy-respecting analytics helper.
- **Added (SMP05–06 UI & Checkout)**: Rebuilt 22-section consumer-first homepage, clean 3-zone header & 5-item mobile bottom bar, multi-vendor cart split (`POST /api/orders/multi-vendor` atomic DB transaction with `Idempotency-Key`), new pages `/moments`, `/party-planner`, `/office`, `/subscriptions`, `/favorites`, Geo Engine 2.0 (`MapLibre` + filters + offline fallback), and lazy route code-splitting.
- **Added (SMP04 / SMP04.2)**: 520 taxonomy records, 108 services, `/services`, `/corporate-gifts`, `/careers`, `/taxonomy`, `/promotions`, Universal Transaction State Engine, mutex-guarded `POST /api/admin/seed-demo`, Cake Studio 3.0 (Quick/Pro modes, 108 shape presets, 84 piping presets, party accessories, offline reference image upload, JSON spec export).

## v1.0.5
- Champagne-gold cream-glow brand assets (`/public/brand/*`), Firebase Firestore rules deployed, Vietnamese typography (`Playfair Display` + `Be Vietnam Pro`), footer version & scroll-to-top navigation, safe `src/config/version.ts`.
