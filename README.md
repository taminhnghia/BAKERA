# BAKERA — Global Bakery Industry Ecosystem

**Tagline**: *Kỷ nguyên mới của ngành bánh* / *A New Era of Baking*

BAKERA is a unified, full-stack Bakery Industry Operating System built on React 19, Vite 8, Express (`server.ts`), Cloud SQL for PostgreSQL (Drizzle ORM), Firebase Authentication, Three.js, MapLibre GL JS, Recharts, and server-side Gemini Interactions API.

## Core Modules Implemented
- **Consumer & Artisan Marketplace (`/market`, `/fresh`, `/wholesale`, `/product/:slug`, `/bakery/:slug`)**: Multi-vendor bakery discovery, BAKERA Fresh same-day rescue with expiry filtering, B2B wholesale/supplier/OEM listings, and Bakery 360 profiles.
- **BAKERA GEO Engine (`/map`)**: MapLibre GL JS geospatial map with Haversine distance sorting, layer/city filters, and Home Baker private address masking.
- **BAKERA AI 3D Cake Studio (`/cake-studio`) & Quotation Hub (`/cake-requests`)**: Interactive Three.js 3D cake configurator (1–4 tiers, shapes, flavors, fillings, gold pearl accents, inscription plaque), live structural pricing/deposit estimator, Gemini AI concept generator, and confidential multi-bakery bidding.
- **20 Free Bakery Business Tools (`/tools`, `/tools/:slug`)**: COGS, Gross Margin vs Markup, Ingredient Unit Converter, Pan Size Converter, Recipe Scaling, Baker's %, Dough Hydration, Cake Servings, Nutrition Estimator, Oven Electricity, Direct Labor, Break-Even, Production Capacity, Product Label Generator, Traceability QR, Ingredient MRP, Delivery Fee, Back-Scheduling, Startup Capital, and Business Plan P&L.
- **Unified Business ERP & Admin Console (`/workspace/*`, `/admin`)**: Live PostgreSQL BI Dashboard + 15 Intelligence Engines + BAKERA AI Business Copilot, Touch Counter POS with Shift Open/Close cash reconciliation, 16-state Order State Machine, Smart Factory 12-stage Production & Equipment tracking, Versioned Recipes/BOM/Costing, Multi-Warehouse FEFO Inventory with immutable Stock Movements, Food Passport QR & Recall Management, and 30-Role RBAC + Audit Logs.
- **5-Language Support**: Vietnamese (`vi`, default), English (`en`), Simplified Chinese (`zh-CN`), Japanese (`ja`), Korean (`ko`).

## Quick Commands
- `npm run dev` — Start Express + Vite dev middleware on port 3000.
- `npm run build` — Production Vite bundle.
- `npm run lint` — TypeScript strict type-check (`tsc --noEmit`).
- `npm test` — Execute Vitest automated test suite.
