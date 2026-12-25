# BAKERA Firestore Security Specification (Phase 0 TDD)

## 1. Data Invariants
1. Every document under `/users/{userId}` can only be read, created, or updated by the verified owner (`request.auth.uid == userId && request.auth.token.email_verified == true`).
2. Privileged RBAC fields (`role`, `activeRole`, `isAdmin`, `organizationId`) are strictly forbidden in client-writable Firestore profile documents — authoritative roles live exclusively in PostgreSQL via server-verified API routes.
3. Every `/users/{userId}/savedDesigns/{designId}` subcollection document requires the parent `/users/{userId}` document to exist (Master Gate), matches `ownerId == userId == request.auth.uid`, and enforces strict field allowlists (`hasAll`/`hasOnly`) and size bounds.
4. No client-side `list` query is allowed on `/users` (prevents user enumeration). `list` on `/users/{userId}/savedDesigns` strictly enforces `resource.data.ownerId == request.auth.uid`.
5. Timestamps (`createdAt`, `updatedAt`) must equal `request.time` on create/update, and `ownerId`/`uid`/`createdAt` are immutable after creation.

## 2. Dirty Dozen Attack Payloads (All Must Return PERMISSION_DENIED)
1. **Cross-user profile read**: User A calls `get('/users/userB')`.
2. **Self-assigned admin role**: User A writes `{ uid: 'userA', displayName: 'A', preferredLang: 'vi', isAdmin: true, createdAt: now, updatedAt: now }` (shadow field rejected by `hasOnly`).
3. **Unverified email write**: User A with `email_verified: false` attempts to create `/users/userA`.
4. **UID spoofing**: User A writes `/users/userA` with `uid: 'userB'`.
5. **User enumeration**: User A calls `list('/users')`.
6. **Oversized displayName**: User A writes 200-char `displayName` (exceeds `maxLength: 120`).
7. **Unsupported locale injection**: User A writes `preferredLang: 'xx-INVALID'`.
8. **Forged client timestamp**: User A writes `createdAt` in the past instead of `request.time`.
9. **Orphaned saved design**: User A creates `/users/userA/savedDesigns/d1` without parent `/users/userA` existing.
10. **Cross-tenant saved design write**: User A writes `/users/userB/savedDesigns/d1`.
11. **ID poisoning**: User A writes `/users/userA/savedDesigns/bad$id!with*spaces` (rejected by `isValidId`).
12. **Immutable owner mutation**: User A updates `/users/userA/savedDesigns/d1` changing `ownerId` or `createdAt`.
