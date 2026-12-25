# BAKERA — SMP03 Automated Test & Verification Results

**Workspace status:** Local AI Studio workspace (no `.git` repository initialized; `git rev-parse` unavailable).
**Database:** Cloud SQL PostgreSQL (`asia-southeast1`, instance `ai-studio-dff03105`, 21 live Drizzle tables).

---

## 1. Automated Vitest Suite (`npm test`)

- **Command:** `vitest run`
- **Status:** **PASSED** (`2/2` test files, `17/17` tests passed, duration `2.67s`)

### `src/domain/engines.test.ts` (9 / 9 passed)
1. `enforces the 16-state order state machine accurately` — PASSED
2. `defines all 12 smart factory production stages and 30 RBAC roles` — PASSED
3. `calculates recipe COGS, waste, Baker% and distinguishes Gross Margin from Markup` — PASSED
4. `scales recipe ingredients proportionally and detects circular BOM references` — PASSED
5. `estimates 3D Cake Studio pricing, 40% deposit, lead hours, and structural review flags` — PASSED
6. `enforces FEFO lot ordering and blocks expired or quarantined stock from allocation & rescue` — PASSED
7. `provides all 40 validated bakery calculators and accurate pure formulas` — PASSED
8. `provides 16 executable intelligence engines including #16 BAKERA LINGUA` — PASSED
9. `maintains 100% translation parity across all 6 pure languages (vi, en, zh-CN, ja, ko, es) and pure Vietnamese terminology` — PASSED

### `src/server/auth.test.ts` (8 / 8 passed)
1. `blocks unauthenticated access (401) to all sensitive business endpoints` (`/api/orders`, `/api/inventory`, `/api/recipes`, `/api/manufacturing`, `/api/pos/shifts`, `/api/analytics/overview`, `/api/food-passports`, `/api/admin/overview`) — PASSED
2. `rejects unauthenticated mutations (401) on inventory, orders, recipes, POS, recalls, and org registration` — PASSED
3. `ignores x-bakera-demo-role when DEMO_MODE is not enabled or in production` — PASSED
4. `prevents self-escalation via canAssignOwnRole and enforces cross-tenant isolation` — PASSED
5. `enforces PayOS canonical HMAC-SHA256 webhook signature verification and rejects invalid signatures (401)` — PASSED
6. `renders transactional email subjects in all 6 languages and blocks outbound emails in non-production demo mode` — PASSED
7. `reports hardened PostgreSQL pool configuration including explicit SQL_PORT` — PASSED
8. `keeps /api/health accessible (200) and /api/me strictly protected (401) for unauthenticated requests` — PASSED

---

## 2. TypeScript & Production Build Verification

- **TypeScript (`npm run lint` / `tsc --noEmit`):** **PASSED** (0 errors)
- **Production Vite Build (`npm run build`):** **PASSED** (`dist/` compiled cleanly, `api/index.ts` and `vercel.json` configured for Vercel Serverless Express)

---

## 3. Live Local Server Verification (`http://127.0.0.1:3000`)

| Endpoint | Expected | Observed |
| :--- | :--- | :--- |
| `GET /api/health` | `200` | `200` |
| `GET /api/orders` (unauthenticated) | `401` | `401` |
| `GET /api/inventory` (unauthenticated) | `401` | `401` |
| `GET /api/me` (unauthenticated) | `401` | `401` |
| `GET /api/public/recipes` | `200` | `200` |
| `GET /suppliers` (direct SPA navigation) | `200` | `200` |

---

## 4. Remaining External Configuration (Not Executed Automatically)

- **Vercel Live Deployment:** Requires connecting the GitHub repository in Vercel and configuring environment variables listed in `.env.example` and `EXTERNAL_SERVICES_SETUP.md`.
- **PayOS Live Payments:** Adapter runs in Demo Mode until `PAYOS_CLIENT_ID`, `PAYOS_API_KEY`, `PAYOS_CHECKSUM_KEY`, and `PAYOS_LIVE_MODE=true` are configured.
- **Resend Live Transactional Emails:** Adapter runs in Demo Sandbox (`blocked_demo_mode`) until `RESEND_API_KEY`, `EMAIL_FROM`, `NODE_ENV=production`, and `ALLOW_LIVE_EMAILS=true` are configured.
- **Stage A / B Synthetic Demo Seed:** Available via explicit CLI only (`npx tsx src/db/seedScale.ts --stage=A --confirm-demo`); blocked whenever `NODE_ENV=production`.
