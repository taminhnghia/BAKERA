# BAKERA Automated Test & Live Verification Results

## 1. Vitest Automated Domain Suite (`npm test`)
- **Command**: `vitest run`
- **File**: `src/domain/engines.test.ts`
- **Result**: **8 / 8 tests PASSED** (0 failed, 0 skipped, ~588ms)
  1. 16-state Order State Machine transitions (valid & rejected transitions) — PASSED
  2. 12 Smart Factory production stages & 30-Role RBAC permission matrix — PASSED
  3. Recipe COGS, waste, Baker's %, and Gross Margin vs Markup distinction — PASSED
  4. Proportional recipe scaling & circular BOM DFS detection — PASSED
  5. 3D Cake Studio dynamic pricing, 40% deposit, lead hours, and structural review flags — PASSED
  6. FEFO lot allocation & expired/quarantined/recalled stock guard — PASSED
  7. Haversine geo distance, cold-chain delivery fee, and 20 bakery tool formulas — PASSED
  8. 5-language translation key parity (`vi`, `en`, `zh-CN`, `ja`, `ko`) — PASSED

## 2. TypeScript Type-Check & Production Build
- **`npm run lint` (`tsc --noEmit`)**: PASSED (exit code 0, zero TypeScript errors)
- **`npm run build` (`vite build`)**: PASSED (production bundle compiled cleanly)

## 3. Live Runtime & Cloud SQL PostgreSQL Verification
- **Database**: Cloud SQL PostgreSQL (`asia-southeast1`, `ai-studio-dff03105`), 21/21 tables verified in `public` schema.
- **`GET /api/health`**: `200 OK` (`{"status":"ok","service":"BAKERA Global Bakery Industry Ecosystem"}`).
- **`GET /api/analytics/overview`**: `200 OK` — verified live Cloud SQL seeding & aggregations (`8 organizations`, `10 products`, `5 orders`, `GMV: 9,987,280 VND`, `4 active manufacturing orders`, `avgGrossMarginPct: 64%`).
- **`GET /api/products`**: `200 OK` — returned seeded retail, rescue, and wholesale products.
- **`GET /api/food-passports`**: `200 OK` — returned seeded Food Passport `FP-SGL-261225-01` with ingredient lot provenance.
