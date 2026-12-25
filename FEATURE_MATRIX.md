# FEATURE MATRIX — BAKERA V1.2.1 (SMP10)

| Module / Capability | Status | Persistence / Adapter |
| --- | --- | --- |
| Single Mode Resolver & Unified Capability Engine (`BAKERA_MODE`) | Active | `src/domain/modeEngine.ts` + `CapabilityProvider` + `/api/capabilities` (`no-store`) |
| Mode Diagnostics (zero secrets, conflict detection) | Active | `/experience` + `GET /api/diagnostics` (`no-store`) |
| Marketplace & Discovery (3,000 demo products / 32 groups / 160 subcategories) | Interactive | PostgreSQL when configured, Experience Mode catalog otherwise (`checkoutDisabled: false`) |
| Product Master Data 360 & Multi-Image Gallery Lightbox | Interactive | `src/domain/demoCatalog.ts` + `src/domain/mediaAssets.ts` (26 real SHA-256 verified files) |
| Product Card V3 + Smart Quick Configuration Sheet | Interactive | Hover secondary image, dots, variant/accessory/note picker, live price |
| Multi-Vendor Cart & Checkout (Simulated A→Z, strictly guarded) | Interactive | `POST /api/orders/multi-vendor` (DB) + isolated `Demo Transaction Adapter` only when `canCreateDemoOrder: true` |
| Dynamic Homepage Engine & 7-group Mega Menu Pro | Interactive | Central CMS API (`/api/public/cms/config`, `/api/cms/*`) with Draft/Publish/Schedule/Rollback |
| Experience Center 2.0 (10 role cards, Demo Orders Lifecycle, Reset Demo Data) | Interactive | `/experience` + `/api/simulate/service` + `/api/public/media-manifest` |
| Moments, Party Planner, Office, Subscriptions, Favorites | Interactive | Client state (`localStorage`) in Experience Mode |
| Cake Studio 2D/3D (108 shapes, 84 pipings, offline preview) | Interactive | Three.js lazy chunk + JSON export |
| Geo Map 3.0 (500 bakeries, 34 provinces, `home_baker` privacy mask) | Interactive | MapLibre lazy chunk + list fallback |
| ERP / POS / CRM / Inventory / Finance / Growth / Admin | Interactive | Collapsible sidebar + `Ctrl/Cmd+K` Command Palette + RBAC |
| API Cache Security | Hardened | Explicit public allowlist + URL normalization + `authScope` isolation (`src/lib/apiClient.ts`) |
| Live Payments / Email / SMS / Production DB | Pending Config | Central status view in `/experience` & `/api/admin/system-config` |
