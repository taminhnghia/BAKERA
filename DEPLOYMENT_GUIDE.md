# BAKERA Deployment & Operations Guide

## Environment Variables (Server-Side Only)
See `.env.example` for the full list:
- `SQL_HOST`, `SQL_PORT`, `SQL_USER`, `SQL_PASSWORD`, `SQL_DB_NAME` (and `SQL_ADMIN_USER`, `SQL_ADMIN_PASSWORD` for Drizzle schema pushes).
- `GEMINI_API_KEY` — Enables live Gemini Interactions API (`gemini-helium`) for Cake Studio Concept Assistant and BAKERA AI Business Copilot (falls back cleanly to rule-based guidance if omitted).
- Optional future integrations: `PAYOS_CLIENT_ID`, `PAYOS_API_KEY`, `PAYOS_CHECKSUM_KEY`, `RESEND_API_KEY`, `VITE_MAP_STYLE_URL`.

## Build & Start
1. Install dependencies: `npm install`
2. Build frontend bundle: `npm run build`
3. Start production server (port 3000): `NODE_ENV=production npm start`
4. Verify health endpoint: `GET /api/health`

## External Services Requiring Configuration Before Commercial Production
- **PayOS**: Configure merchant keys and signed webhook verification to replace Demo Mode payments.
- **Resend / SMTP**: Configure verified domain sender for transactional emails.
- **Partner Adapters (NEXO ERP, BIZBOX, SOCIVI, Học Hành, NTRIP)**: Configure partner OAuth/API credentials where applicable.
