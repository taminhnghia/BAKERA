# PRODUCTION READINESS — BAKERA V1.2.0 (SMP09 ULTRA)

| Service / Layer | Current Status | Action Required for Live Production |
| --- | --- | --- |
| Database (PostgreSQL / Drizzle) | Optional in Experience Mode | Set `DATABASE_URL` (or `SQL_*`) and run migrations + seed |
| Auth (Firebase + Node `crypto` RS256) | Ready | Verify Firebase authorized domain matches production URL |
| Payments (PayOS / QR) | Simulated in Experience Mode | Configure real merchant keys & webhook signature verification |
| Email / SMS / Push | Simulation Adapter | Configure transactional provider credentials |
| Central CMS Store | Server memory store | Persist `cmsStore.ts` snapshots to PostgreSQL table for multi-instance durability |
| Demo Orders (`demoTransactionAdapter`) | Isolated `localStorage` | Never mixed with live PostgreSQL orders |
| Media Assets | 26 verified local JPEGs | Move to CDN/S3 with WebP/AVIF resizing for >10,000 image scale |
| Commercial Production Gate | Protected | Set `COMMERCIAL_PRODUCTION=true` to enforce 503 on missing DB & admin RBAC on CMS |

Check live service statuses anytime at `/experience` (`GET /api/admin/system-config`). No secret keys are ever exposed to the frontend.
