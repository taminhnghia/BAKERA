# CHANGELOG — BAKERA

## v1.1.0 (2026-12-25) — SMP04.1 + SMP04 + SMP04.2
- **Fixed (P0)**: Eliminated Vercel `ERR_REQUIRE_ESM` cold-start crash (`firebase-admin` → `jwks-rsa` → `jose`) by implementing a pure Node.js `crypto` RS256 Firebase ID token verifier in `src/lib/firebase-admin.ts`.
- **Fixed (P0)**: Hardened `GET /api/products` and `GET /api/products/:slug` to return structured `503` errors on DB failures instead of HTTP `200 []`, added explicit read-only beta fallback with disabled checkout only when unconfigured in non-commercial mode.
- **Security**: Defaulted TLS certificate verification (`rejectUnauthorized: true`) for `sslmode=require` URLs in `src/db/index.ts`.
- **Added (SMP04)**: 18 marketplace categories, 520 taxonomy records (13 families), 108 services (27 types), 34 Vietnamese provinces, 540 deterministic beta demo products, Vietnamese accent-insensitive search, pagination, sort, and price/city filters.
- **Added (SMP04)**: New pages `/services`, `/corporate-gifts`, `/careers`, `/taxonomy`, `/promotions`, plus Universal Transaction State Engine (`src/domain/transactionStates.ts`) and mutex-guarded `POST /api/admin/seed-demo`.
- **Added (SMP04.2)**: Cake Studio 3.0 with Quick/Pro modes, 108 cake shape presets, 84 cream piping presets, independent multi-tier editor, cutaway cross-section visualization, physical feasibility validator, and truthful ingredient-derived allergen/dietary flags.

## v1.0.5
- Champagne-gold cream-glow brand assets (`/public/brand/*`), Firebase Firestore rules deployed, Vietnamese typography (`Playfair Display` + `Be Vietnam Pro`), footer version & scroll-to-top navigation, safe `src/config/version.ts`.
