# BAKERA Database Schema & Migrations

Provisioned on **Cloud SQL for PostgreSQL** (`asia-southeast1`, `ai-studio-dff03105`) via Drizzle Kit (`src/db/schema.ts`, `src/db/drizzle.config.ts`).

## Live Verified Tables (21 Total)
1. `users` — Firebase UID, email, full name, loyalty points, membership tier, active role, preferred language.
2. `organizations` — Multi-tenant bakeries, home bakers (with `hide_exact_address`), factories, suppliers, academies, geo coordinates, certifications.
3. `organization_members` — Multi-role tenant membership mapping.
4. `branches` — Multi-branch retail/kitchen locations.
5. `products` — Retail, BAKERA Fresh rescue, and B2B wholesale/OEM products with stock, MOQ, variants, allergens.
6. `cake_designs` — Saved 3D Cake Studio configurations, structural feasibility status, and AI concept notes.
7. `cake_requests` — Customer custom cake tenders with servings, event date, and budget bounds.
8. `cake_quotations` — Confidential per-bakery bids linked to `cake_requests`.
9. `orders` — Multi-channel orders (`marketplace`, `pos`, `custom_cake`, `wholesale`, `rescue`) with 16-state status and payment tracking.
10. `order_items` — Line items per order.
11. `order_events` — Auditable order state transition history.
12. `pos_shifts` — Retail POS shift opening cash, expected cash, actual cash reconciliation, and order totals.
13. `recipes` — Versioned recipes with JSON BOM ingredients, labor/energy/packaging/overhead/waste inputs, and computed unit cost.
14. `inventory_lots` — Multi-warehouse FEFO ingredient/packaging lots with expiry dates, reserved quantities, and reorder points.
15. `stock_movements` — Immutable ledger of receipts, production issues, and adjustments.
16. `equipment_assets` — Ovens, proofers, chillers, and mixers with utilization % and maintenance dates.
17. `manufacturing_orders` — 12-stage Smart Factory production orders tracking planned/actual/waste quantities.
18. `food_passports` — Public QR traceability records, ingredient lot provenance, allergens, and active/closed recall status.
19. `courses` — BAKERA Academy courses and workshops.
20. `community_posts` — Community showcase, recipes, events, competitions, and job posts.
21. `audit_logs` — Governance audit records for orders, recalls, and admin operations.

## Idempotent Seed
`ensureSeeded()` in `src/db/seed.ts` populates verified demo records lazily on first API access without overwriting existing rows.
