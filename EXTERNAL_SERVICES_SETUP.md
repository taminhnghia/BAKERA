# BAKERA External Services & Production Setup Guide

This document explains every external integration required to move BAKERA from a verified local/staging sandbox to full production without hardcoded credentials.

## 1. GitHub Repository & CI
- Repository: `https://github.com/taminhnghia/BAKERA.git`
- Workflow: `.github/workflows/ci.yml` runs `bun install --frozen-lockfile`, `bun run lint`, `bun run test`, and `bun run build` on pushes and PRs to `main`.

## 2. Vercel Deployment (Frontend + Serverless Express API)
- Framework preset: **Vite** (`npm run build` outputs `dist/`).
- Serverless Express entry: `api/index.ts` exports `createApp()` from `src/server/app.ts`.
- Routing: `vercel.json` routes `/api/*` directly to `/api/index.ts` and falls back nested SPA routes to `/index.html` without intercepting `/assets/*`, `/src/assets/*`, or `/api/*`.
- Required Vercel Environment Variables:
  - `NODE_ENV=production`
  - `DEMO_MODE=false`
  - `APP_URL=https://your-domain.vercel.app`
  - `PLATFORM_ADMIN_EMAILS=taminhnghia.com@gmail.com`
  - `SQL_HOST`, `SQL_PORT`, `SQL_USER`, `SQL_PASSWORD`, `SQL_DB_NAME`, `SQL_SSL=true` (or `DATABASE_URL`)
  - `SQL_POOL_MAX=3` (recommended for serverless instances)
  - `GEMINI_API_KEY`
  - `FIREBASE_SERVICE_ACCOUNT_JSON` (optional strict server-side verification)
  - `PAYOS_CLIENT_ID`, `PAYOS_API_KEY`, `PAYOS_CHECKSUM_KEY`, `PAYOS_LIVE_ENABLED=false` (flip to `true` only after webhook verification)
  - `RESEND_API_KEY`, `EMAIL_FROM`, `ALLOW_LIVE_EMAILS=false` (flip to `true` after domain DNS verification)

## 3. PostgreSQL Database (Cloud SQL Primary / Optional Supabase Migration)
- **Active Database**: Google Cloud SQL PostgreSQL (`asia-southeast1`), configured in `src/db/index.ts` with explicit `SQL_PORT` (default `5432`), TLS (`SQL_SSL=true`), connection/idle timeouts, and serverless pool capping.
- **Optional Supabase / Neon PostgreSQL**: `src/db/index.ts` supports `DATABASE_URL` directly (with `sslmode=require` or `SQL_SSL=true`).
- **Backup & Rollback Plan**:
  1. Take logical dump before schema changes: `pg_dump "$DATABASE_URL" --format=custom -f bakera_backup_$(date +%Y%m%d).dump`
  2. Push Drizzle schema: `npx drizzle-kit push --config=src/db/drizzle.config.ts`
  3. Rollback via `pg_restore --clean --if-exists -d "$DATABASE_URL" bakera_backup_YYYYMMDD.dump`.
- **Demo Scale Seed (Non-Production Only)**:
  - `npx tsx src/db/seedScale.ts --stage=A --confirm-demo`
  - `npx tsx src/db/seedScale.ts --stage=B --confirm-demo`
  - Blocked automatically whenever `NODE_ENV=production`.

## 4. Firebase Authentication
- Client configuration lives in `firebase-applet-config.json`.
- Enable **Google** and **Email/Password** providers in Firebase Console → Authentication → Sign-in method.
- Add your Vercel production domain under **Authorized domains**.
- For strict cryptographic verification on Vercel, set `FIREBASE_SERVICE_ACCOUNT_JSON` (service account key JSON) in Vercel Secrets.

## 5. PayOS v2 Payment Gateway
- Adapter: `src/server/payos.ts` (uses canonical sorted `key=value` HMAC-SHA256 signatures and constant-time `crypto.timingSafeEqual` verification).
- Endpoints:
  - `POST /api/payments/payos/create-link` (authenticated, `erp.orders`)
  - `POST /api/payments/payos/webhook` (verifies `signature` via `PAYOS_CHECKSUM_KEY`, updates order payment status idempotently inside a DB transaction).
- Configure your PayOS Webhook URL to `https://your-domain.vercel.app/api/payments/payos/webhook`.
- Keep `PAYOS_LIVE_ENABLED=false` during QA to stay safely in Demo Mode.

## 6. Resend Transactional Emails (6 Languages)
- Adapter: `src/server/email.ts` supports `vi`, `en`, `zh-CN`, `ja`, `ko`, and `es`.
- Verify your sending domain (SPF, DKIM, DMARC) in Resend Dashboard.
- Set `RESEND_API_KEY`, `EMAIL_FROM`, and `ALLOW_LIVE_EMAILS=true` only in production. Non-production environments log emails locally without dispatching live messages.

## 7. Gemini AI (Server-Side Interactions API)
- Set `GEMINI_API_KEY` on the server only (never `VITE_GEMINI_API_KEY`).
- Used by `POST /api/ai/copilot` with automatic deterministic rule fallback when quota/key is absent.

## 8. MapLibre GL JS & Map Tiles
- Vector/raster map uses `maplibre-gl` with bundled Web Worker (`maplibre-gl-worker.mjs?url`) and OpenFreeMap / OpenStreetMap tiles (no paid Maps key required for baseline rendering).

## 9. External Accounting / ERP / Delivery / POS Hardware Adapters
- NEXO, BIZBOX, MISA, Fast, GrabExpress/Ahamove, and ESC/POS thermal printers are surfaced honestly as `mock_adapter` / `disconnected` until live partner API credentials are supplied.
