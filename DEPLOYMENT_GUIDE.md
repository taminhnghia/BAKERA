# BAKERA Deployment Guide (Local, AI Studio & Vercel)

## 1. Architecture Separation (Vercel + Local Compatible)
- `src/server/app.ts`: Exports `createApp()` Express application factory (no `app.listen()`).
- `server.ts`: Local/AI Studio entry point calling `createApp()`, mounting Vite middleware (dev) or static `dist/` (prod), and listening on port `3000`.
- `api/index.ts`: Vercel Serverless Function entry point exporting the Express app for `/api/*`.
- `vercel.json`: Routes `/api/(.*)` to `/api/index.ts` while rewriting nested React Router paths to `/index.html` without intercepting `/api/*`, `/assets/*`, or `/src/assets/*`.

## 2. Database Pool Hardening (`src/db/index.ts`)
- Honors explicit `SQL_PORT` (default `5432`), `SQL_HOST`, `SQL_USER`, `SQL_PASSWORD`, `SQL_DB_NAME`, or `DATABASE_URL`.
- Supports TLS via `SQL_SSL=true`.
- Automatically caps `SQL_POOL_MAX` to `3` when `VERCEL=1` (serverless) and `10` locally, with connection & idle timeouts.

## 3. Local Development
```bash
bun install
bun run dev
```

## 4. Verification Before Deploy
```bash
bun run lint
bun run test
bun run build
```

## 5. Vercel Production Checklist
1. Connect GitHub repository `taminhnghia/BAKERA` in Vercel.
2. Set **Node.js Version** = `22.x` in Project Settings → General (also pinned in `package.json` `engines.node`), Build Command = `npm run build`, and Output Directory = `dist`.
3. Add all environment variables listed in `.env.example` (`NODE_ENV=production`, `DEMO_MODE=false`, `SQL_SSL=true`, `SQL_POOL_MAX=3`, PostgreSQL credentials, `GEMINI_API_KEY`).
4. Add the deployed Vercel domain to Firebase Console → Authentication → Authorized Domains.
5. Verify `/api/health` returns `200`, `/api/orders` unauthenticated returns `401`, `/api/public/recipes` returns `200`, and nested routes (`/tools/bakery-cost-calculator`, `/workspace/dashboard`, `/suppliers`) load without 404.
