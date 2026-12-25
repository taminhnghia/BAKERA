# BAKERA System Architecture

## Unified Single-Platform Design
BAKERA runs as one unified web application and API server (`server.ts`, port `3000`). All 30 roles operate inside one platform using role-based access control (`src/domain/roles.ts`) across public discovery, customer account, business ERP workspace, and platform administration routes.

## Technology Stack
- **Frontend**: React 19, TypeScript, Tailwind CSS v4, React Router v7, Three.js (3D Cake Studio), MapLibre GL JS (GEO Map), Recharts (BI Analytics).
- **Backend**: Node.js + Express (`server.ts`), Zod request validation, Drizzle ORM, `pg` connection pool, Firebase Admin ID token verification.
- **Database**: Cloud SQL for PostgreSQL (`asia-southeast1`, instance `ai-studio-dff03105`) with 21 normalized tables in `public` schema.
- **AI Layer**: Server-side `@google/genai` Interactions API (`ai.interactions.create`, model `gemini-helium`, `store: false`) for `/api/ai/cake-concept` and `/api/ai/copilot`, with deterministic rule-based fallback when `GEMINI_API_KEY` is unset.

## Domain Guardrails
- **16-State Order Machine** (`src/domain/engines.ts`): Enforced server-side on `PATCH /api/orders/:id/transition`.
- **FEFO & Negative-Stock Guard**: Stock adjustments reject negative available stock (`qtyOnHand - qtyReserved < 0`) and append immutable `stock_movements`.
- **Confidential Quotations**: `/api/cake-requests?orgId=...` hides competing bakeries' quotes.
- **Home Baker Privacy**: Organizations with `hideExactAddress = true` mask exact street addresses on public APIs.
