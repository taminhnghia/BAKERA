# BAKERA Experience Mode Guide (V1.2.1 / SMP10)

## Single Source of Truth: `BAKERA_MODE`
`src/domain/modeEngine.ts` strictly separates three dimensions:

| Dimension | Values | Purpose |
| --- | --- | --- |
| **Operating Mode** | `EXPERIENCE` \| `STAGING` \| `PRODUCTION` | Set via `BAKERA_MODE` (legacy env shim preserved only inside `modeEngine.ts`) |
| **Data Source** | `DEMO_CATALOG` \| `DATABASE` \| `PUBLIC_DIRECTORY` | Where catalog data comes from |
| **Transaction Mode** | `EXPERIENCE_DEMO` \| `READ_ONLY_FALLBACK` \| `STAGING_SANDBOX` \| `PRODUCTION_LIVE` | Determines checkout & payment capabilities |

## Safety Invariants
1. `isDemoFallback` **never** forces read-only inside `EXPERIENCE` mode.
2. `canAcceptRealPayment` is **always `false`** in `EXPERIENCE` mode, even if database or PayOS credentials exist.
3. Missing PostgreSQL or database outages in `PRODUCTION` enter `READ_ONLY_FALLBACK` — **never** silently creating demo orders.
4. Conflicting env vars (e.g., `BAKERA_MODE=EXPERIENCE` + `COMMERCIAL_PRODUCTION=true`) automatically set `configConflict: true`, lock checkout (`READ_ONLY_FALLBACK`), and surface a Vietnamese warning in `/experience`.
5. `/api/capabilities` and `/api/diagnostics` always send `Cache-Control: no-store, no-cache, must-revalidate` and expose **zero secrets**.

## Diagnostics & Verification
- Open `/experience` and check the **Mode Diagnostics** card (backed by `GET /api/diagnostics`).
- Verify `operatingMode: EXPERIENCE`, `transactionMode: EXPERIENCE_DEMO`, `checkoutCapability: enabled`, `configConflict: false`, `realPayment: BLOCKED`.
- On Vercel Preview (`bakera-beta.vercel.app`), set `BAKERA_MODE=EXPERIENCE` and redeploy after pushing source + rebuilt `server-dist/app.mjs`.
