# BAKERA IMPLEMENTATION TRACKER (SMP01 – SMP04.2)

- **Version**: `1.1.0`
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
| SMP04.2 | Cake Studio 3.0 (Quick/Pro modes, 108 shape presets, 84 piping presets, independent tier editor, cross-section visualization, physical feasibility & truthful allergen check) | Completed | `src/domain/cakeStudioEngine.ts`, `src/components/Cake3DViewer.tsx`, `src/pages/CakeStudioPage.tsx` |
| External Action | Push rebuilt `server-dist/app.mjs` to GitHub + set `DATABASE_URL` (or `SQL_*`) in Vercel Dashboard | Pending User | Required for live PostgreSQL data on `bakera-beta.vercel.app` |
