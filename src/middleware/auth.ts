import type { NextFunction, Request, Response } from 'express';
import type { DecodedIdToken } from 'firebase-admin/auth';
import { eq } from 'drizzle-orm';
import { adminAuth } from '../lib/firebase-admin.ts';
import { db } from '../db/index.ts';
import { organizationMembers, users } from '../db/schema.ts';
import { BAKERA_ROLES, hasPermission, type BakeraRoleId, type Permission } from '../domain/roles.ts';

export interface OrgMembershipContext {
  organizationId: number;
  role: BakeraRoleId;
  branchName: string;
  status: string;
}

export interface AuthRequest extends Request {
  user?: DecodedIdToken;
  dbUserId?: number;
  activeRole?: BakeraRoleId;
  activeOrgId?: number | null;
  memberships?: OrgMembershipContext[];
  isDemoSession?: boolean;
}

const PRIVILEGED_PLATFORM_EMAILS = new Set(
  (process.env['PLATFORM_ADMIN_EMAILS'] || 'taminhnghia.com@gmail.com')
    .split(',')
    .map((e) => e.trim().toLowerCase())
    .filter(Boolean),
);

/**
 * Explicit DEMO_MODE gate. Never active in production (NODE_ENV === 'production').
 */
export function isDemoModeEnabled(): boolean {
  return process.env['NODE_ENV'] !== 'production' && process.env['DEMO_MODE'] === 'true';
}

export function isValidRoleId(role: string): role is BakeraRoleId {
  return BAKERA_ROLES.some((r) => r.id === role);
}

export function isPlatformAdminRole(role?: string): boolean {
  return role === 'super_administrator' || role === 'platform_administrator';
}

export function canAssignOwnRole(
  requestedRole: BakeraRoleId,
  memberships: OrgMembershipContext[],
  isPlatformAdmin: boolean,
): boolean {
  if (isPlatformAdmin) return true;
  if (requestedRole === 'consumer' || requestedRole === 'student') return true;
  return memberships.some((m) => m.status === 'active' && m.role === requestedRole);
}

/**
 * Loads server-side user identity and verified organization memberships from PostgreSQL.
 * Never trusts role or organizationId supplied by client headers in production.
 */
async function hydrateUserContext(req: AuthRequest): Promise<void> {
  if (!req.user) {
    req.activeRole = 'guest';
    req.activeOrgId = null;
    req.memberships = [];
    return;
  }

  const uid = req.user.uid;
  const email = (req.user.email || 'member@bakera.vn').toLowerCase();
  const fullName = req.user.name || email.split('@')[0];
  const isBootstrapAdmin = PRIVILEGED_PLATFORM_EMAILS.has(email);
  const initialRole: BakeraRoleId = isBootstrapAdmin ? 'super_administrator' : 'consumer';

  const [dbUser] = await db
    .insert(users)
    .values({
      uid,
      email,
      fullName,
      activeRole: initialRole,
      activeOrgId: isBootstrapAdmin ? 1 : null,
    })
    .onConflictDoUpdate({
      target: users.uid,
      set: {
        email,
        updatedAt: new Date(),
      },
    })
    .returning();

  const memberRows = await db
    .select()
    .from(organizationMembers)
    .where(eq(organizationMembers.userId, dbUser.id));

  const memberships: OrgMembershipContext[] = memberRows
    .filter((m) => m.status === 'active' && isValidRoleId(m.role))
    .map((m) => ({
      organizationId: m.organizationId,
      role: m.role as BakeraRoleId,
      branchName: m.branchName,
      status: m.status,
    }));

  // Ensure platform owner retains verified membership on org 1 for administrative operations
  if (isBootstrapAdmin && memberships.length === 0) {
    memberships.push({
      organizationId: 1,
      role: 'super_administrator',
      branchName: 'Flagship',
      status: 'active',
    });
  }

  req.dbUserId = dbUser.id;
  req.memberships = memberships;

  // Derive effective role strictly from server-side database state (least-privileged default: consumer)
  const storedRole = isValidRoleId(dbUser.activeRole) ? dbUser.activeRole : 'consumer';
  if (isBootstrapAdmin) {
    req.activeRole = storedRole;
  } else if (canAssignOwnRole(storedRole, memberships, false)) {
    req.activeRole = storedRole;
  } else {
    req.activeRole = memberships[0]?.role ?? 'consumer';
  }

  req.activeOrgId =
    dbUser.activeOrgId && (isPlatformAdminRole(req.activeRole) || memberships.some((m) => m.organizationId === dbUser.activeOrgId))
      ? dbUser.activeOrgId
      : memberships[0]?.organizationId ?? null;
}

/**
 * Attaches verified user context when a Bearer token is present, otherwise sets guest context.
 * Strictly ignores x-bakera-demo-role unless DEMO_MODE=true and NODE_ENV !== 'production'.
 */
export const optionalAuth = async (
  req: AuthRequest,
  _res: Response,
  next: NextFunction,
): Promise<void> => {
  const authHeader = req.headers.authorization;
  if (authHeader && authHeader.startsWith('Bearer ')) {
    const token = authHeader.slice('Bearer '.length).trim();
    if (token) {
      try {
        req.user = await adminAuth.verifyIdToken(token);
        await hydrateUserContext(req);
      } catch {
        req.user = undefined;
        req.activeRole = 'guest';
        req.memberships = [];
      }
    }
  } else {
    req.activeRole = 'guest';
    req.activeOrgId = null;
    req.memberships = [];
  }

  // Isolated demo role override ONLY when DEMO_MODE=true and non-production
  const demoRoleHeader = req.headers['x-bakera-demo-role'];
  if (isDemoModeEnabled() && typeof demoRoleHeader === 'string' && isValidRoleId(demoRoleHeader)) {
    req.activeRole = demoRoleHeader;
    req.isDemoSession = true;
    if (!req.activeOrgId) req.activeOrgId = 1;
    if (!req.memberships || req.memberships.length === 0) {
      req.memberships = [{ organizationId: 1, role: demoRoleHeader, branchName: 'Flagship', status: 'active' }];
    }
  }

  next();
};

