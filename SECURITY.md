# BAKERA Security Architecture & SMP03 Audit Remediation

## 1. Authentication & Authorization (Zero-Trust Server Enforcement)
- **Strict Route Protection**: All private business endpoints (`GET /api/orders`, `GET /api/inventory`, `GET /api/recipes`, `GET /api/manufacturing`, `GET /api/pos/shifts`, `GET /api/analytics/overview`, `GET /api/food-passports`, `GET /api/admin/overview`, `POST /api/ai/copilot`, `POST /api/intelligence/run`, and all state-mutating business routes) require `requireAuth`, `requirePermission(...)`, and `requireOrganizationMembership`.
- **No Unauthenticated Business Reads**: Unauthenticated requests to private ERP endpoints return `401 AUTH_REQUIRED`.
- **RBAC Enforcement**: Users lacking the required permission return `403 FORBIDDEN`.
- **Multi-Tenant Isolation**: Queries and mutations validate the caller's verified `organization_members` records (`canAccessOrganizationResource`, `getAllowedOrganizationIds`) rather than trusting frontend-supplied `organizationId`, `userId`, or `role`. Cross-tenant requests return `403 TENANT_FORBIDDEN`.
- **Audit Logging**: Order transitions, inventory adjustments, recalls, staff invitations, organization registrations, PayOS webhooks, and account deletion requests are written to PostgreSQL `audit_logs`.

## 2. Demo Role & Production Role Separation
- Unauthenticated frontend visitors always start as `guest` (removed unsafe default `bakery_owner`).
- Newly registered accounts default to least-privileged `consumer` in both Drizzle schema (`users.activeRole`) and server hydration (`hydrateUserContext`).
- Initial platform administration is restricted to `PLATFORM_ADMIN_EMAILS` (default `taminhnghia.com@gmail.com`).
- `PATCH /api/me/preferences` validates role switches strictly against `canAssignOwnRole` and rejects self-escalation (`403 ROLE_ESCALATION_BLOCKED`). Updating `preferredLang` never modifies roles.
- `x-bakera-demo-role` is ignored whenever `NODE_ENV === 'production'` or `DEMO_MODE !== 'true'`.

## 3. Transactional & Financial Integrity
- `POST /api/orders` runs inside `db.transaction`, looks up authoritative catalog prices from PostgreSQL (never trusting client `unitPriceVnd`), enforces atomic stock deduction (`stock_qty >= qty`), checks `Idempotency-Key` to prevent duplicate orders, and updates active POS shift totals atomically.
- `POST /api/inventory/adjust` executes inside `db.transaction` and rejects adjustments that would make available stock negative.
- `POST /api/food-passports/:id/recall` updates the passport, writes `audit_logs`, and active recalls automatically hide affected products from public `GET /api/products`.
- PayOS v2 webhooks verify HMAC-SHA256 signatures using `crypto.timingSafeEqual` and reject tampered payloads with `401 INVALID_SIGNATURE`.

## 4. Public vs Confidential Data Separation
- Public recipe browsing uses `/api/public/recipes`, stripping internal cost fields (`computedTotalCostVnd`, `computedUnitCostVnd`, `laborRatePerHourVnd`, `unitCostVnd`).
- Public Food Passport verification uses `/api/food-passports/:code` without exposing internal ERP records.
