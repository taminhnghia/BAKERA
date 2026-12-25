# BAKERA Implementation Tracker

Status legend: **Implemented & Verified** (real DB/API/UI working), **Demo / Simulated** (explicitly labeled non-production external adapter), **Future Phase** (not yet activated for live billing/external webhooks).

| Module | Status | Notes |
| --- | --- | --- |
| Brand System (5 Colors, Zero-Gradient Logos, 5 Languages) | Implemented & Verified | VI default; 100% key parity verified across `vi`, `en`, `zh-CN`, `ja`, `ko` |
| Cloud SQL PostgreSQL (21 Tables) & Idempotent Seed | Implemented & Verified | Provisioned in `asia-southeast1`, schema pushed & verified |
| Firebase Auth + 30-Role RBAC Matrix | Implemented & Verified | Google Sign-In via Firebase + Demo Role Switcher in workspace |
| Consumer Marketplace, Fresh Rescue & B2B Wholesale | Implemented & Verified | Live PostgreSQL catalog, search, filters, cart & checkout |
| BAKERA GEO Map (MapLibre GL JS + Haversine) | Implemented & Verified | Home Baker privacy masking enforced server-side |
| BAKERA AI 3D Cake Studio (Three.js + Gemini) | Implemented & Verified | Interactive 3D cake, live structural quote, Gemini concept + fallback |
| Custom Cake Quotation Hub | Implemented & Verified | Confidential quotes + 1-click accept creating Order + Manufacturing Order |
| 20 Free Bakery Business Tools | Implemented & Verified | All 20 calculators functional with reset, copy report & disclaimers |
| Touch Counter POS & Shift Reconciliation | Implemented & Verified | Live stock deduction, shift cash totals, printable receipt |
| 16-State Order Management | Implemented & Verified | Server-enforced transition matrix & `order_events` timeline |
| Smart Factory (12 Stages) & Equipment Assets | Implemented & Verified | Live stage progression and oven utilization dashboard |
| Recipes, BOM, Costing & Scaling | Implemented & Verified | Gross Margin vs Markup, Baker's %, waste, circular BOM guard |
| Multi-Warehouse FEFO Inventory & Ledger | Implemented & Verified | Blocks negative available stock; immutable `stock_movements` |
| Food Passport QR & Recall Management | Implemented & Verified | Public `/passport/:code` synced live with Recall trigger/closure |
| Live BI Analytics, 15 Intelligence Engines & AI Copilot | Implemented & Verified | Live PostgreSQL aggregations + server-side Gemini Copilot |
| Academy, Community & 7-Plan Pricing | Implemented & Verified | DB-backed courses/posts; pricing plans clearly labeled Demo Mode |
| PayOS Live Payments & External Partner Webhooks | Demo / Simulated | Demo checkout only; requires merchant API keys & webhook verification |
| Resend Live Transactional Email | Future Phase | Documented in `.env.example`; not sending real external emails |