/**
 * Enforces verified Firebase Authentication. Returns 401 for unauthenticated requests.
 * In non-production DEMO_MODE=true, allows explicit synthetic demo header x-bakera-demo-role.
 */
export const requireAuth = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  const authHeader = req.headers.authorization;
  if (authHeader && authHeader.startsWith('Bearer ')) {
    const token = authHeader.slice('Bearer '.length).trim();
    if (!token) {
      res.status(401).json({ error: 'Unauthorized: Empty bearer token.' });
      return;
    }
    try {
      req.user = await adminAuth.verifyIdToken(token);
      await hydrateUserContext(req);
      // Optional demo role switch in explicit non-production DEMO_MODE only
      const demoRoleHeader = req.headers['x-bakera-demo-role'];
      if (isDemoModeEnabled() && typeof demoRoleHeader === 'string' && isValidRoleId(demoRoleHeader)) {
        req.activeRole = demoRoleHeader;
        req.isDemoSession = true;
      }
      next();
      return;
    } catch (error) {
      console.error('Error verifying Firebase ID token:', error);
      res.status(401).json({ error: 'Unauthorized: Invalid or expired session token.' });
      return;
    }
  }

  // Never allow unauthenticated access in production or when DEMO_MODE is not explicitly true
  if (isDemoModeEnabled()) {
    const demoRoleHeader = req.headers['x-bakera-demo-role'];
    if (typeof demoRoleHeader === 'string' && isValidRoleId(demoRoleHeader)) {
      req.activeRole = demoRoleHeader;
      req.activeOrgId = 1;
      req.memberships = [{ organizationId: 1, role: demoRoleHeader, branchName: 'Flagship', status: 'active' }];
      req.isDemoSession = true;
      next();
      return;
    }
  }

  res.status(401).json({
    error: 'Unauthorized: Authentication is required to access this resource.',
    code: 'AUTH_REQUIRED',
  });
};

/**
 * Enforces server-side RBAC permission check against the resolved user role.
 */
export function requirePermission(permission: Permission) {
  return (req: AuthRequest, res: Response, next: NextFunction): void => {
    const role = req.activeRole || 'guest';
    if (!hasPermission(role, permission)) {
      res.status(403).json({
        error: `Forbidden: Role "${role}" does not hold permission "${permission}".`,
        code: 'PERMISSION_DENIED',
      });
      return;
    }
    next();
  };
}

/**
 * Enforces multi-tenant organization membership. Never trusts client organizationId blindly.
 */
export function requireOrganizationMembership(orgIdResolver?: (req: AuthRequest) => number | null) {
  return (req: AuthRequest, res: Response, next: NextFunction): void => {
    if (isPlatformAdminRole(req.activeRole)) {
      next();
      return;
    }

    const rawOrgId = orgIdResolver
      ? orgIdResolver(req)
      : Number(req.body?.organizationId || req.query?.organizationId || req.params?.organizationId || req.activeOrgId || 0);

    const memberships = req.memberships || [];
    if (memberships.length === 0) {
      res.status(403).json({
        error: 'Forbidden: Active organization membership is required.',
        code: 'ORG_MEMBERSHIP_REQUIRED',
      });
      return;
    }

    if (rawOrgId && !memberships.some((m) => m.organizationId === rawOrgId)) {
      res.status(403).json({
        error: 'Forbidden: Cross-tenant organization access is denied.',
        code: 'CROSS_TENANT_DENIED',
      });
      return;
    }

    next();
  };
}

/**
 * Enforces branch access for branch-scoped staff (cashiers, branch managers).
 */
export function requireBranchAccess(branchResolver?: (req: AuthRequest) => string | null) {
  return (req: AuthRequest, res: Response, next: NextFunction): void => {
    if (
      isPlatformAdminRole(req.activeRole) ||
      req.activeRole === 'bakery_owner' ||
      req.activeRole === 'enterprise_manager' ||
      req.activeRole === 'franchise_owner'
    ) {
      next();
      return;
    }

    const requestedBranch = branchResolver
      ? branchResolver(req)
      : String(req.body?.branchName || req.query?.branchName || '').trim();
    if (!requestedBranch) {
      next();
      return;
    }

    const memberships = req.memberships || [];
    const allowed = memberships.some(
      (m) => m.branchName === '*' || m.branchName.toLowerCase() === requestedBranch.toLowerCase(),
    );
    if (!allowed) {
      res.status(403).json({
        error: `Forbidden: Access denied for branch "${requestedBranch}".`,
        code: 'BRANCH_ACCESS_DENIED',
      });
      return;
    }
    next();
  };
}

/**
 * Helper to validate resource ownership inside handlers after fetching a DB row.
 */
export function canAccessOrganizationResource(req: AuthRequest, resourceOrgId: number): boolean {
  if (isPlatformAdminRole(req.activeRole)) return true;
  return (req.memberships || []).some((m) => m.organizationId === resourceOrgId);
}

export function getAllowedOrganizationIds(req: AuthRequest): number[] | 'all' {
  if (isPlatformAdminRole(req.activeRole)) return 'all';
  return (req.memberships || []).map((m) => m.organizationId);
}
