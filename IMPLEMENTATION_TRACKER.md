# BAKERA IMPLEMENTATION TRACKER (SMP01 – SMP04.2)

- **Version**: `1.2.1`
- **Date**: 2026-12-25
- **Vercel Target**: `https://bakera-beta.vercel.app/`

| Milestone | Scope | Status | Verification |
| --- | --- | --- | --- |
| SMP01–03 | Core full-stack Marketplace, 3D Studio v1, 20 Tools, ERP/POS, Food Passport, Auth & RBAC | Completed | 17/17 existing Vitest tests + PostgreSQL 21 tables |
| SMP04.1 (P0) | Root-cause Vercel `ERR_REQUIRE_ESM` (`firebase-admin` → `jwks-rsa` → `jose`) fix | Completed | Pure Node.js `crypto` RS256 verifier in `src/lib/firebase-admin.ts`; zero `firebase-admin`/`jose` in `server-dist/app.mjs` |
| SMP04.1 (P0) | `GET /api/products` hardening (503 on DB error, never fake empty 200), pagination, accent-insensitive Vietnamese search, sort/price/city filters, 6 UI states | Completed | `src/server/app.ts` + `src/pages/MarketplacePage.tsx` |
| SMP04 | Master taxonomy (520 records / 13 families), 108 services / 27 types, 34 Vietnamese provinces, 540 demo catalog products / 18 categories | Completed | `src/domain/taxonomy.ts`, `src/domain/demoCatalog.ts` |
| SMP04 | Ecosystem expansion pages (`/services`, `/corporate-gifts`, `/careers`, `/taxonomy`, `/promotions`) | Completed | `src/pages/EcosystemExpansionPages.tsx` + routes wired in `src/App.tsx` |
| SMP04 | Universal Transaction State Engine (4 state machines) | Completed | `src/domain/transactionStates.ts` |
| SMP04.2 | Cake Studio 3.0 (Quick/Pro modes, 108 shape presets, 84 piping presets, independent tier editor, cross-section visualization, physical feasibility & truthful allergen check, party accessories, offline reference upload, JSON spec export, contact validation) | Completed | `src/domain/cakeStudioEngine.ts`, `src/components/Cake3DViewer.tsx`, `src/pages/CakeStudioPage.tsx` |
| SMP05–06 | Consumer-First Marketplace Revolution: 22-section homepage, 32 product groups / 160 subcategories, 500 demo bakeries (34 provinces, `home_baker` privacy masked), 3,000 demo products (retail MOQ = 1), `/images/*.jpg` production-safe assets, multi-vendor cart split (`POST /api/orders/multi-vendor`), real-rule promo validation, Geo Engine 2.0, Moments/Office/Party Planner/Subscriptions/Favorites pages, lazy route splitting, PII defaults removed | Completed | `src/domain/smp06.test.ts` (8/8) + `server-dist/app.mjs` cold-start smoke test |
| SMP07 (P0) | Vercel `500 FUNCTION_INVOCATION_FAILED` fix (`seedScale.ts` top-level `dotenv`, `api/index.mjs` safe wrapper, Express 4-arg error handler, `experienceConfig.ts` role IDs, `vercel.json` SEO rewrites) | Completed | `src/domain/smp07.test.ts` (9/9) + Node 22 cold-start smoke test |
| SMP08 | Design System V2, Compact Smart Header, Dynamic 7-group Mega Menu, 5-tab Mobile Bottom Nav, Dynamic Homepage Engine (15 sections), `ProductCardV2` + Quick View, PDP Accordions + Sticky Buy Bar, Workspace Collapsible Sidebar + `Ctrl/Cmd+K` Command Palette, Growth Homepage & Menu Manager, `apiClient.ts` cache/dedupe, `SafeImage`/`LazySection`, Vite vendor chunk splitting | Completed | `src/domain/smp08.test.ts` (6/6), `tsc --noEmit` + `vite build` + `compile_applet` |
| SMP09 ULTRA | 26 unique SHA-256 verified JPEG images, Product 360 gallery/lightbox, `ProductCardV2` V3 hover/Quick Config Sheet, `Demo Transaction Adapter`, strict public cache allowlist, Central CMS Draft/Publish/Rollback, Experience Center 2.0 Demo Orders Lifecycle | Completed | `src/domain/smp09.test.ts` (9/9) + verified image manifest |
| SMP10 (V1.2.1) | Single Source of Truth Mode Resolver (`BAKERA_MODE`), Unified Capability Engine & `CapabilityProvider`, `/api/capabilities` & `/api/diagnostics` (`no-store`), eliminated all read-only conflicts across Marketplace/HomePage/Demo Catalog/ProductCard/Cart, Mode Diagnostics UI in Experience Center, safe conflict locking | Completed | `src/domain/smp10.test.ts` (8/8), 8/8 suites (69/69 tests), `tsc --noEmit`, `npm run build`, Node 22 smoke checks |
| Web Vitals / Lighthouse | Performance >= 90, LCP, INP, CLS & Playwright E2E screenshots | Not Measured Yet | Must be run on live Vercel Preview URL after deployment |
| Client-Only Scope | Demo orders, Subscriptions schedule, Party Planner saved plan, Favorites/Follows, Office RFQ submission, Analytics event log persist in `localStorage` | Known Limitation | Requires future DB migration for cross-device sync |
| External Action | Push updated source + rebuilt `server-dist/app.mjs` to GitHub (`taminhnghia/BAKERA`) + set `BAKERA_MODE=EXPERIENCE` on Vercel Preview/Demo deployment | Pending User | Required to reflect V1.2.1 live on `bakera-beta.vercel.app` |
