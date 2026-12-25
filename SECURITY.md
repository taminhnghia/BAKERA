# BAKERA Security & Privacy Baseline

## Authentication & RBAC
- Firebase Authentication handles real user sign-in; server verifies Bearer ID tokens via `firebase-admin` (`src/lib/firebase-admin.ts`).
- 30 BAKERA roles and granular permissions are enforced in `src/domain/roles.ts` and `src/middleware/auth.ts`.
- Demo role override header (`x-bakera-role`) is disabled when `NODE_ENV=production`.

## Secrets & Environment Isolation
- All database credentials (`SQL_HOST`, `SQL_USER`, `SQL_PASSWORD`, `SQL_DB_NAME`) and AI keys (`GEMINI_API_KEY`) stay strictly server-side.
- No API key entry UI exists in the frontend.

## Data & Operational Protections
- **SQL Injection Prevention**: Parameterized Drizzle ORM queries everywhere.
- **Input Validation**: Zod schemas validate write payloads on orders, cake designs, cake requests, quotations, preferences, and community posts.
- **Home Baker Privacy**: Exact street addresses for organizations with `hideExactAddress = true` are masked before returning public payloads.
- **Quotation Confidentiality**: Competing bakeries cannot view rival quotations when querying `/api/cake-requests?orgId=...`.
- **Payment Honesty**: All checkout flows operate in clearly labeled Demo Mode until verified PayOS credentials and webhook signatures are configured.
