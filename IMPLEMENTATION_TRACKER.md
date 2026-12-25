# BAKERA Implementation Tracker (SMP01 → SMP03)

| Area | Status | Notes |
| --- | --- | --- |
| P0: API Auth & RBAC (`requireAuth`, `requirePermission`, `requireOrganizationMembership`) | Done | All private ERP & Admin routes return 401/403 without valid auth/role/org membership |
| P0: Demo vs Production Role Separation | Done | Guests default to `guest`; new users get `consumer`; `PATCH /api/me/preferences` blocks escalation; `x-bakera-demo-role` disabled unless `DEMO_MODE=true` in non-prod |
| P0: PostgreSQL Pool Hardening (`SQL_PORT`, TLS, timeouts, serverless cap) | Done | `src/db/index.ts` supports discrete `SQL_*` vars and `DATABASE_URL` fallback |
| P0: Transactional Integrity (`db.transaction`, server prices, stock guard, idempotency) | Done | Orders, quote acceptance, inventory adjustment, recalls, PayOS webhooks |
| P0: Vercel Serverless Compatibility (`api/index.ts`, `vercel.json`, `createApp`) | Done | Preserves local `server.ts` on port 3000 and Vite SPA routing |
| P1: Six Pure Languages (`vi`, `en`, `zh-CN`, `ja`, `ko`, `es`) & VN Terminology | Done | `Thiết kế bánh 3D`, `Tổng quan`, `Không gian làm việc`, `Thanh toán`, `Quản lý kho`, `Sản xuất` |
| P1: Complete Firebase Auth (Google + Email/Password + Verify + Reset + Org Reg) | Done | `src/lib/firebase.ts`, `src/context/AppContext.tsx`, `AccountPage` |
| P1: Dedicated Domain Pages (Replace Aliases) | Done | `/suppliers`, `/equipment`, `/factories`, `/franchise`, `/recipes`, `/journal`, `/workspace/finance`, `/workspace/analytics`, `/workspace/settings` |
| P1: 40 Free Bakery Tools | Done | All 40 tools interactive (`ToolsPage.tsx` + `ExtendedToolsWorkspace.tsx` + `toolsEngine.ts`) |
| P1: 16 Intelligence Engines (incl. #16 `BAKERA LINGUA`) | Done | Executable via `POST /api/intelligence/run` and `/workspace/analytics` |
| P1: PayOS v2 HMAC Adapter & Resend 6-Language Email Adapter | Done | Strict Demo/Live separation (`PAYOS_LIVE_ENABLED`, `ALLOW_LIVE_EMAILS`) |
| P1: Deterministic Stage A/B Demo Seeder (Blocked in Prod) | Done | `src/db/seedScale.ts` |
| P1: GitHub Actions CI (`bun.lock`) & External Services Setup Docs | Done | `.github/workflows/ci.yml`, `EXTERNAL_SERVICES_SETUP.md` |
