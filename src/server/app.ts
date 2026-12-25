import express, { type Express } from 'express';
import { and, desc, eq, inArray, or, sql } from 'drizzle-orm';
import { z } from 'zod';
import { db, getDatabaseConfigSummary } from '../db/index.ts';
import {
  auditLogs,
  branches,
  cakeDesigns,
  cakeQuotations,
  cakeRequests,
  communityPosts,
  courses,
  equipmentAssets,
  foodPassports,
  inventoryLots,
  manufacturingOrders,
  orderEvents,
  orderItems,
  organizationMembers,
  organizations,
  orders,
  posShifts,
  products,
  recipes,
  stockMovements,
  users,
} from '../db/schema.ts';
import { ensureSeeded } from '../db/seed.ts';
import {
  canAccessOrganizationResource,
  canAssignOwnRole,
  getAllowedOrganizationIds,
  isDemoModeEnabled,
  isPlatformAdminRole,
  isValidRoleId,
  optionalAuth,
  requireAuth,
  requireBranchAccess,
  requireOrganizationMembership,
  requirePermission,
  type AuthRequest,
} from '../middleware/auth.ts';
import {
  calculateRecipeCost,
  canTransitionOrder,
  estimateCakeDesign,
  estimateDeliveryFeeVnd,
  executeIntelligenceEngine,
  haversineDistanceKm,
  INTEGRATION_ADAPTERS,
  PRODUCTION_STAGES,
  SIXTEEN_INTELLIGENCE_ENGINES,
  type IntelligenceEngineCode,
} from '../domain/engines.ts';
import { BAKERA_ROLES, hasPermission } from '../domain/roles.ts';
import { SUPPORTED_LOCALES, type SupportedLocale } from '../domain/i18n.ts';
import { generateCakeConceptWithGemini, runBakeraCopilot } from './gemini.ts';
import { createPayosPaymentLink, getPayosConfigStatus, verifyPayosWebhookSignature } from './payos.ts';
import { getEmailProviderStatus, getNotificationHistory, sendTransactionalEmail } from './email.ts';
import { MEDIA_ASSET_REGISTRY, detectExactDuplicates } from '../domain/mediaAssets.ts';
import {
  getCmsAdminSnapshot,
  getPublicCmsConfig,
  publishCmsDraft,
  rollbackCmsVersion,
  saveCmsDraft,
  scheduleCmsDraft,
  unpublishCms,
} from './cmsStore.ts';
import {
  ALL_SUBCATEGORIES_160,
  MARKETPLACE_CATEGORIES,
  MARKETPLACE_GROUPS_32,
  PRODUCT_TAXONOMY,
  resolveProvinceCoords,
  SERVICE_DEFINITIONS,
  VIETNAM_PROVINCES_34,
} from '../domain/taxonomy.ts';
import {
  getDemoFallbackBakeries,
  getDemoFallbackCatalog,
  normalizeSearchText,
  type MarketplaceProductDTO,
} from '../domain/demoCatalog.ts';
import {
  evaluatePromoCode,
  expandDiscoveryQuery,
  getCakeDesignTemplates,
  getOccasionCollections,
  getOfficeCombos,
  getPromoPrograms,
  MOMENT_OCCASIONS,
} from '../domain/consumerCollections.ts';
import {
  CONTENT_COMMERCE_ARTICLES,
  DEFAULT_COMMERCE_GRAPH_EDGES,
  getCategoryDiscovery360,
  getRelatedArticles,
  getSmartCrossSells,
  getSmartUpsells,
  recommendProducts,
  type CommerceGraphEdge,
} from '../domain/commerceGraph.ts';
import {
  buildSystemConfigStatus,
  EXPERIENCE_ROLE_CARDS,
  resolveExperienceMode,
  runServiceSimulation,
  UNLOCKED_EXPERIENCE_MODULES,
  type SimulatedServiceName,
  type SimulationOutcome,
} from '../domain/experienceConfig.ts';
import {
  buildCapabilities,
  CACHE_VERSION,
  resolveOperatingMode,
  type BakeraCapabilities,
} from '../domain/modeEngine.ts';
import { runScaleSeed } from '../db/seedScale.ts';

let activeSeedTask: Promise<Awaited<ReturnType<typeof runScaleSeed>>> | null = null;

function getServerCapabilities(dbHealthyOverride?: boolean): BakeraCapabilities {
  const dbSummary = getDatabaseConfigSummary();
  const dbConfigured = dbSummary.host !== 'unconfigured';
  const payosStatus = getPayosConfigStatus();
  return buildCapabilities({
    env: process.env,
    databaseConfigured: dbConfigured,
    databaseHealthy: dbHealthyOverride ?? dbConfigured,
    paymentConfigured: Boolean(payosStatus.configured),
    demoAdapterAvailable: true,
    deploymentVersion: '1.2.1',
  });
}

function isBetaFallbackAllowed(): boolean {
  const res = resolveOperatingMode(process.env);
  if (process.env['ALLOW_BETA_DEMO_FALLBACK'] === 'true') return true;
  if (res.operatingMode === 'PRODUCTION') return false;
  return getDatabaseConfigSummary().host === 'unconfigured';
}

function applyMarketplaceFilters(
  sourceList: MarketplaceProductDTO[],
  query: Record<string, unknown>,
) {
  const category = typeof query.category === 'string' ? query.category.trim() : '';
  const subCategory = typeof query.subCategory === 'string' ? query.subCategory.trim() : '';
  const city = typeof query.city === 'string' ? query.city.trim() : '';
  const search = typeof query.search === 'string' ? query.search.trim() : '';
  const rescue = query.rescue === 'true';
  const featured = query.featured === 'true';
  const wholesale = query.wholesale === 'true';
  const sameDay = query.sameDay === 'true';
  const occasion = typeof query.occasion === 'string' ? query.occasion.trim() : '';
  const audience = typeof query.audience === 'string' ? query.audience.trim() : '';
  const groupId = typeof query.groupId === 'string' ? query.groupId.trim() : '';
  const minPrice = query.minPrice !== undefined && query.minPrice !== '' ? Number(query.minPrice) : null;
  const maxPrice = query.maxPrice !== undefined && query.maxPrice !== '' ? Number(query.maxPrice) : null;
  const sort = typeof query.sort === 'string' ? query.sort : 'featured';
  const rawPage = Number(query.page);
  const rawLimit = Number(query.limit);
  const page = Number.isFinite(rawPage) && rawPage >= 1 ? Math.floor(rawPage) : 1;
  const limit = Number.isFinite(rawLimit) && rawLimit >= 1 ? Math.min(100, Math.floor(rawLimit)) : 24;

  let list = [...sourceList];

  if (audience === 'consumer') {
    const b2bCats = new Set(['Frozen Bakery Products', 'Flour', 'Dairy & Chocolate', 'Packaging', 'Bakery Equipment']);
    list = list.filter((p) => !p.isB2B && !b2bCats.has(p.category));
  } else if (audience === 'b2b') {
    const b2bCats = new Set(['Frozen Bakery Products', 'Flour', 'Dairy & Chocolate', 'Packaging', 'Bakery Equipment']);
    list = list.filter((p) => p.isB2B || b2bCats.has(p.category) || p.moq >= 2);
  }
  if (groupId && groupId !== 'all') {
    list = list.filter((p) => p.groupId === groupId);
  }
  if (category && category !== 'all') {
    const catNorm = normalizeSearchText(category);
    list = list.filter(
      (p) =>
        normalizeSearchText(p.category) === catNorm ||
        normalizeSearchText(p.subCategory) === catNorm ||
        normalizeSearchText(p.groupId || '') === catNorm,
    );
  }
  if (subCategory && subCategory !== 'all') {
    const subNorm = normalizeSearchText(subCategory);
    list = list.filter((p) => normalizeSearchText(p.subCategory).includes(subNorm));
  }
  if (occasion && occasion !== 'all') {
    const occNorm = normalizeSearchText(occasion);
    list = list.filter((p) =>
      (p.occasionTags || []).some((t) => normalizeSearchText(t) === occNorm) ||
      normalizeSearchText(p.name).includes(occNorm) ||
      normalizeSearchText(p.category).includes(occNorm),
    );
  }
  if (city && city !== 'all') {
    const cityNorm = normalizeSearchText(city);
    list = list.filter((p) => normalizeSearchText(p.bakeryCity).includes(cityNorm) || cityNorm.includes(normalizeSearchText(p.bakeryCity)));
  }
  if (search) {
    const expandedTerms = expandDiscoveryQuery(search);
    list = list.filter((p) => {
      const haystack = normalizeSearchText(
        `${p.name} ${p.nameEn} ${p.category} ${p.subCategory} ${p.bakeryName} ${p.description} ${(p.occasionTags || []).join(' ')} ${(p.dietary || []).join(' ')}`,
      );
      return expandedTerms.some((term) => haystack.includes(term));
    });
  }
  if (rescue) list = list.filter((p) => p.isRescueEligible && p.stockQty > 0 && p.rescuePriceVnd);
  if (featured) list = list.filter((p) => p.isFeatured);
  if (wholesale) list = list.filter((p) => p.moq >= 2);
  if (sameDay) list = list.filter((p) => p.sameDayEligible);
  if (minPrice !== null && Number.isFinite(minPrice) && minPrice >= 0) {
    list = list.filter((p) => (rescue && p.rescuePriceVnd ? p.rescuePriceVnd : wholesale ? p.wholesalePriceVnd : p.priceVnd) >= minPrice);
  }
  if (maxPrice !== null && Number.isFinite(maxPrice) && maxPrice > 0) {
    list = list.filter((p) => (rescue && p.rescuePriceVnd ? p.rescuePriceVnd : wholesale ? p.wholesalePriceVnd : p.priceVnd) <= maxPrice);
  }

  switch (sort) {
    case 'price_asc':
      list.sort((a, b) => a.priceVnd - b.priceVnd);
      break;
    case 'price_desc':
      list.sort((a, b) => b.priceVnd - a.priceVnd);
      break;
    case 'rating':
      list.sort((a, b) => b.rating - a.rating || Number(b.isFeatured) - Number(a.isFeatured));
      break;
    case 'newest':
      list.sort((a, b) => b.id - a.id);
      break;
    case 'featured':
    default:
      list.sort((a, b) => Number(b.isFeatured) - Number(a.isFeatured) || b.rating - a.rating || a.id - b.id);
      break;
  }

  const total = list.length;
  const totalPages = Math.max(1, Math.ceil(total / limit));
  const safePage = Math.min(page, totalPages);
  const offset = (safePage - 1) * limit;
  const paged = list.slice(offset, offset + limit);

  return { paged, total, page: safePage, limit, totalPages };
}

// In-memory idempotency cache for duplicate write suppression (per-instance + DB unique order numbers)
const idempotencyStore = new Map<string, { statusCode: number; body: unknown; createdAt: number }>();

function checkIdempotency(key: string | undefined) {
  if (!key) return null;
  const hit = idempotencyStore.get(key);
  if (!hit) return null;
  if (Date.now() - hit.createdAt > 15 * 60 * 1000) {
    idempotencyStore.delete(key);
    return null;
  }
  return hit;
}

function saveIdempotency(key: string | undefined, statusCode: number, body: unknown) {
  if (!key) return;
  if (idempotencyStore.size > 500) {
    const oldest = idempotencyStore.keys().next().value;
    if (oldest) idempotencyStore.delete(oldest);
  }
  idempotencyStore.set(key, { statusCode, body, createdAt: Date.now() });
}

function sanitizeOrgForPublic<T extends { hideExactAddress: boolean; address: string; district: string; city: string }>(org: T): T {
  if (org.hideExactAddress) {
    return {
      ...org,
      address: `Khu vực ${org.district}, ${org.city} (Bảo mật địa chỉ Home Baker)`,
    };
  }
  return org;
}

async function withSeed<T>(fn: () => Promise<T>): Promise<T> {
  await ensureSeeded();
  return fn();
}

export function createApp(): Express {
  const app = express();
  app.use(express.json({ limit: '2mb' }));

  // Security headers baseline
  app.use((_req, res, next) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    res.setHeader('Permissions-Policy', 'camera=(), microphone=()');
    next();
  });

  // ============================================================
  // HEALTH & SYSTEM CAPABILITIES (No DB probe required)
  // ============================================================
  app.get('/api/health', (_req, res) => {
    const dbSummary = getDatabaseConfigSummary();
    res.json({
      status: 'ok',
      version: '1.1.0',
      service: 'BAKERA Global Bakery Industry Ecosystem',
      demoMode: isDemoModeEnabled(),
      firebaseVerifier: 'node-crypto-rs256',
      betaDemoFallbackAllowed: isBetaFallbackAllowed(),
      languages: SUPPORTED_LOCALES,
      intelligenceEnginesCount: SIXTEEN_INTELLIGENCE_ENGINES.length,
      taxonomyCount: PRODUCT_TAXONOMY.length,
      servicesCount: SERVICE_DEFINITIONS.length,
      provincesCount: VIETNAM_PROVINCES_34.length,
      databaseMode: dbSummary.mode,
      databaseConfigured: dbSummary.host !== 'unconfigured',
      serverless: dbSummary.serverless,
      payos: getPayosConfigStatus().mode,
      email: getEmailProviderStatus().mode,
      timestamp: new Date().toISOString(),
    });
  });

  // ============================================================
  // AUTH, PROFILE, PREFERENCES & ACCOUNT WORKFLOWS
  // ============================================================
  app.get('/api/me', requireAuth, async (req: AuthRequest, res) => {
    try {
      await ensureSeeded();
      if (req.isDemoSession && !req.dbUserId) {
        res.json({
          user: {
            id: 0,
            uid: 'demo-sandbox',
            email: 'demo@bakera.vn',
            fullName: 'BAKERA Demo Sandbox',
            loyaltyPoints: 1250,
            membershipTier: 'Artisan',
            activeRole: req.activeRole || 'consumer',
            activeOrgId: req.activeOrgId || 1,
            preferredLang: 'vi',
          },
          memberships: req.memberships || [],
          demoMode: true,
          roles: BAKERA_ROLES,
        });
        return;
      }

      const [user] = await db.select().from(users).where(eq(users.id, req.dbUserId!)).limit(1);
      res.json({
        user: {
          ...user,
          activeRole: req.activeRole,
          activeOrgId: req.activeOrgId,
        },
        memberships: req.memberships || [],
        demoMode: isDemoModeEnabled(),
        roles: BAKERA_ROLES,
      });
    } catch (error) {
      console.error('GET /api/me failed:', error);
      res.status(500).json({ error: 'Unable to load user profile.' });
    }
  });

  const UpdatePreferencesSchema = z.object({
    fullName: z.string().min(2).max(120).optional(),
    phone: z.string().max(25).optional(),
    preferredLang: z.enum(['vi', 'en', 'zh-CN', 'ja', 'ko', 'es']).optional(),
    activeRole: z.string().min(2).max(40).optional(),
    activeOrgId: z.number().int().positive().nullable().optional(),
  });

  app.patch('/api/me/preferences', requireAuth, async (req: AuthRequest, res) => {
    try {
      const parsed = UpdatePreferencesSchema.safeParse(req.body);
      if (!parsed.success) {
        res.status(400).json({ error: 'Invalid preference payload.', details: parsed.error.flatten() });
        return;
      }

      const data = parsed.data;
      const isAdmin = isPlatformAdminRole(req.activeRole);
      const memberships = req.memberships || [];

      // CRITICAL SECURITY CHECK: Never allow self-assignment of unverified roles via preferences API
      if (data.activeRole !== undefined) {
        if (!isValidRoleId(data.activeRole)) {
          res.status(400).json({ error: 'Unsupported role identifier.' });
          return;
        }
        if (!canAssignOwnRole(data.activeRole, memberships, isAdmin)) {
          res.status(403).json({
            error: `Forbidden: You cannot assign role "${data.activeRole}" without server-verified organization membership.`,
            code: 'ROLE_ESCALATION_BLOCKED',
          });
          return;
        }
      }

      if (data.activeOrgId !== undefined && data.activeOrgId !== null) {
        if (!isAdmin && !memberships.some((m) => m.organizationId === data.activeOrgId)) {
          res.status(403).json({
            error: 'Forbidden: You are not a verified member of the requested organization.',
            code: 'CROSS_TENANT_DENIED',
          });
          return;
        }
      }

      if (!req.dbUserId) {
        res.json({
          user: {
            uid: 'demo-sandbox',
            activeRole: data.activeRole || req.activeRole,
            preferredLang: data.preferredLang || 'vi',
          },
        });
        return;
      }

      const [updated] = await db
        .update(users)
        .set({
          ...(data.fullName ? { fullName: data.fullName } : {}),
          ...(data.phone !== undefined ? { phone: data.phone } : {}),
          ...(data.preferredLang ? { preferredLang: data.preferredLang } : {}),
          ...(data.activeRole ? { activeRole: data.activeRole } : {}),
          ...(data.activeOrgId !== undefined ? { activeOrgId: data.activeOrgId } : {}),
          updatedAt: new Date(),
        })
        .where(eq(users.id, req.dbUserId))
        .returning();

      res.json({ user: updated });
    } catch (error) {
      console.error('PATCH /api/me/preferences failed:', error);
      res.status(500).json({ error: 'Unable to save preferences.' });
    }
  });

  // Register a real bakery/supplier organization for the signed-in user (grants legitimate bakery_owner membership)
  const RegisterOrgSchema = z.object({
    name: z.string().min(3).max(120),
    businessType: z.enum(['bakery', 'home_baker', 'factory', 'supplier', 'equipment_vendor', 'franchise', 'academy']).default('bakery'),
    city: z.string().min(2).max(60),
    district: z.string().min(2).max(60),
    address: z.string().min(4).max(200),
    hideExactAddress: z.boolean().default(false),
    description: z.string().min(10).max(800).default('Đối tác BAKERA đang hoạt động.'),
  });

  app.post('/api/organizations/register', requireAuth, async (req: AuthRequest, res) => {
    try {
      await ensureSeeded();
      const parsed = RegisterOrgSchema.safeParse(req.body);
      if (!parsed.success) {
        res.status(400).json({ error: 'Invalid organization registration data.', details: parsed.error.flatten() });
        return;
      }
      if (!req.dbUserId) {
        res.status(403).json({ error: 'Sign in with a real account to register an organization.' });
        return;
      }

      const d = parsed.data;
      const provinceGeo = resolveProvinceCoords(d.city);
      const bodyLat = typeof req.body?.lat === 'number' && Number.isFinite(req.body.lat) && req.body.lat >= 8 && req.body.lat <= 24 ? req.body.lat : null;
      const bodyLng = typeof req.body?.lng === 'number' && Number.isFinite(req.body.lng) && req.body.lng >= 102 && req.body.lng <= 110 ? req.body.lng : null;
      const finalLat = bodyLat ?? provinceGeo.lat;
      const finalLng = bodyLng ?? provinceGeo.lng;

      const slug = `${d.name
        .toLowerCase()
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-|-$/g, '')}-${Date.now().toString().slice(-4)}`;

      const created = await db.transaction(async (tx) => {
        const [org] = await tx
          .insert(organizations)
          .values({
            slug,
            name: d.name,
            businessType: d.businessType,
            city: provinceGeo.normalizedCity,
            district: d.district,
            address: d.address,
            hideExactAddress: d.businessType === 'home_baker' ? true : d.hideExactAddress,
            lat: finalLat,
            lng: finalLng,
            verified: false,
            subscriptionPlan: d.businessType === 'home_baker' ? 'home_baker' : 'starter_bakery',
            coverImage: '/images/hero-bakery.jpg',
            description: d.description,
          })
          .returning();

        const assignedRole =
          d.businessType === 'home_baker'
            ? 'home_baker'
            : d.businessType === 'supplier'
              ? 'supplier'
              : d.businessType === 'equipment_vendor'
                ? 'equipment_vendor'
                : 'bakery_owner';

        await tx.insert(organizationMembers).values({
          organizationId: org.id,
          userId: req.dbUserId!,
          role: assignedRole,
          branchName: 'Flagship',
          status: 'active',
        });

        await tx.insert(branches).values({
          organizationId: org.id,
          name: `${d.name} — Chi nhánh chính`,
          code: `BR-${org.id}-01`,
          city: provinceGeo.normalizedCity,
          district: d.district,
          address: d.address,
          lat: finalLat,
          lng: finalLng,
        });

        await tx
          .update(users)
          .set({ activeRole: assignedRole, activeOrgId: org.id, updatedAt: new Date() })
          .where(eq(users.id, req.dbUserId!));

        await tx.insert(auditLogs).values({
          organizationId: org.id,
          actorUid: req.user?.uid || 'user',
          actorEmail: req.user?.email || 'member@bakera.vn',
          actorRole: assignedRole,
          action: 'ORGANIZATION_REGISTERED',
          resourceType: 'organization',
          resourceId: String(org.id),
          detailsJson: JSON.stringify({ name: org.name, businessType: org.businessType }),
        });

        return { org, assignedRole };
      });

      res.status(201).json({ organization: created.org, assignedRole: created.assignedRole });
    } catch (error) {
      console.error('POST /api/organizations/register failed:', error);
      res.status(500).json({ error: 'Failed to register organization.' });
    }
  });

  app.post('/api/account/delete-request', requireAuth, async (req: AuthRequest, res) => {
    try {
      await ensureSeeded();
      await db.insert(auditLogs).values({
        organizationId: req.activeOrgId ?? null,
        actorUid: req.user?.uid ?? 'member',
        actorEmail: req.user?.email ?? 'member@bakera.vn',
        actorRole: req.activeRole ?? 'consumer',
        action: 'ACCOUNT_DELETION_REQUESTED',
        resourceType: 'user',
        resourceId: String(req.dbUserId ?? req.user?.uid ?? 'unknown'),
        detailsJson: JSON.stringify({ reason: String(req.body?.reason || 'User requested account deletion') }),
      });
      res.json({
        status: 'deletion_request_logged',
        message: 'Yêu cầu xóa tài khoản đã được ghi nhận vào nhật ký kiểm toán và sẽ xử lý theo quy định bảo vệ dữ liệu.',
      });
    } catch (error) {
      console.error('POST /api/account/delete-request failed:', error);
      res.status(500).json({ error: 'Unable to submit account deletion request.' });
    }
  });

  // ============================================================
  // PUBLIC ORGANIZATIONS, GEO ENGINE, PRODUCTS & RECIPES LIBRARY
  // ============================================================
  app.get('/api/organizations', async (req, res) => {
    const dbSummary = getDatabaseConfigSummary();
    const type = typeof req.query.type === 'string' ? req.query.type : '';
    const mode = typeof req.query.mode === 'string' ? req.query.mode : 'all'; // consumer | ecosystem | all
    const city = typeof req.query.city === 'string' ? req.query.city : '';
    const search = typeof req.query.search === 'string' ? req.query.search.trim() : '';
    const sameDay = req.query.sameDay === 'true';
    const verified = req.query.verified === 'true';
    const hasPromo = req.query.hasPromo === 'true';
    const cakeType = typeof req.query.cakeType === 'string' ? req.query.cakeType.trim() : '';
    const lat = req.query.lat ? Number(req.query.lat) : null;
    const lng = req.query.lng ? Number(req.query.lng) : null;
    const maxDistanceKm = req.query.maxDistanceKm ? Number(req.query.maxDistanceKm) : null;
    const rawLimit = Number(req.query.limit);
    const limit = Number.isFinite(rawLimit) && rawLimit >= 1 ? Math.min(500, Math.floor(rawLimit)) : 120;

    const filterAndFormat = (rawList: any[], isDemoFallback: boolean) => {
      let filtered = rawList
        .map(sanitizeOrgForPublic)
        .filter((o) => Number.isFinite(o.lat) && Number.isFinite(o.lng) && o.lat >= 8 && o.lat <= 24 && o.lng >= 102 && o.lng <= 110);

      if (mode === 'consumer') {
        filtered = filtered.filter((o) => ['bakery', 'home_baker', 'franchise'].includes(o.businessType));
      } else if (mode === 'ecosystem') {
        filtered = filtered.filter((o) => !['bakery', 'home_baker', 'franchise'].includes(o.businessType));
      }
      if (type && type !== 'all') filtered = filtered.filter((o) => o.businessType === type);
      if (city && city !== 'all') {
        const cityNorm = normalizeSearchText(city);
        filtered = filtered.filter((o) => normalizeSearchText(o.city).includes(cityNorm) || cityNorm.includes(normalizeSearchText(o.city)));
      }
      if (sameDay) filtered = filtered.filter((o) => Boolean(o.sameDayEligible));
      if (verified) filtered = filtered.filter((o) => Boolean(o.verified));
      if (hasPromo) filtered = filtered.filter((o) => Boolean(o.hasPromo ?? isDemoFallback));
      if (cakeType && cakeType !== 'all') {
        const ctNorm = normalizeSearchText(cakeType);
        filtered = filtered.filter((o) => {
          const hay = normalizeSearchText(`${(o.specialties || []).join(' ')} ${o.description} ${o.name}`);
          return hay.includes(ctNorm);
        });
      }
      if (search) {
        const q = normalizeSearchText(search);
        filtered = filtered.filter((o) =>
          normalizeSearchText(`${o.name} ${o.city} ${o.district} ${o.description} ${o.address}`).includes(q),
        );
      }

      let enriched = filtered.map((o) => ({
        ...o,
        certifications: Array.isArray(o.certifications) ? o.certifications : JSON.parse(o.certificationsJson || '[]') as string[],
        capabilities: Array.isArray(o.capabilities) ? o.capabilities : JSON.parse(o.capabilitiesJson || '[]') as string[],
        distanceKm: lat !== null && lng !== null && Number.isFinite(lat) && Number.isFinite(lng)
          ? haversineDistanceKm(lat, lng, o.lat, o.lng)
          : null,
        isDemoFallback,
      }));

      if (maxDistanceKm !== null && Number.isFinite(maxDistanceKm) && lat !== null && lng !== null) {
        enriched = enriched.filter((o) => (o.distanceKm ?? 999) <= maxDistanceKm);
      }
      if (lat !== null && lng !== null && Number.isFinite(lat) && Number.isFinite(lng)) {
        enriched.sort((a, b) => (a.distanceKm ?? 999) - (b.distanceKm ?? 999));
      }

      return {
        organizations: enriched.slice(0, limit),
        total: enriched.length,
        source: isDemoFallback ? 'demo_fallback' : 'postgresql',
        isDemoFallback,
      };
    };

    if (dbSummary.host === 'unconfigured') {
      if (isBetaFallbackAllowed()) {
        res.json({
          ...filterAndFormat(getDemoFallbackBakeries(), true),
          notice: 'Đang hiển thị bản đồ 500 tiệm bánh & đối tác Beta Demo (chưa cấu hình DATABASE_URL).',
        });
        return;
      }
      res.status(503).json({
        error: 'Cơ sở dữ liệu bản đồ chưa được cấu hình trên máy chủ.',
        code: 'DATABASE_NOT_CONFIGURED',
        organizations: [],
        total: 0,
      });
      return;
    }

    try {
      const rows = await withSeed(() => db.select().from(organizations).orderBy(desc(organizations.rating)));
      res.json(filterAndFormat(rows, false));
    } catch (error) {
      console.error('GET /api/organizations failed:', error);
      if (process.env['ALLOW_BETA_DEMO_FALLBACK'] === 'true') {
        res.json({
          ...filterAndFormat(getDemoFallbackBakeries(), true),
          notice: 'Kết nối DB tạm gián đoạn — đang hiển thị dữ liệu bản đồ Beta Demo.',
        });
        return;
      }
      res.status(503).json({
        error: 'Không thể tải dữ liệu bản đồ từ cơ sở dữ liệu. Vui lòng thử lại.',
        code: 'DATABASE_UNAVAILABLE',
        organizations: [],
        total: 0,
      });
    }
  });

  app.get('/api/organizations/:slug', async (req, res) => {
    const slug = req.params.slug;
    const dbSummary = getDatabaseConfigSummary();

    if (dbSummary.host === 'unconfigured' && isBetaFallbackAllowed()) {
      const demoOrg = getDemoFallbackBakeries().find((o) => o.slug === slug);
      if (!demoOrg) {
        res.status(404).json({ error: 'Bakery organization not found.' });
        return;
      }
      const demoProducts = getDemoFallbackCatalog().filter((p) => p.bakerySlug === slug).slice(0, 12);
      res.json({ organization: demoOrg, branches: [], products: demoProducts, source: 'demo_fallback', isDemoFallback: true });
      return;
    }

    try {
      const [org] = await withSeed(() =>
        db.select().from(organizations).where(eq(organizations.slug, slug)).limit(1),
      );
      if (!org) {
        res.status(404).json({ error: 'Bakery organization not found.' });
        return;
      }
      const orgBranches = await db.select().from(branches).where(eq(branches.organizationId, org.id));
      const orgProducts = await db.select().from(products).where(eq(products.organizationId, org.id));
      res.json({
        organization: {
          ...sanitizeOrgForPublic(org),
          certifications: JSON.parse(org.certificationsJson || '[]'),
          capabilities: JSON.parse(org.capabilitiesJson || '[]'),
        },
        branches: orgBranches,
        products: orgProducts,
        source: 'postgresql',
        isDemoFallback: false,
      });
    } catch (error) {
      console.error('GET /api/organizations/:slug failed:', error);
      res.status(503).json({ error: 'Failed to load bakery profile.' });
    }
  });

  // ============================================================
  // CONSUMER-FIRST DISCOVERY, MOMENTS, OFFICE, TEMPLATES & PROMOS
  // ============================================================
  app.get('/api/public/taxonomy/groups', (_req, res) => {
    res.json({
      groups: MARKETPLACE_GROUPS_32,
      subCategoriesCount: ALL_SUBCATEGORIES_160.length,
      categories: MARKETPLACE_CATEGORIES,
    });
  });

  app.get('/api/public/moments', (req, res) => {
    const occasion = typeof req.query.occasion === 'string' ? req.query.occasion : '';
    const collections = getOccasionCollections();
    const filteredCols = occasion
      ? collections.filter((c) => c.occasionSlug === occasion)
      : collections;
    res.json({
      occasions: MOMENT_OCCASIONS,
      collections: filteredCols,
      totalCollections: filteredCols.length,
    });
  });

  app.get('/api/public/office-combos', (req, res) => {
    const guests = req.query.guests ? Number(req.query.guests) : null;
    const type = typeof req.query.type === 'string' ? req.query.type : '';
    let combos = getOfficeCombos();
    if (guests && Number.isFinite(guests)) combos = combos.filter((c) => c.guestCount === guests);
    if (type && type !== 'all') combos = combos.filter((c) => c.occasionType === type);
    res.json({ combos, total: combos.length });
  });

  app.get('/api/public/cake-templates', (req, res) => {
    const occasion = typeof req.query.occasion === 'string' ? req.query.occasion : '';
    const limit = Math.min(200, Math.max(1, Number(req.query.limit) || 24));
    let templates = getCakeDesignTemplates();
    if (occasion && occasion !== 'all') templates = templates.filter((t) => t.occasion === occasion);
    res.json({ templates: templates.slice(0, limit), total: templates.length });
  });

  app.get('/api/public/promotions', (_req, res) => {
    const promos = getPromoPrograms();
    res.json({ promotions: promos, total: promos.length });
  });

  app.post('/api/public/promotions/validate', (req, res) => {
    const code = typeof req.body?.code === 'string' ? req.body.code : '';
    const subtotalVnd = Math.max(0, Number(req.body?.subtotalVnd) || 0);
    const deliveryFeeVnd = Math.max(0, Number(req.body?.deliveryFeeVnd) || 0);
    res.json(evaluatePromoCode(code, subtotalVnd, deliveryFeeVnd));
  });

  app.get('/api/public/discovery/suggestions', (req, res) => {
    const q = typeof req.query.q === 'string' ? req.query.q.trim() : '';
    if (!q) {
      res.json({
        suggestions: ['Bánh sinh nhật ít ngọt', 'Croissant bơ Pháp', 'Bánh mì Sourdough', 'Combo Tea Break văn phòng', 'Hộp quà Trung thu', 'Nến & topper sinh nhật'],
        expandedTerms: [],
      });
      return;
    }
    const expanded = expandDiscoveryQuery(q);
    const matchedGroups = MARKETPLACE_GROUPS_32.filter((g) => {
      const hay = normalizeSearchText(`${g.labelVi} ${g.labelEn} ${g.subCategories.map((s) => s.nameVi).join(' ')}`);
      return expanded.some((term) => hay.includes(term));
    }).slice(0, 6);
    const matchedOccasions = MOMENT_OCCASIONS.filter((o) =>
      expanded.some((term) => normalizeSearchText(`${o.labelVi} ${o.summary}`).includes(term)),
    ).slice(0, 4);

    res.json({
      suggestions: matchedGroups.map((g) => g.labelVi),
      groups: matchedGroups.map((g) => ({ id: g.id, labelVi: g.labelVi, category: g.marketplaceCategory })),
      occasions: matchedOccasions.map((o) => ({ slug: o.slug, labelVi: o.labelVi })),
      expandedTerms: expanded,
    });
  });

  app.get('/api/products', async (req, res) => {
    const dbSummary = getDatabaseConfigSummary();
    const fallbackAllowed = isBetaFallbackAllowed();

    // When PostgreSQL is not configured on this environment:
    // - In explicit beta preview mode, return the clearly labeled read-only demo catalog.
    // - In commercial production, NEVER return fake products or HTTP 200 []; return HTTP 503.
    if (dbSummary.host === 'unconfigured') {
      if (fallbackAllowed) {
        const caps = getServerCapabilities(false);
        const result = applyMarketplaceFilters(getDemoFallbackCatalog(), req.query as Record<string, unknown>);
        res.json({
          products: result.paged,
          total: result.total,
          page: result.page,
          limit: result.limit,
          totalPages: result.totalPages,
          source: 'demo_fallback',
          operatingMode: caps.operatingMode,
          dataSource: 'DEMO_CATALOG',
          transactionMode: caps.transactionMode,
          readOnly: caps.transactionMode === 'READ_ONLY_FALLBACK',
          isDemoFallback: true,
          checkoutDisabled: caps.checkoutDisabled,
          readOnlyReason: caps.readOnlyReason,
          notice: caps.bannerMessageVi,
          categories: MARKETPLACE_CATEGORIES,
        });
        return;
      }
      res.status(503).json({
        error: 'Cơ sở dữ liệu PostgreSQL chưa được cấu hình trên máy chủ.',
        code: 'DATABASE_NOT_CONFIGURED',
        products: [],
        total: 0,
      });
      return;
    }

    try {
      const [allProducts, allOrgs, activeRecalls] = await withSeed(() =>
        Promise.all([
          db.select().from(products).orderBy(desc(products.isFeatured), desc(products.rating)),
          db.select().from(organizations),
          db.select().from(foodPassports).where(eq(foodPassports.recallStatus, 'active_recall')),
        ]),
      );

      // Block actively recalled product names from normal sale & BAKERA Fresh rescue
      const recalledNames = new Set(activeRecalls.map((fp) => fp.productName.toLowerCase()));
      const orgById = new Map(allOrgs.map((o) => [o.id, sanitizeOrgForPublic(o)]));

      const list: MarketplaceProductDTO[] = allProducts
        .filter((p) => p.isActive && !recalledNames.has(p.name.toLowerCase()))
        .map((p) => {
          const org = orgById.get(p.organizationId);
          return {
            ...p,
            allergens: JSON.parse(p.allergensJson || '[]') as string[],
            dietary: JSON.parse(p.dietaryJson || '[]') as string[],
            variants: JSON.parse(p.variantsJson || '[]') as Array<{ label: string; priceDeltaVnd: number }>,
            bakeryName: org?.name ?? 'BAKERA Partner',
            bakerySlug: org?.slug ?? '',
            bakeryCity: org?.city ?? 'TP. Hồ Chí Minh',
            bakeryDistrict: org?.district ?? '',
            sameDayEligible: org?.sameDayEligible ?? false,
            isDemoFallback: false,
          };
        });

      const result = applyMarketplaceFilters(list, req.query as Record<string, unknown>);
      res.json({
        products: result.paged,
        total: result.total,
        page: result.page,
        limit: result.limit,
        totalPages: result.totalPages,
        source: 'postgresql',
        isDemoFallback: false,
        ...(() => {
          const caps = getServerCapabilities(true);
          return {
            operatingMode: caps.operatingMode,
            dataSource: 'DATABASE' as const,
            transactionMode: caps.transactionMode,
            readOnly: caps.transactionMode === 'READ_ONLY_FALLBACK',
            checkoutDisabled: caps.checkoutDisabled,
            readOnlyReason: caps.readOnlyReason,
          };
        })(),
        categories: MARKETPLACE_CATEGORIES,
      });
    } catch (error) {
      console.error('GET /api/products failed:', error);
      // NEVER conceal commercial database errors behind HTTP 200 []
      if (process.env['ALLOW_BETA_DEMO_FALLBACK'] === 'true') {
        const modeRes = resolveOperatingMode(process.env);
        const isProdOutage = modeRes.operatingMode === 'PRODUCTION';
        const caps = getServerCapabilities(false);
        const result = applyMarketplaceFilters(getDemoFallbackCatalog(), req.query as Record<string, unknown>);
        res.json({
          products: result.paged,
          total: result.total,
          page: result.page,
          limit: result.limit,
          totalPages: result.totalPages,
          source: 'demo_fallback',
          operatingMode: caps.operatingMode,
          dataSource: 'DEMO_CATALOG',
          transactionMode: isProdOutage ? 'READ_ONLY_FALLBACK' : caps.transactionMode,
          readOnly: isProdOutage ? true : caps.transactionMode === 'READ_ONLY_FALLBACK',
          isDemoFallback: true,
          checkoutDisabled: isProdOutage ? true : caps.checkoutDisabled,
          readOnlyReason: isProdOutage
            ? 'Kết nối PostgreSQL production tạm gián đoạn — hệ thống khóa đơn thật để bảo toàn dữ liệu.'
            : caps.readOnlyReason,
          notice: isProdOutage
            ? 'Kết nối PostgreSQL production tạm gián đoạn — tạm hiển thị danh mục dự phòng chỉ xem.'
            : caps.bannerMessageVi,
          categories: MARKETPLACE_CATEGORIES,
        });
        return;
      }
      res.status(503).json({
        error: 'Không thể kết nối cơ sở dữ liệu sản phẩm. Vui lòng thử lại sau ít phút.',
        code: 'DATABASE_UNAVAILABLE',
        products: [],
        total: 0,
      });
    }
  });

  app.get('/api/products/:slug', async (req, res) => {
    const slug = req.params.slug;
    const dbSummary = getDatabaseConfigSummary();

    if (dbSummary.host === 'unconfigured') {
      if (isBetaFallbackAllowed()) {
        const demoItem = getDemoFallbackCatalog().find((p) => p.slug === slug);
        if (!demoItem) {
          res.status(404).json({ error: 'Product not found.' });
          return;
        }
        const caps = getServerCapabilities(false);
        res.json({
          product: demoItem,
          organization: {
            id: demoItem.organizationId,
            slug: demoItem.bakerySlug,
            name: demoItem.bakeryName,
            city: demoItem.bakeryCity,
            district: demoItem.bakeryDistrict,
            verified: false,
            description: 'Đối tác mô phỏng trong chế độ Trải nghiệm đầy đủ (EXPERIENCE MODE).',
          },
          operatingMode: caps.operatingMode,
          dataSource: 'DEMO_CATALOG',
          transactionMode: caps.transactionMode,
          readOnly: caps.transactionMode === 'READ_ONLY_FALLBACK',
          isDemoFallback: true,
          checkoutDisabled: caps.checkoutDisabled,
          readOnlyReason: caps.readOnlyReason,
        });
        return;
      }
      res.status(503).json({ error: 'Database is not configured.', code: 'DATABASE_NOT_CONFIGURED' });
      return;
    }

    try {
      const [product] = await withSeed(() =>
        db.select().from(products).where(eq(products.slug, slug)).limit(1),
      );
      if (!product) {
        res.status(404).json({ error: 'Product not found.' });
        return;
      }
      const [org] = await db.select().from(organizations).where(eq(organizations.id, product.organizationId)).limit(1);
      res.json({
        product: {
          ...product,
          allergens: JSON.parse(product.allergensJson || '[]'),
          dietary: JSON.parse(product.dietaryJson || '[]'),
          variants: JSON.parse(product.variantsJson || '[]'),
        },
        organization: org ? sanitizeOrgForPublic(org) : null,
        isDemoFallback: false,
        checkoutDisabled: false,
      });
    } catch (error) {
      console.error('GET /api/products/:slug failed:', error);
      res.status(503).json({ error: 'Failed to load product detail.', code: 'DATABASE_UNAVAILABLE' });
    }
  });

  // Public SMP04 taxonomy, services, provinces & read-only demo catalog APIs
  app.get('/api/public/taxonomy', (req, res) => {
    const family = typeof req.query.family === 'string' ? req.query.family.trim() : '';
    const search = typeof req.query.search === 'string' ? normalizeSearchText(req.query.search) : '';
    let items = PRODUCT_TAXONOMY;
    if (family && family !== 'all') {
      items = items.filter((r) => r.family === family);
    }
    if (search) {
      items = items.filter(
        (r) =>
          normalizeSearchText(r.nameVi).includes(search) ||
          normalizeSearchText(r.nameEn).includes(search) ||
          normalizeSearchText(r.subCategory).includes(search) ||
          normalizeSearchText(r.code).includes(search),
      );
    }
    const families = Array.from(new Set(PRODUCT_TAXONOMY.map((t) => t.family)));
    res.json({
      categories: MARKETPLACE_CATEGORIES,
      families,
      taxonomy: items,
      total: items.length,
    });
  });

  app.get('/api/public/services', (req, res) => {
    const group = typeof req.query.group === 'string' ? req.query.group.trim() : '';
    const search = typeof req.query.search === 'string' ? normalizeSearchText(req.query.search) : '';
    let items = SERVICE_DEFINITIONS;
    if (group && group !== 'all') {
      items = items.filter((s) => s.categoryGroup === group);
    }
    if (search) {
      items = items.filter(
        (s) =>
          normalizeSearchText(s.nameVi).includes(search) ||
          normalizeSearchText(s.nameEn).includes(search) ||
          normalizeSearchText(s.type).includes(search),
      );
    }
    res.json({ services: items, total: items.length });
  });

  app.get('/api/public/provinces', (req, res) => {
    const region = typeof req.query.region === 'string' ? req.query.region.trim() : '';
    const items =
      region && region !== 'all'
        ? VIETNAM_PROVINCES_34.filter((p) => p.region === region)
        : VIETNAM_PROVINCES_34;
    res.json({ provinces: items, total: items.length });
  });

  app.get('/api/public/demo-catalog', (req, res) => {
    const caps = getServerCapabilities(false);
    const result = applyMarketplaceFilters(getDemoFallbackCatalog(), req.query as Record<string, unknown>);
    res.json({
      products: result.paged,
      total: result.total,
      page: result.page,
      limit: result.limit,
      totalPages: result.totalPages,
      source: 'demo_fallback',
      operatingMode: caps.operatingMode,
      dataSource: 'DEMO_CATALOG',
      transactionMode: caps.transactionMode,
      readOnly: caps.transactionMode === 'READ_ONLY_FALLBACK',
      isDemoFallback: true,
      checkoutDisabled: caps.checkoutDisabled,
      readOnlyReason: caps.readOnlyReason,
      notice: caps.bannerMessageVi,
      categories: MARKETPLACE_CATEGORIES,
    });
  });

  // Public recipe library (non-confidential fields only — excludes COGS & private margins)
  app.get('/api/public/recipes', async (_req, res) => {
    try {
      const rows = await withSeed(() => db.select().from(recipes).where(eq(recipes.status, 'approved')).orderBy(desc(recipes.createdAt)));
      res.json({
        recipes: rows.map((r) => ({
          id: r.id,
          code: r.code,
          name: r.name,
          category: r.category,
          version: r.version,
          yieldQty: r.yieldQty,
          yieldUnit: r.yieldUnit,
          storageRequirements: r.storageRequirements,
          instructions: r.instructions,
          allergens: JSON.parse(r.allergensJson || '[]'),
          ingredients: (JSON.parse(r.ingredientsJson || '[]') as Array<{ name: string; quantity: number; unit: string; isFlour?: boolean }>).map(
            ({ name, quantity, unit, isFlour }) => ({ name, quantity, unit, isFlour }),
          ),
        })),
      });
    } catch (error) {
      console.error('GET /api/public/recipes failed:', error);
      res.status(500).json({ error: 'Failed to load public recipe library.' });
    }
  });

  // ============================================================
  // CAKE STUDIO 3D & CONFIDENTIAL QUOTATION MARKETPLACE
  // ============================================================
  app.get('/api/cake-designs', optionalAuth, async (req: AuthRequest, res) => {
    try {
      const rows = await withSeed(() => db.select().from(cakeDesigns).orderBy(desc(cakeDesigns.createdAt)).limit(30));
      res.json({ designs: rows });
    } catch (error) {
      console.error('GET /api/cake-designs failed:', error);
      res.status(500).json({ error: 'Failed to load saved cake designs.' });
    }
  });

  const CreateCakeDesignSchema = z.object({
    title: z.string().min(2).max(160),
    shape: z.enum(['round', 'square', 'heart', 'hexagon']),
    sizeCm: z.number().int().min(14).max(36),
    tiers: z.number().int().min(1).max(4),
    sponge: z.string().min(2).max(60),
    filling: z.string().min(2).max(60),
    frosting: z.string().min(2).max(60),
    decoration: z.string().min(2).max(60),
    colorHex: z.string().regex(/^#[0-9A-Fa-f]{6}$/),
    accentHex: z.string().regex(/^#[0-9A-Fa-f]{6}$/),
    inscription: z.string().max(80).default(''),
    budgetVnd: z.number().int().min(200000).max(50000000),
    eventDate: z.string().min(8).max(20),
    dietaryNotes: z.string().max(200).default(''),
    allergenNotes: z.string().max(200).default(''),
    fulfillmentType: z.enum(['delivery', 'pickup']).default('delivery'),
    aiConceptNote: z.string().max(2000).default(''),
  });

  app.post('/api/cake-designs', optionalAuth, async (req: AuthRequest, res) => {
    try {
      await ensureSeeded();
      const parsed = CreateCakeDesignSchema.safeParse(req.body);
      if (!parsed.success) {
        res.status(400).json({ error: 'Invalid cake design parameters.', details: parsed.error.flatten() });
        return;
      }
      const d = parsed.data;
      const estimate = estimateCakeDesign({
        shape: d.shape,
        sizeCm: d.sizeCm,
        tiers: d.tiers,
        sponge: d.sponge,
        filling: d.filling,
        frosting: d.frosting,
        decoration: d.decoration,
        dietaryFlags: d.dietaryNotes ? [d.dietaryNotes] : [],
        fulfillmentType: d.fulfillmentType,
      });

      const [created] = await db
        .insert(cakeDesigns)
        .values({
          userId: req.dbUserId ?? null,
          title: d.title,
          shape: d.shape,
          sizeCm: d.sizeCm,
          tiers: d.tiers,
          sponge: d.sponge,
          filling: d.filling,
          frosting: d.frosting,
          decoration: d.decoration,
          colorHex: d.colorHex,
          accentHex: d.accentHex,
          inscription: d.inscription,
          servings: estimate.estimatedServings,
          budgetVnd: d.budgetVnd,
          eventDate: d.eventDate,
          dietaryNotes: d.dietaryNotes,
          allergenNotes: d.allergenNotes,
          fulfillmentType: d.fulfillmentType,
          estimatedPriceVnd: estimate.estimatedPriceVnd,
          estimatedLeadHours: estimate.estimatedLeadHours,
          feasibilityStatus: estimate.feasibility,
          aiConceptNote: d.aiConceptNote,
        })
        .returning();

      res.status(201).json({ design: created, estimate });
    } catch (error) {
      console.error('POST /api/cake-designs failed:', error);
      res.status(500).json({ error: 'Failed to save cake design.' });
    }
  });

  app.post('/api/ai/cake-concept', async (req, res) => {
    try {
      const body = req.body ?? {};
      const result = await generateCakeConceptWithGemini({
        shape: String(body.shape || 'round'),
        sizeCm: Number(body.sizeCm || 20),
        tiers: Number(body.tiers || 2),
        sponge: String(body.sponge || 'vanilla_bean'),
        filling: String(body.filling || 'salted_caramel_fig'),
        frosting: String(body.frosting || 'swiss_meringue'),
        decoration: String(body.decoration || 'botanical_gold'),
        dietaryNotes: String(body.dietaryNotes || ''),
        inscription: String(body.inscription || ''),
        locale: String(body.locale || 'vi'),
      });
      res.json(result);
    } catch (error) {
      console.error('POST /api/ai/cake-concept failed:', error);
      res.status(502).json({ error: 'Unable to generate AI cake concept right now.' });
    }
  });

  app.get('/api/cake-requests', optionalAuth, async (req: AuthRequest, res) => {
    try {
      const allowedOrgs = getAllowedOrganizationIds(req);
      const isBusinessViewer = req.activeRole && !['guest', 'consumer', 'student'].includes(req.activeRole);

      const [reqs, quotes] = await withSeed(() =>
        Promise.all([
          db.select().from(cakeRequests).orderBy(desc(cakeRequests.createdAt)),
          db.select().from(cakeQuotations).orderBy(cakeQuotations.quotedPriceVnd),
        ]),
      );

      // Strict confidentiality: competing bakeries only see their own quotations; customers see quotes for their tenders
      const mapped = reqs.map((r) => {
        const reqQuotes = quotes.filter((q) => {
          if (q.requestId !== r.id) return false;
          if (allowedOrgs === 'all') return true;
          if (isBusinessViewer) {
            return allowedOrgs.includes(q.organizationId);
          }
          return true;
        });
        return {
          ...r,
          specifications: JSON.parse(r.specificationsJson || '{}'),
          quotations: reqQuotes,
        };
      });

      res.json({ requests: mapped });
    } catch (error) {
      console.error('GET /api/cake-requests failed:', error);
      res.status(500).json({ error: 'Failed to load cake requests.' });
    }
  });

  const CreateCakeRequestSchema = z.object({
    customerName: z.string().min(2).max(100),
    customerPhone: z.string().min(8).max(20),
    title: z.string().min(4).max(160),
    eventDate: z.string().min(8).max(20),
    city: z.string().min(2).max(60),
    district: z.string().min(2).max(60),
    servings: z.number().int().min(4).max(500),
    budgetMinVnd: z.number().int().min(200000),
    budgetMaxVnd: z.number().int().min(200000),
    designId: z.number().int().optional(),
    specifications: z.record(z.string(), z.unknown()).optional(),
  });

  app.post('/api/cake-requests', optionalAuth, async (req: AuthRequest, res) => {
    try {
      await ensureSeeded();
      const parsed = CreateCakeRequestSchema.safeParse(req.body);
      if (!parsed.success) {
        res.status(400).json({ error: 'Invalid cake request fields.', details: parsed.error.flatten() });
        return;
      }
      const d = parsed.data;
      const [created] = await db
        .insert(cakeRequests)
        .values({
          userId: req.dbUserId ?? null,
          customerName: d.customerName,
          customerPhone: d.customerPhone,
          title: d.title,
          eventDate: d.eventDate,
          city: d.city,
          district: d.district,
          servings: d.servings,
          budgetMinVnd: d.budgetMinVnd,
          budgetMaxVnd: Math.max(d.budgetMinVnd, d.budgetMaxVnd),
          designId: d.designId ?? null,
          specificationsJson: JSON.stringify(d.specifications ?? {}),
          status: 'open',
        })
        .returning();

      const eligible = await db
        .select()
        .from(organizations)
        .where(or(eq(organizations.businessType, 'bakery'), eq(organizations.businessType, 'home_baker')));
      const matchedBakeries = eligible
        .filter((o) => o.city === d.city || o.verified)
        .slice(0, 4)
        .map(sanitizeOrgForPublic);

      res.status(201).json({ request: created, matchedBakeries });
    } catch (error) {
      console.error('POST /api/cake-requests failed:', error);
      res.status(500).json({ error: 'Failed to create cake request.' });
    }
  });

  // Protected: Only verified bakery/b2b members with b2b:quote can submit a quotation for their own org
  app.post(
    '/api/cake-requests/:id/quotations',
    requireAuth,
    requirePermission('b2b:quote'),
    requireOrganizationMembership(),
    async (req: AuthRequest, res) => {
      try {
        await ensureSeeded();
        const requestId = Number(req.params.id);
        const body = z
          .object({
            organizationId: z.number().int().positive().optional(),
            quotedPriceVnd: z.number().int().min(100000),
            depositPercent: z.number().int().min(10).max(100).default(40),
            leadTimeHours: z.number().int().min(4).max(240).default(36),
            notes: z.string().min(4).max(800),
            validUntil: z.string().min(8).max(20),
          })
          .safeParse(req.body);
        if (!body.success) {
          res.status(400).json({ error: 'Invalid quotation fields.' });
          return;
        }

        const resolvedOrgId = body.data.organizationId || req.activeOrgId || req.memberships?.[0]?.organizationId;
        if (!resolvedOrgId || !canAccessOrganizationResource(req, resolvedOrgId)) {
          res.status(403).json({ error: 'Forbidden: Cannot submit quotation on behalf of another organization.' });
          return;
        }

        const [org] = await db.select().from(organizations).where(eq(organizations.id, resolvedOrgId)).limit(1);
        if (!org) {
          res.status(404).json({ error: 'Bakery organization not found.' });
          return;
        }

        const [quote] = await db.transaction(async (tx) => {
          const inserted = await tx
            .insert(cakeQuotations)
            .values({
              requestId,
              organizationId: org.id,
              bakeryName: org.name,
              quotedPriceVnd: body.data.quotedPriceVnd,
              depositPercent: body.data.depositPercent,
              leadTimeHours: body.data.leadTimeHours,
              notes: body.data.notes,
              validUntil: body.data.validUntil,
              status: 'pending',
            })
            .returning();

          await tx.update(cakeRequests).set({ status: 'quoted' }).where(eq(cakeRequests.id, requestId));
          await tx.insert(auditLogs).values({
            organizationId: org.id,
            actorUid: req.user?.uid ?? 'member',
            actorEmail: req.user?.email ?? 'bakery@bakera.vn',
            actorRole: req.activeRole ?? 'bakery_owner',
            action: 'CAKE_QUOTATION_SUBMITTED',
            resourceType: 'cake_request',
            resourceId: String(requestId),
            detailsJson: JSON.stringify({ quotedPriceVnd: body.data.quotedPriceVnd }),
          });
          return inserted;
        });

        await sendTransactionalEmail({
          to: req.user?.email || 'customer@bakera.vn',
          template: 'cake_quotation',
          locale: 'vi',
          summaryLine: `${org.name} đã gửi báo giá ${body.data.quotedPriceVnd.toLocaleString('vi-VN')} VND cho yêu cầu #${requestId}.`,
        });

        res.status(201).json({ quotation: quote });
      } catch (error) {
        console.error('POST /api/cake-requests/:id/quotations failed:', error);
        res.status(500).json({ error: 'Failed to submit quotation.' });
      }
    },
  );

  // Protected & atomic quotation acceptance -> Order + Manufacturing Order
  app.post('/api/cake-requests/:id/accept-quote', requireAuth, async (req: AuthRequest, res) => {
    try {
      await ensureSeeded();
      const requestId = Number(req.params.id);
      const quoteId = Number(req.body?.quoteId);
      if (!quoteId) {
        res.status(400).json({ error: 'Missing quoteId.' });
        return;
      }

      const [cakeReq] = await db.select().from(cakeRequests).where(eq(cakeRequests.id, requestId)).limit(1);
      const [quote] = await db.select().from(cakeQuotations).where(eq(cakeQuotations.id, quoteId)).limit(1);
      if (!cakeReq || !quote || quote.requestId !== requestId) {
        res.status(404).json({ error: 'Cake request or quotation not found.' });
        return;
      }

      // Resource ownership check: request owner, platform admin, or verified manager
      const isOwner = cakeReq.userId === null || cakeReq.userId === req.dbUserId;
      if (!isOwner && !hasPermission(req.activeRole, 'orders:manage')) {
        res.status(403).json({ error: 'Forbidden: Only the requesting customer or authorized manager may accept this quotation.' });
        return;
      }

      if (cakeReq.status === 'deposit_paid' && cakeReq.selectedQuoteId) {
        res.status(409).json({ error: 'A quotation has already been accepted for this cake request.' });
        return;
      }

      const depositVnd = Math.round((quote.quotedPriceVnd * quote.depositPercent) / 100);
      const orderNumber = `BK-CAKE-${Date.now().toString().slice(-5)}`;

      const createdOrder = await db.transaction(async (tx) => {
        await tx.update(cakeQuotations).set({ status: 'accepted' }).where(eq(cakeQuotations.id, quoteId));
        await tx
          .update(cakeRequests)
          .set({ status: 'deposit_paid', selectedQuoteId: quoteId })
          .where(eq(cakeRequests.id, requestId));

        const [order] = await tx
          .insert(orders)
          .values({
            orderNumber,
            organizationId: quote.organizationId,
            userId: req.dbUserId ?? null,
            customerName: cakeReq.customerName,
            customerPhone: cakeReq.customerPhone,
            channel: 'custom_cake',
            status: 'confirmed',
            paymentStatus: 'deposit_paid',
            paymentMethod: 'qr_payos_demo',
            subtotalVnd: quote.quotedPriceVnd,
            deliveryFeeVnd: 45000,
            taxVnd: Math.round(quote.quotedPriceVnd * 0.08),
            totalVnd: quote.quotedPriceVnd + 45000 + Math.round(quote.quotedPriceVnd * 0.08),
            depositVnd,
            paidVnd: depositVnd,
            fulfillmentType: 'delivery',
            deliveryAddress: `${cakeReq.district}, ${cakeReq.city}`,
            scheduledAt: cakeReq.eventDate,
            notes: `Chấp nhận báo giá #${quote.id}: ${cakeReq.title}`,
            isDemoPayment: true,
          })
          .returning();

        await tx.insert(manufacturingOrders).values({
          organizationId: quote.organizationId,
          moNumber: `MO-${Date.now().toString().slice(-5)}`,
          orderId: order.id,
          productName: cakeReq.title,
          productionType: 'custom_cake',
          plannedQty: 1,
          stage: 'material_preparation',
          assignedEquipment: 'Bàn lạnh trang trí #01',
          assignedBaker: 'Pastry Chef Phụ Trách',
          scheduledStart: cakeReq.eventDate,
          scheduledEnd: cakeReq.eventDate,
          estimatedMinutes: quote.leadTimeHours * 15,
          notes: quote.notes,
        });

        await tx.insert(auditLogs).values({
          organizationId: quote.organizationId,
          actorUid: req.user?.uid ?? 'customer',
          actorEmail: req.user?.email ?? 'customer@bakera.vn',
          actorRole: req.activeRole ?? 'consumer',
          action: 'QUOTATION_ACCEPTED',
          resourceType: 'order',
          resourceId: orderNumber,
          detailsJson: JSON.stringify({ requestId, quoteId, depositVnd }),
        });

        return order;
      });

      res.json({ order: createdOrder, status: 'deposit_paid' });
    } catch (error) {
      console.error('POST /api/cake-requests/:id/accept-quote failed:', error);
      res.status(500).json({ error: 'Failed to accept quotation.' });
    }
  });

  // ============================================================
  // PROTECTED ORDERS, TRANSACTIONAL CHECKOUT, STATE MACHINE & POS
  // ============================================================
  app.get('/api/orders', requireAuth, async (req: AuthRequest, res) => {
    try {
      const channel = typeof req.query.channel === 'string' ? req.query.channel : '';
      const allowedOrgs = getAllowedOrganizationIds(req);
      const isBusinessRole = hasPermission(req.activeRole, 'orders:manage') || hasPermission(req.activeRole, 'pos:operate');

      const [allOrders, allItems, allEvents] = await withSeed(() =>
        Promise.all([
          db.select().from(orders).orderBy(desc(orders.createdAt)).limit(200),
          db.select().from(orderItems),
          db.select().from(orderEvents).orderBy(desc(orderEvents.createdAt)),
        ]),
      );

      let scoped = allOrders;
      if (allowedOrgs !== 'all') {
        if (isBusinessRole) {
          scoped = scoped.filter((o) => allowedOrgs.includes(o.organizationId));
        } else if (req.dbUserId) {
          scoped = scoped.filter((o) => o.userId === req.dbUserId);
        } else {
          scoped = [];
        }
      }

      const filtered = channel && channel !== 'all' ? scoped.filter((o) => o.channel === channel) : scoped;
      const enriched = filtered.map((o) => ({
        ...o,
        items: allItems.filter((i) => i.orderId === o.id),
        events: allEvents.filter((e) => e.orderId === o.id),
      }));

      res.json({ orders: enriched });
    } catch (error) {
      console.error('GET /api/orders failed:', error);
      res.status(500).json({ error: 'Failed to fetch orders.' });
    }
  });

  const CreateOrderSchema = z.object({
    organizationId: z.number().int().positive().default(1),
    customerName: z.string().min(1).max(120),
    customerPhone: z.string().min(4).max(25),
    channel: z.enum(['marketplace', 'pos', 'custom_cake', 'wholesale', 'rescue']).default('marketplace'),
    paymentMethod: z.enum(['cash', 'qr_payos_demo', 'card', 'bank_transfer', 'split']).default('qr_payos_demo'),
    fulfillmentType: z.enum(['delivery', 'pickup', 'counter']).default('delivery'),
    deliveryAddress: z.string().max(300).default(''),
    scheduledAt: z.string().max(60).default(''),
    notes: z.string().max(500).default(''),
    discountVnd: z.number().int().min(0).default(0),
    items: z
      .array(
        z.object({
          productId: z.number().int().optional(),
          productName: z.string().min(1),
          variantSummary: z.string().default('Standard'),
          quantity: z.number().int().min(1).max(1000),
          unitPriceVnd: z.number().int().min(0),
        }),
      )
      .min(1),
  });

  // Multi-Vendor Checkout: splits cart items cleanly by vendor/organizationId inside ONE transaction
  const MultiVendorOrderSchema = z.object({
    customerName: z.string().min(2).max(120),
    customerPhone: z.string().min(8).max(25),
    fulfillmentType: z.enum(['delivery', 'pickup']).default('delivery'),
    deliveryAddress: z.string().max(300).default(''),
    paymentMethod: z.enum(['qr_payos_demo', 'cash', 'card_demo']).default('qr_payos_demo'),
    voucherCode: z.string().max(40).optional(),
    notes: z.string().max(400).optional(),
    groups: z
      .array(
        z.object({
          organizationId: z.number().int().positive(),
          bakeryName: z.string().optional(),
          channel: z.enum(['marketplace', 'rescue', 'wholesale']).default('marketplace'),
          items: z
            .array(
              z.object({
                productId: z.number().int().optional(),
                productName: z.string().min(1),
                variantSummary: z.string().default('Tiêu chuẩn'),
                quantity: z.number().int().min(1).max(1000),
                unitPriceVnd: z.number().int().min(0),
              }),
            )
            .min(1),
        }),
      )
      .min(1),
  });

  app.post('/api/orders/multi-vendor', optionalAuth, async (req: AuthRequest, res) => {
    try {
      const idempotencyKey = typeof req.headers['idempotency-key'] === 'string' ? req.headers['idempotency-key'] : undefined;
      const cached = checkIdempotency(idempotencyKey);
      if (cached) {
        res.status(cached.statusCode).json(cached.body);
        return;
      }

      const dbSummary = getDatabaseConfigSummary();
      if (dbSummary.host === 'unconfigured') {
        res.status(503).json({
          error: 'Thanh toán chưa khả dụng vì cơ sở dữ liệu PostgreSQL chưa được cấu hình trên môi trường này.',
          code: 'DATABASE_NOT_CONFIGURED',
        });
        return;
      }

      await ensureSeeded();
      const parsed = MultiVendorOrderSchema.safeParse(req.body);
      if (!parsed.success) {
        res.status(400).json({ error: 'Thông tin đặt hàng chưa hợp lệ.', details: parsed.error.flatten() });
        return;
      }

      const d = parsed.data;
      const batchCode = `BKM-${Date.now().toString().slice(-6)}`;

      const createdOrders = await db.transaction(async (tx) => {
        const outOrders: Array<{
          orderId: number;
          orderNumber: string;
          organizationId: number;
          bakeryName: string;
          subtotalVnd: number;
          deliveryFeeVnd: number;
          taxVnd: number;
          discountVnd: number;
          totalVnd: number;
        }> = [];

        let combinedSubtotal = 0;
        const verifiedGroups: Array<{
          organizationId: number;
          bakeryName: string;
          channel: 'marketplace' | 'rescue' | 'wholesale';
          subtotalVnd: number;
          deliveryFeeVnd: number;
          items: Array<{ productId: number | null; productName: string; variantSummary: string; quantity: number; unitPriceVnd: number }>;
        }> = [];

        for (const group of d.groups) {
          const verifiedItems: Array<{ productId: number | null; productName: string; variantSummary: string; quantity: number; unitPriceVnd: number }> = [];
          for (const item of group.items) {
            if (item.productId) {
              const [prod] = await tx.select().from(products).where(eq(products.id, item.productId)).limit(1);
              if (!prod || !prod.isActive) {
                throw { status: 404, message: `Sản phẩm #${item.productId} không tồn tại hoặc đã ngừng bán.` };
              }
              const updatedRows = await tx
                .update(products)
                .set({ stockQty: sql`${products.stockQty} - ${item.quantity}` })
                .where(and(eq(products.id, item.productId), sql`${products.stockQty} >= ${item.quantity}`))
                .returning({ id: products.id });
              if (updatedRows.length === 0) {
                throw { status: 409, message: `Không đủ tồn kho cho "${prod.name}" (Còn ${prod.stockQty}, yêu cầu ${item.quantity}).` };
              }
              const authoritativePrice =
                group.channel === 'rescue' && prod.isRescueEligible && prod.rescuePriceVnd
                  ? prod.rescuePriceVnd
                  : group.channel === 'wholesale' && item.quantity >= prod.moq
                    ? prod.wholesalePriceVnd
                    : prod.priceVnd;
              verifiedItems.push({
                productId: prod.id,
                productName: prod.name,
                variantSummary: item.variantSummary,
                quantity: item.quantity,
                unitPriceVnd: authoritativePrice,
              });
            } else {
              verifiedItems.push({
                productId: null,
                productName: item.productName,
                variantSummary: item.variantSummary,
                quantity: item.quantity,
                unitPriceVnd: item.unitPriceVnd,
              });
            }
          }
          const grpSub = verifiedItems.reduce((s, i) => s + i.quantity * i.unitPriceVnd, 0);
          const grpFee = d.fulfillmentType === 'delivery' ? estimateDeliveryFeeVnd(4.5, false, true) : 0;
          combinedSubtotal += grpSub;
          verifiedGroups.push({
            organizationId: group.organizationId,
            bakeryName: group.bakeryName || `Tiệm bánh #${group.organizationId}`,
            channel: group.channel,
            subtotalVnd: grpSub,
            deliveryFeeVnd: grpFee,
            items: verifiedItems,
          });
        }

        const totalDelivery = verifiedGroups.reduce((s, g) => s + g.deliveryFeeVnd, 0);
        const promoEval = d.voucherCode ? evaluatePromoCode(d.voucherCode, combinedSubtotal, totalDelivery) : { valid: false, discountVnd: 0 };
        let remainingDiscount = promoEval.valid ? promoEval.discountVnd : 0;

        for (let idx = 0; idx < verifiedGroups.length; idx++) {
          const g = verifiedGroups[idx];
          const isLast = idx === verifiedGroups.length - 1;
          const share = combinedSubtotal > 0 ? g.subtotalVnd / combinedSubtotal : 0;
          const grpDiscount = isLast ? remainingDiscount : Math.min(remainingDiscount, Math.round((promoEval.valid ? promoEval.discountVnd : 0) * share));
          remainingDiscount = Math.max(0, remainingDiscount - grpDiscount);

          const discounted = Math.max(0, g.subtotalVnd - grpDiscount);
          const taxVnd = Math.round(discounted * 0.08);
          const totalVnd = discounted + g.deliveryFeeVnd + taxVnd;
          const orderNumber = `${batchCode}-${idx + 1}`;

          const [created] = await tx
            .insert(orders)
            .values({
              orderNumber,
              organizationId: g.organizationId,
              userId: req.dbUserId ?? null,
              customerName: d.customerName,
              customerPhone: d.customerPhone,
              channel: g.channel,
              status: 'confirmed',
              paymentStatus: 'paid',
              paymentMethod: d.paymentMethod,
              subtotalVnd: g.subtotalVnd,
              discountVnd: grpDiscount,
              deliveryFeeVnd: g.deliveryFeeVnd,
              taxVnd,
              totalVnd,
              depositVnd: 0,
              paidVnd: totalVnd,
              fulfillmentType: d.fulfillmentType,
              deliveryAddress: d.fulfillmentType === 'delivery' ? d.deliveryAddress : 'Nhận tại cửa hàng',
              scheduledAt: new Date().toISOString().slice(0, 16).replace('T', ' '),
              notes: `[Multi-vendor ${batchCode}] ${d.notes || ''}`.trim(),
              isDemoPayment: true,
            })
            .returning();

          for (const it of g.items) {
            await tx.insert(orderItems).values({
              orderId: created.id,
              productId: it.productId,
              productName: it.productName,
              variantSummary: it.variantSummary,
              quantity: it.quantity,
              unitPriceVnd: it.unitPriceVnd,
              lineTotalVnd: it.quantity * it.unitPriceVnd,
            });
          }

          await tx.insert(orderEvents).values({
            orderId: created.id,
            fromStatus: 'draft',
            toStatus: created.status,
            actorUid: req.user?.uid ?? 'guest',
            actorRole: req.activeRole ?? 'consumer',
            note: `Tạo đơn con ${idx + 1}/${verifiedGroups.length} thuộc lô đa cửa hàng ${batchCode}`,
          });

          outOrders.push({
            orderId: created.id,
            orderNumber: created.orderNumber,
            organizationId: g.organizationId,
            bakeryName: g.bakeryName,
            subtotalVnd: g.subtotalVnd,
            deliveryFeeVnd: g.deliveryFeeVnd,
            taxVnd,
            discountVnd: grpDiscount,
            totalVnd,
          });
        }

        return outOrders;
      });

      const grandTotalVnd = createdOrders.reduce((s, o) => s + o.totalVnd, 0);
      const responseBody = {
        batchCode,
        orders: createdOrders,
        orderCount: createdOrders.length,
        grandTotalVnd,
        voucherApplied: d.voucherCode ? d.voucherCode.toUpperCase() : null,
      };
      saveIdempotency(idempotencyKey, 201, responseBody);
      res.status(201).json(responseBody);
    } catch (error: any) {
      if (error?.status) {
        res.status(error.status).json({ error: error.message });
        return;
      }
      console.error('POST /api/orders/multi-vendor failed:', error);
      res.status(500).json({ error: 'Không thể khởi tạo đơn hàng đa cửa hàng.' });
    }
  });

  app.post('/api/orders', optionalAuth, async (req: AuthRequest, res) => {
    try {
      const idempotencyKey = typeof req.headers['idempotency-key'] === 'string' ? req.headers['idempotency-key'] : undefined;
      const cached = checkIdempotency(idempotencyKey);
      if (cached) {
        res.status(cached.statusCode).json(cached.body);
        return;
      }

      await ensureSeeded();
      const parsed = CreateOrderSchema.safeParse(req.body);
      if (!parsed.success) {
        res.status(400).json({ error: 'Invalid order payload.', details: parsed.error.flatten() });
        return;
      }

      const d = parsed.data;
      const isPos = d.channel === 'pos';

      // POS checkout strictly requires authenticated cashier/owner with pos:operate + tenant membership
      if (isPos) {
        if (!req.user && !req.isDemoSession) {
          res.status(401).json({ error: 'Unauthorized: POS transactions require staff authentication.' });
          return;
        }
        if (!hasPermission(req.activeRole, 'pos:operate')) {
          res.status(403).json({ error: 'Forbidden: pos:operate permission is required.' });
          return;
        }
        if (!canAccessOrganizationResource(req, d.organizationId)) {
          res.status(403).json({ error: 'Forbidden: Cross-tenant POS sale denied.' });
          return;
        }
      }

      const result = await db.transaction(async (tx) => {
        // Authoritative server-side price lookup & atomic stock decrement preventing overselling
        const verifiedItems: Array<{
          productId: number | null;
          productName: string;
          variantSummary: string;
          quantity: number;
          unitPriceVnd: number;
        }> = [];

        for (const item of d.items) {
          if (item.productId) {
            const [prod] = await tx.select().from(products).where(eq(products.id, item.productId)).limit(1);
            if (!prod || !prod.isActive) {
              throw { status: 404, message: `Sản phẩm #${item.productId} không tồn tại hoặc đã ngừng bán.` };
            }
            // Atomic stock decrement guard: prevents concurrent overselling
            const updatedRows = await tx
              .update(products)
              .set({ stockQty: sql`${products.stockQty} - ${item.quantity}` })
              .where(and(eq(products.id, item.productId), sql`${products.stockQty} >= ${item.quantity}`))
              .returning({ id: products.id });

            if (updatedRows.length === 0) {
              throw {
                status: 409,
                message: `Không đủ tồn kho cho "${prod.name}" (Còn ${prod.stockQty}, yêu cầu ${item.quantity}).`,
              };
            }

            // Server-validated unit price (rescue price for rescue channel, wholesale price when >= MOQ, otherwise retail)
            const authoritativePrice =
              d.channel === 'rescue' && prod.isRescueEligible && prod.rescuePriceVnd
                ? prod.rescuePriceVnd
                : d.channel === 'wholesale' && item.quantity >= prod.moq
                  ? prod.wholesalePriceVnd
                  : prod.priceVnd;

            verifiedItems.push({
              productId: prod.id,
              productName: prod.name,
              variantSummary: item.variantSummary,
              quantity: item.quantity,
              unitPriceVnd: authoritativePrice,
            });
          } else {
            verifiedItems.push({
              productId: null,
              productName: item.productName,
              variantSummary: item.variantSummary,
              quantity: item.quantity,
              unitPriceVnd: item.unitPriceVnd,
            });
          }
        }

        const subtotalVnd = verifiedItems.reduce((sum, i) => sum + i.quantity * i.unitPriceVnd, 0);
        const deliveryFeeVnd =
          d.fulfillmentType === 'delivery' ? estimateDeliveryFeeVnd(4.5, d.channel === 'custom_cake', true) : 0;
        const safeDiscount = Math.min(subtotalVnd, d.discountVnd);
        const discounted = Math.max(0, subtotalVnd - safeDiscount);
        const taxVnd = Math.round(discounted * 0.08);
        const totalVnd = discounted + deliveryFeeVnd + taxVnd;
        const orderNumber = `BK-${isPos ? 'POS' : 'ORD'}-${Date.now().toString().slice(-6)}`;

        const [createdOrder] = await tx
          .insert(orders)
          .values({
            orderNumber,
            organizationId: d.organizationId,
            userId: req.dbUserId ?? null,
            customerName: d.customerName,
            customerPhone: d.customerPhone,
            channel: d.channel,
            status: isPos ? 'completed' : 'confirmed',
            paymentStatus: 'paid',
            paymentMethod: d.paymentMethod,
            subtotalVnd,
            discountVnd: safeDiscount,
            deliveryFeeVnd,
            taxVnd,
            totalVnd,
            depositVnd: 0,
            paidVnd: totalVnd,
            fulfillmentType: d.fulfillmentType,
            deliveryAddress: d.deliveryAddress,
            scheduledAt: d.scheduledAt || new Date().toISOString().slice(0, 16).replace('T', ' '),
            notes: d.notes,
            isDemoPayment: true,
          })
          .returning();

        for (const item of verifiedItems) {
          await tx.insert(orderItems).values({
            orderId: createdOrder.id,
            productId: item.productId,
            productName: item.productName,
            variantSummary: item.variantSummary,
            quantity: item.quantity,
            unitPriceVnd: item.unitPriceVnd,
            lineTotalVnd: item.quantity * item.unitPriceVnd,
          });
        }

        await tx.insert(orderEvents).values({
          orderId: createdOrder.id,
          fromStatus: 'draft',
          toStatus: createdOrder.status,
          actorUid: req.user?.uid ?? 'guest',
          actorRole: req.activeRole ?? (isPos ? 'cashier' : 'consumer'),
          note: isPos ? 'Thanh toán tại quầy POS' : 'Khởi tạo đơn hàng thành công (Demo Payment)',
        });

        if (isPos) {
          const [openShift] = await tx
            .select()
            .from(posShifts)
            .where(and(eq(posShifts.status, 'open'), eq(posShifts.organizationId, d.organizationId)))
            .orderBy(desc(posShifts.openedAt))
            .limit(1);
          if (openShift) {
            await tx
              .update(posShifts)
              .set({
                totalSalesVnd: openShift.totalSalesVnd + totalVnd,
                expectedCashVnd:
                  d.paymentMethod === 'cash' ? openShift.expectedCashVnd + totalVnd : openShift.expectedCashVnd,
                orderCount: openShift.orderCount + 1,
              })
              .where(eq(posShifts.id, openShift.id));
          }
        }

        await tx.insert(auditLogs).values({
          organizationId: d.organizationId,
          actorUid: req.user?.uid ?? 'guest',
          actorEmail: req.user?.email ?? 'guest@bakera.vn',
          actorRole: req.activeRole ?? 'guest',
          action: 'ORDER_CREATED',
          resourceType: 'order',
          resourceId: orderNumber,
          detailsJson: JSON.stringify({ channel: d.channel, totalVnd }),
        });

        return createdOrder;
      });

      const responseBody = { order: result };
      saveIdempotency(idempotencyKey, 201, responseBody);
      res.status(201).json(responseBody);
    } catch (error: unknown) {
      if (error && typeof error === 'object' && 'status' in error && 'message' in error) {
        const e = error as { status: number; message: string };
        res.status(e.status).json({ error: e.message });
        return;
      }
      console.error('POST /api/orders failed:', error);
      res.status(500).json({ error: 'Failed to create order.' });
    }
  });

  app.patch(
    '/api/orders/:id/transition',
    requireAuth,
    requirePermission('orders:manage'),
    requireOrganizationMembership(),
    async (req: AuthRequest, res) => {
      try {
        await ensureSeeded();
        const orderId = Number(req.params.id);
        const nextStatus = String(req.body?.status || '');
        const note = String(req.body?.note || '');
        const actorRole = req.activeRole || 'consumer';

        // Refunds additionally require pos:refund or finance:export permission
        if ((nextStatus === 'refund_pending' || nextStatus === 'refunded') && !hasPermission(actorRole, 'pos:refund') && !hasPermission(actorRole, 'finance:export')) {
          res.status(403).json({ error: 'Forbidden: Refund authorization requires pos:refund or finance:export.' });
          return;
        }

        const [existing] = await db.select().from(orders).where(eq(orders.id, orderId)).limit(1);
        if (!existing) {
          res.status(404).json({ error: 'Order not found.' });
          return;
        }

        if (!canAccessOrganizationResource(req, existing.organizationId)) {
          res.status(403).json({ error: 'Forbidden: Cross-tenant order modification denied.' });
          return;
        }

        if (!canTransitionOrder(existing.status, nextStatus)) {
          res.status(400).json({
            error: `Invalid state transition from "${existing.status}" to "${nextStatus}".`,
          });
          return;
        }

        const updated = await db.transaction(async (tx) => {
          const [row] = await tx
            .update(orders)
            .set({
              status: nextStatus,
              paymentStatus: nextStatus === 'refunded' ? 'refunded' : existing.paymentStatus,
              updatedAt: new Date(),
            })
            .where(eq(orders.id, orderId))
            .returning();

          await tx.insert(orderEvents).values({
            orderId,
            fromStatus: existing.status,
            toStatus: nextStatus,
            actorUid: req.user?.uid ?? 'staff',
            actorRole,
            note: note || `Chuyển trạng thái sang ${nextStatus}`,
          });

          await tx.insert(auditLogs).values({
            organizationId: existing.organizationId,
            actorUid: req.user?.uid ?? 'staff',
            actorEmail: req.user?.email ?? 'ops@bakera.vn',
            actorRole,
            action: 'ORDER_STATUS_TRANSITION',
            resourceType: 'order',
            resourceId: existing.orderNumber,
            detailsJson: JSON.stringify({ from: existing.status, to: nextStatus }),
          });
          return row;
        });

        res.json({ order: updated });
      } catch (error) {
        console.error('PATCH /api/orders/:id/transition failed:', error);
        res.status(500).json({ error: 'Failed to update order status.' });
      }
    },
  );

  // Protected POS Shift Management
  app.get(
    '/api/pos/shifts',
    requireAuth,
    requirePermission('pos:operate'),
    requireOrganizationMembership(),
    async (req: AuthRequest, res) => {
      try {
        const allowedOrgs = getAllowedOrganizationIds(req);
        const rows = await withSeed(() =>
          allowedOrgs === 'all'
            ? db.select().from(posShifts).orderBy(desc(posShifts.openedAt)).limit(30)
            : allowedOrgs.length > 0
              ? db.select().from(posShifts).where(inArray(posShifts.organizationId, allowedOrgs)).orderBy(desc(posShifts.openedAt)).limit(30)
              : Promise.resolve([]),
        );
        res.json({ shifts: rows });
      } catch (error) {
        console.error('GET /api/pos/shifts failed:', error);
        res.status(500).json({ error: 'Failed to load POS shifts.' });
      }
    },
  );

  app.post(
    '/api/pos/shifts/open',
    requireAuth,
    requirePermission('pos:operate'),
    requireOrganizationMembership(),
    requireBranchAccess(),
    async (req: AuthRequest, res) => {
      try {
        await ensureSeeded();
        const orgId = req.activeOrgId || req.memberships?.[0]?.organizationId || 1;
        if (!canAccessOrganizationResource(req, orgId)) {
          res.status(403).json({ error: 'Forbidden: Cross-tenant shift creation denied.' });
          return;
        }
        const cashierName = String(req.body?.cashierName || req.user?.name || 'Thu ngân Ca Mới');
        const branchName = String(req.body?.branchName || 'Atelier Lý Tự Trọng (Flagship)');
        const openingCashVnd = Math.max(0, Number(req.body?.openingCashVnd || 2000000));
        const [shift] = await db
          .insert(posShifts)
          .values({
            organizationId: orgId,
            branchName,
            cashierName,
            openingCashVnd,
            expectedCashVnd: openingCashVnd,
            status: 'open',
          })
          .returning();
        res.status(201).json({ shift });
      } catch (error) {
        console.error('POST /api/pos/shifts/open failed:', error);
        res.status(500).json({ error: 'Failed to open POS shift.' });
      }
    },
  );

  app.post(
    '/api/pos/shifts/:id/close',
    requireAuth,
    requirePermission('pos:operate'),
    requireOrganizationMembership(),
    async (req: AuthRequest, res) => {
      try {
        await ensureSeeded();
        const id = Number(req.params.id);
        const [existing] = await db.select().from(posShifts).where(eq(posShifts.id, id)).limit(1);
        if (!existing) {
          res.status(404).json({ error: 'POS shift not found.' });
          return;
        }
        if (!canAccessOrganizationResource(req, existing.organizationId)) {
          res.status(403).json({ error: 'Forbidden: Cross-tenant shift closure denied.' });
          return;
        }
        const actualCashVnd = Math.max(0, Number(req.body?.actualCashVnd || 0));
        const [shift] = await db
          .update(posShifts)
          .set({ actualCashVnd, status: 'closed', closedAt: new Date() })
          .where(eq(posShifts.id, id))
          .returning();
        res.json({ shift });
      } catch (error) {
        console.error('POST /api/pos/shifts/:id/close failed:', error);
        res.status(500).json({ error: 'Failed to close POS shift.' });
      }
    },
  );

  // ============================================================
  // PROTECTED RECIPES, BOM & COSTING
  // ============================================================
  app.get(
    '/api/recipes',
    requireAuth,
    requirePermission('recipes:view'),
    requireOrganizationMembership(),
    async (req: AuthRequest, res) => {
      try {
        const allowedOrgs = getAllowedOrganizationIds(req);
        const rows = await withSeed(() =>
          allowedOrgs === 'all'
            ? db.select().from(recipes).orderBy(desc(recipes.createdAt))
            : allowedOrgs.length > 0
              ? db.select().from(recipes).where(inArray(recipes.organizationId, allowedOrgs)).orderBy(desc(recipes.createdAt))
              : Promise.resolve([]),
        );
        res.json({
          recipes: rows.map((r) => ({
            ...r,
            ingredients: JSON.parse(r.ingredientsJson || '[]'),
            allergens: JSON.parse(r.allergensJson || '[]'),
          })),
        });
      } catch (error) {
        console.error('GET /api/recipes failed:', error);
        res.status(500).json({ error: 'Failed to load recipes.' });
      }
    },
  );

  app.post(
    '/api/recipes',
    requireAuth,
    requirePermission('recipes:edit'),
    requireOrganizationMembership(),
    async (req: AuthRequest, res) => {
      try {
        await ensureSeeded();
        const orgId = req.activeOrgId || req.memberships?.[0]?.organizationId || 1;
        if (!canAccessOrganizationResource(req, orgId)) {
          res.status(403).json({ error: 'Forbidden: Cross-tenant recipe write denied.' });
          return;
        }
        const body = req.body ?? {};
        const ingredients = Array.isArray(body.ingredients) ? body.ingredients : [];
        const cost = calculateRecipeCost({
          yieldQty: Number(body.yieldQty || 12),
          ingredients,
          laborMinutes: Number(body.laborMinutes || 60),
          laborRatePerHourVnd: Number(body.laborRatePerHourVnd || 90000),
          energyCostVnd: Number(body.energyCostVnd || 35000),
          packagingCostVnd: Number(body.packagingCostVnd || 30000),
          overheadPercent: Number(body.overheadPercent || 12),
          expectedWastePercent: Number(body.expectedWastePercent || 4),
          targetMarginPercent: Number(body.targetMarginPercent || 62),
        });

        const code = String(body.code || `RCP-${Date.now().toString().slice(-5)}`);
        const [created] = await db
          .insert(recipes)
          .values({
            organizationId: orgId,
            code,
            name: String(body.name || 'Công thức bánh mới'),
            category: String(body.category || 'Artisan'),
            version: 1,
            yieldQty: Number(body.yieldQty || 12),
            yieldUnit: String(body.yieldUnit || 'cái'),
            laborMinutes: Number(body.laborMinutes || 60),
            laborRatePerHourVnd: Number(body.laborRatePerHourVnd || 90000),
            energyCostVnd: Number(body.energyCostVnd || 35000),
            packagingCostVnd: Number(body.packagingCostVnd || 30000),
            overheadPercent: Number(body.overheadPercent || 12),
            expectedWastePercent: Number(body.expectedWastePercent || 4),
            targetMarginPercent: Number(body.targetMarginPercent || 62),
            allergensJson: JSON.stringify(body.allergens ?? ['Gluten', 'Dairy']),
            storageRequirements: String(body.storageRequirements || 'Bảo quản mát'),
            instructions: String(body.instructions || ''),
            ingredientsJson: JSON.stringify(ingredients),
            computedTotalCostVnd: cost.totalBatchCostVnd,
            computedUnitCostVnd: cost.unitCostVnd,
            status: 'approved',
          })
          .returning();

        res.status(201).json({ recipe: created, costBreakdown: cost });
      } catch (error) {
        console.error('POST /api/recipes failed:', error);
        res.status(500).json({ error: 'Failed to save recipe.' });
      }
    },
  );

  // ============================================================
  // PROTECTED INVENTORY FEFO & IMMUTABLE STOCK MOVEMENTS
  // ============================================================
  app.get(
    '/api/inventory',
    requireAuth,
    requirePermission('inventory:view'),
    requireOrganizationMembership(),
    async (req: AuthRequest, res) => {
      try {
        const allowedOrgs = getAllowedOrganizationIds(req);
        const [lots, movements] = await withSeed(() =>
          Promise.all([
            allowedOrgs === 'all'
              ? db.select().from(inventoryLots).orderBy(inventoryLots.expiresAt)
              : allowedOrgs.length > 0
                ? db.select().from(inventoryLots).where(inArray(inventoryLots.organizationId, allowedOrgs)).orderBy(inventoryLots.expiresAt)
                : Promise.resolve([]),
            allowedOrgs === 'all'
              ? db.select().from(stockMovements).orderBy(desc(stockMovements.createdAt)).limit(40)
              : allowedOrgs.length > 0
                ? db.select().from(stockMovements).where(inArray(stockMovements.organizationId, allowedOrgs)).orderBy(desc(stockMovements.createdAt)).limit(40)
                : Promise.resolve([]),
          ]),
        );
        res.json({ lots, movements });
      } catch (error) {
        console.error('GET /api/inventory failed:', error);
        res.status(500).json({ error: 'Failed to fetch inventory.' });
      }
    },
  );

  app.post(
    '/api/inventory/adjust',
    requireAuth,
    requirePermission('inventory:adjust'),
    requireOrganizationMembership(),
    async (req: AuthRequest, res) => {
      try {
        await ensureSeeded();
        const lotId = Number(req.body?.lotId);
        const quantityDelta = Number(req.body?.quantityDelta);
        const movementType = String(req.body?.movementType || 'adjustment');
        const reason = String(req.body?.reason || '').trim();

        if (!lotId || !Number.isFinite(quantityDelta) || quantityDelta === 0 || !reason) {
          res.status(400).json({ error: 'lotId, non-zero quantityDelta, and reason are required.' });
          return;
        }

        const result = await db.transaction(async (tx) => {
          const [lot] = await tx.select().from(inventoryLots).where(eq(inventoryLots.id, lotId)).limit(1);
          if (!lot) throw { status: 404, message: 'Inventory lot not found.' };
          if (!canAccessOrganizationResource(req, lot.organizationId)) {
            throw { status: 403, message: 'Forbidden: Cross-tenant inventory adjustment denied.' };
          }
          const nextQty = Number((lot.qtyOnHand + quantityDelta).toFixed(3));
          if (nextQty < lot.qtyReserved) {
            throw {
              status: 409,
              message: `Không cho phép tồn kho khả dụng âm (Tồn hiện tại: ${lot.qtyOnHand}, đã giữ chỗ: ${lot.qtyReserved}).`,
            };
          }

          const [updatedLot] = await tx
            .update(inventoryLots)
            .set({ qtyOnHand: nextQty })
            .where(eq(inventoryLots.id, lotId))
            .returning();

          const [movement] = await tx
            .insert(stockMovements)
            .values({
              organizationId: lot.organizationId,
              lotId: lot.id,
              movementType,
              quantityDelta,
              reason,
              referenceCode: `ADJ-${Date.now().toString().slice(-5)}`,
              actorEmail: req.user?.email ?? 'warehouse@bakera.vn',
            })
            .returning();

          await tx.insert(auditLogs).values({
            organizationId: lot.organizationId,
            actorUid: req.user?.uid ?? 'staff',
            actorEmail: req.user?.email ?? 'warehouse@bakera.vn',
            actorRole: req.activeRole ?? 'warehouse_staff',
            action: 'INVENTORY_ADJUSTED',
            resourceType: 'inventory_lot',
            resourceId: lot.batchCode,
            detailsJson: JSON.stringify({ quantityDelta, nextQty, reason }),
          });

          return { lot: updatedLot, movement };
        });

        res.json(result);
      } catch (error: unknown) {
        if (error && typeof error === 'object' && 'status' in error && 'message' in error) {
          const e = error as { status: number; message: string };
          res.status(e.status).json({ error: e.message });
          return;
        }
        console.error('POST /api/inventory/adjust failed:', error);
        res.status(500).json({ error: 'Failed to adjust inventory.' });
      }
    },
  );

  // ============================================================
  // PROTECTED SMART FACTORY MANUFACTURING & EQUIPMENT
  // ============================================================
  app.get(
    '/api/manufacturing',
    requireAuth,
    requirePermission('production:view'),
    requireOrganizationMembership(),
    async (req: AuthRequest, res) => {
      try {
        const allowedOrgs = getAllowedOrganizationIds(req);
        const [mos, assets] = await withSeed(() =>
          Promise.all([
            allowedOrgs === 'all'
              ? db.select().from(manufacturingOrders).orderBy(desc(manufacturingOrders.createdAt))
              : allowedOrgs.length > 0
                ? db.select().from(manufacturingOrders).where(inArray(manufacturingOrders.organizationId, allowedOrgs)).orderBy(desc(manufacturingOrders.createdAt))
                : Promise.resolve([]),
            allowedOrgs === 'all'
              ? db.select().from(equipmentAssets)
              : allowedOrgs.length > 0
                ? db.select().from(equipmentAssets).where(inArray(equipmentAssets.organizationId, allowedOrgs))
                : Promise.resolve([]),
          ]),
        );
        res.json({ manufacturingOrders: mos, equipment: assets, stages: PRODUCTION_STAGES });
      } catch (error) {
        console.error('GET /api/manufacturing failed:', error);
        res.status(500).json({ error: 'Failed to load manufacturing orders.' });
      }
    },
  );

  app.patch(
    '/api/manufacturing/:id/stage',
    requireAuth,
    requirePermission('production:schedule'),
    requireOrganizationMembership(),
    async (req: AuthRequest, res) => {
      try {
        await ensureSeeded();
        const id = Number(req.params.id);
        const stage = String(req.body?.stage || '');
        const actualQty = req.body?.actualQty !== undefined ? Number(req.body.actualQty) : undefined;
        const wasteQty = req.body?.wasteQty !== undefined ? Number(req.body.wasteQty) : undefined;

        if (!PRODUCTION_STAGES.includes(stage as (typeof PRODUCTION_STAGES)[number])) {
          res.status(400).json({ error: 'Invalid production stage.' });
          return;
        }

        const [existing] = await db.select().from(manufacturingOrders).where(eq(manufacturingOrders.id, id)).limit(1);
        if (!existing) {
          res.status(404).json({ error: 'Manufacturing order not found.' });
          return;
        }
        if (!canAccessOrganizationResource(req, existing.organizationId)) {
          res.status(403).json({ error: 'Forbidden: Cross-tenant production update denied.' });
          return;
        }

        const [updated] = await db
          .update(manufacturingOrders)
          .set({
            stage,
            ...(actualQty !== undefined ? { actualQty: Math.max(0, actualQty) } : {}),
            ...(wasteQty !== undefined ? { wasteQty: Math.max(0, wasteQty) } : {}),
            ...(stage === 'dispatch' ? { qualityStatus: 'passed' } : {}),
          })
          .where(eq(manufacturingOrders.id, id))
          .returning();

        res.json({ manufacturingOrder: updated });
      } catch (error) {
        console.error('PATCH /api/manufacturing/:id/stage failed:', error);
        res.status(500).json({ error: 'Failed to update production stage.' });
      }
    },
  );

  // ============================================================
  // WORKSPACE CRUD: PRODUCTS, BRANCHES, INVITATIONS
  // ============================================================
  app.post(
    '/api/workspace/products',
    requireAuth,
    requirePermission('orders:manage'),
    requireOrganizationMembership(),
    async (req: AuthRequest, res) => {
      try {
        await ensureSeeded();
        const parsed = z
          .object({
            name: z.string().min(2).max(160),
            nameEn: z.string().min(2).max(160).optional(),
            category: z.string().min(2).max(60),
            priceVnd: z.number().int().min(1000),
            wholesalePriceVnd: z.number().int().min(1000).optional(),
            costVnd: z.number().int().min(500).optional(),
            stockQty: z.number().int().min(0).default(20),
            moq: z.number().int().min(1).default(1),
            description: z.string().max(800).default('Sản phẩm mới từ xưởng bánh BAKERA.'),
          })
          .safeParse(req.body);
        if (!parsed.success) {
          res.status(400).json({ error: 'Invalid product fields.', details: parsed.error.flatten() });
          return;
        }
        const orgId = req.activeOrgId || req.memberships?.[0]?.organizationId || 1;
        const d = parsed.data;
        const slug = `${d.name
          .toLowerCase()
          .normalize('NFD')
          .replace(/[\u0300-\u036f]/g, '')
          .replace(/[^a-z0-9]+/g, '-')}-${Date.now().toString().slice(-4)}`;
        const [created] = await db
          .insert(products)
          .values({
            organizationId: orgId,
            slug,
            sku: `BK-${Date.now().toString().slice(-5)}`,
            name: d.name,
            nameEn: d.nameEn || d.name,
            category: d.category,
            description: d.description,
            priceVnd: d.priceVnd,
            wholesalePriceVnd: d.wholesalePriceVnd || Math.round(d.priceVnd * 0.78),
            costVnd: d.costVnd || Math.round(d.priceVnd * 0.38),
            stockQty: d.stockQty,
            moq: d.moq,
            imageUrl: '/images/croissant-butter.jpg',
          })
          .returning();
        res.status(201).json({ product: created });
      } catch (error) {
        console.error('POST /api/workspace/products failed:', error);
        res.status(500).json({ error: 'Failed to create product.' });
      }
    },
  );

  app.post(
    '/api/workspace/branches',
    requireAuth,
    requirePermission('orders:manage'),
    requireOrganizationMembership(),
    async (req: AuthRequest, res) => {
      try {
        await ensureSeeded();
        const parsed = z
          .object({
            name: z.string().min(2).max(120),
            city: z.string().min(2).max(60),
            district: z.string().min(2).max(60),
            address: z.string().min(4).max(200),
            openingHours: z.string().default('07:00 - 21:00'),
          })
          .safeParse(req.body);
        if (!parsed.success) {
          res.status(400).json({ error: 'Invalid branch details.' });
          return;
        }
        const orgId = req.activeOrgId || req.memberships?.[0]?.organizationId || 1;
        const [created] = await db
          .insert(branches)
          .values({
            organizationId: orgId,
            name: parsed.data.name,
            code: `BR-${orgId}-${Date.now().toString().slice(-3)}`,
            city: parsed.data.city,
            district: parsed.data.district,
            address: parsed.data.address,
            lat: 10.7769,
            lng: 106.7009,
            openingHours: parsed.data.openingHours,
          })
          .returning();
        res.status(201).json({ branch: created });
      } catch (error) {
        console.error('POST /api/workspace/branches failed:', error);
        res.status(500).json({ error: 'Failed to create branch.' });
      }
    },
  );

  app.post(
    '/api/workspace/invitations',
    requireAuth,
    requirePermission('crm:manage'),
    requireOrganizationMembership(),
    async (req: AuthRequest, res) => {
      try {
        const parsed = z
          .object({
            email: z.string().email(),
            role: z.string().min(2).max(40),
            branchName: z.string().default('Flagship'),
            locale: z.enum(['vi', 'en', 'zh-CN', 'ja', 'ko', 'es']).default('vi'),
          })
          .safeParse(req.body);
        if (!parsed.success || !isValidRoleId(parsed.data.role)) {
          res.status(400).json({ error: 'Valid email and role are required.' });
          return;
        }
        // Prevent non-platform admins from inviting super/platform administrators
        if (isPlatformAdminRole(parsed.data.role) && !isPlatformAdminRole(req.activeRole)) {
          res.status(403).json({ error: 'Forbidden: Only platform administrators can invite admin roles.' });
          return;
        }

        const notification = await sendTransactionalEmail({
          to: parsed.data.email,
          template: 'employee_invitation',
          locale: parsed.data.locale as SupportedLocale,
          summaryLine: `Bạn được mời tham gia chi nhánh ${parsed.data.branchName} với vai trò ${parsed.data.role}.`,
        });

        await db.insert(auditLogs).values({
          organizationId: req.activeOrgId ?? 1,
          actorUid: req.user?.uid ?? 'owner',
          actorEmail: req.user?.email ?? 'owner@bakera.vn',
          actorRole: req.activeRole ?? 'bakery_owner',
          action: 'EMPLOYEE_INVITED',
          resourceType: 'invitation',
          resourceId: parsed.data.email,
          detailsJson: JSON.stringify({ role: parsed.data.role, branchName: parsed.data.branchName, deliveryStatus: notification.status }),
        });

        res.status(201).json({ invitation: parsed.data, notification });
      } catch (error) {
        console.error('POST /api/workspace/invitations failed:', error);
        res.status(500).json({ error: 'Failed to send employee invitation.' });
      }
    },
  );

  // ============================================================
  // FOOD SAFETY, PUBLIC FOOD PASSPORT & PROTECTED RECALL MANAGEMENT
  // ============================================================
  app.get('/api/food-passports', requireAuth, requirePermission('quality:inspect'), requireOrganizationMembership(), async (req: AuthRequest, res) => {
    try {
      const allowedOrgs = getAllowedOrganizationIds(req);
      const rows = await withSeed(() =>
        allowedOrgs === 'all'
          ? db.select().from(foodPassports).orderBy(desc(foodPassports.createdAt))
          : allowedOrgs.length > 0
            ? db.select().from(foodPassports).where(inArray(foodPassports.organizationId, allowedOrgs)).orderBy(desc(foodPassports.createdAt))
            : Promise.resolve([]),
      );
      res.json({
        passports: rows.map((p) => ({
          ...p,
          ingredientLots: JSON.parse(p.ingredientLotsJson || '[]'),
          allergens: JSON.parse(p.allergensJson || '[]'),
          nutritionEstimate: JSON.parse(p.nutritionEstimateJson || '{}'),
        })),
      });
    } catch (error) {
      console.error('GET /api/food-passports failed:', error);
      res.status(500).json({ error: 'Failed to load food passports.' });
    }
  });

  // Public Food Passport QR view — strictly excludes confidential supplier pricing & customer PII
  app.get('/api/food-passports/:code', async (req, res) => {
    try {
      const [passport] = await withSeed(() =>
        db.select().from(foodPassports).where(eq(foodPassports.passportCode, req.params.code)).limit(1),
      );
      if (!passport) {
        res.status(404).json({ error: 'Food Passport not found.' });
        return;
      }
      const [org] = await db.select().from(organizations).where(eq(organizations.id, passport.organizationId)).limit(1);
      const rawLots = JSON.parse(passport.ingredientLotsJson || '[]') as Array<{ ingredient: string; origin: string; lot: string }>;
      res.json({
        passport: {
          passportCode: passport.passportCode,
          productName: passport.productName,
          batchCode: passport.batchCode,
          manufacturedAt: passport.manufacturedAt,
          expiresAt: passport.expiresAt,
          storageTemp: passport.storageTemp,
          crossContactWarning: passport.crossContactWarning,
          inspectionStatus: passport.inspectionStatus,
          recallStatus: passport.recallStatus,
          recallReason: passport.recallReason,
          bakeryName: org?.name ?? 'BAKERA Verified Producer',
          bakeryCity: org?.city ?? '',
          ingredientLots: rawLots.map(({ ingredient, origin, lot }) => ({ ingredient, origin, lot })),
          allergens: JSON.parse(passport.allergensJson || '[]'),
          nutritionEstimate: JSON.parse(passport.nutritionEstimateJson || '{}'),
        },
      });
    } catch (error) {
      console.error('GET /api/food-passports/:code failed:', error);
      res.status(500).json({ error: 'Failed to fetch food passport.' });
    }
  });

  app.post(
    '/api/food-passports/:id/recall',
    requireAuth,
    requirePermission('quality:recall'),
    requireOrganizationMembership(),
    async (req: AuthRequest, res) => {
      try {
        await ensureSeeded();
        const id = Number(req.params.id);
        const reason = String(req.body?.reason || '').trim();
        const action = req.body?.action === 'close' ? 'closed' : 'active_recall';

        if (action === 'active_recall' && !reason) {
          res.status(400).json({ error: 'Recall reason is required.' });
          return;
        }

        const [existing] = await db.select().from(foodPassports).where(eq(foodPassports.id, id)).limit(1);
        if (!existing) {
          res.status(404).json({ error: 'Food passport not found.' });
          return;
        }
        if (!canAccessOrganizationResource(req, existing.organizationId)) {
          res.status(403).json({ error: 'Forbidden: Cross-tenant recall action denied.' });
          return;
        }

        const [updated] = await db.transaction(async (tx) => {
          const rows = await tx
            .update(foodPassports)
            .set({
              recallStatus: action,
              recallReason: action === 'active_recall' ? reason : reason || 'Đã hoàn tất thu hồi và khắc phục',
            })
            .where(eq(foodPassports.id, id))
            .returning();

          await tx.insert(auditLogs).values({
            organizationId: existing.organizationId,
            actorUid: req.user?.uid ?? 'qc-lead',
            actorEmail: req.user?.email ?? 'qc@bakera.vn',
            actorRole: req.activeRole ?? 'quality_controller',
            action: action === 'active_recall' ? 'PRODUCT_RECALL_TRIGGERED' : 'PRODUCT_RECALL_CLOSED',
            resourceType: 'food_passport',
            resourceId: existing.passportCode,
            detailsJson: JSON.stringify({ reason }),
          });
          return rows;
        });

        res.json({ passport: updated });
      } catch (error) {
        console.error('POST /api/food-passports/:id/recall failed:', error);
        res.status(500).json({ error: 'Failed to update recall status.' });
      }
    },
  );

  // ============================================================
  // PAYOS PAYMENT LINKS & VERIFIED WEBHOOKS
  // ============================================================
  app.post('/api/payments/payos/create-link', requireAuth, async (req: AuthRequest, res) => {
    try {
      const orderId = Number(req.body?.orderId);
      if (!orderId) {
        res.status(400).json({ error: 'orderId is required.' });
        return;
      }
      const [order] = await db.select().from(orders).where(eq(orders.id, orderId)).limit(1);
      if (!order) {
        res.status(404).json({ error: 'Order not found.' });
        return;
      }
      const appUrl = process.env['APP_URL'] || 'http://localhost:3000';
      const amountVnd = order.paymentStatus === 'deposit_paid' ? Math.max(0, order.totalVnd - order.paidVnd) : order.totalVnd;
      const link = await createPayosPaymentLink({
        orderCode: order.id,
        orderNumber: order.orderNumber,
        amountVnd,
        description: `BAKERA ${order.orderNumber}`,
        returnUrl: `${appUrl}/account`,
        cancelUrl: `${appUrl}/account`,
        buyerName: order.customerName,
        buyerEmail: req.user?.email,
      });
      res.json({ payment: link, providerStatus: getPayosConfigStatus() });
    } catch (error) {
      console.error('POST /api/payments/payos/create-link failed:', error);
      res.status(502).json({ error: 'Unable to create PayOS payment link.' });
    }
  });

  app.post('/api/payments/payos/webhook', async (req, res) => {
    try {
      const payload = req.body ?? {};
      const data = payload.data && typeof payload.data === 'object' ? (payload.data as Record<string, unknown>) : null;
      const signature = typeof payload.signature === 'string' ? payload.signature : '';

      if (!data || !verifyPayosWebhookSignature(data, signature)) {
        res.status(401).json({ error: 'Invalid PayOS webhook signature.' });
        return;
      }

      const orderCode = Number(data.orderCode);
      const paidAmount = Number(data.amount || 0);
      const [existing] = await db.select().from(orders).where(eq(orders.id, orderCode)).limit(1);
      if (!existing) {
        res.status(404).json({ error: 'Referenced order not found.' });
        return;
      }

      if (existing.paymentStatus === 'paid' && !existing.isDemoPayment) {
        res.json({ status: 'idempotent_already_paid', orderNumber: existing.orderNumber });
        return;
      }

      await db.transaction(async (tx) => {
        const nextPaid = existing.paidVnd + paidAmount;
        await tx
          .update(orders)
          .set({
            paidVnd: nextPaid,
            paymentStatus: nextPaid >= existing.totalVnd ? 'paid' : 'deposit_paid',
            isDemoPayment: false,
            updatedAt: new Date(),
          })
          .where(eq(orders.id, existing.id));

        await tx.insert(auditLogs).values({
          organizationId: existing.organizationId,
          actorUid: 'payos-webhook',
          actorEmail: 'webhook@payos.vn',
          actorRole: 'system',
          action: 'PAYOS_WEBHOOK_RECONCILED',
          resourceType: 'order',
          resourceId: existing.orderNumber,
          detailsJson: JSON.stringify({ paidAmount, orderCode }),
        });
      });

      res.json({ status: 'reconciled', orderNumber: existing.orderNumber });
    } catch (error) {
      console.error('POST /api/payments/payos/webhook failed:', error);
      res.status(500).json({ error: 'Webhook processing failed.' });
    }
  });

  // ============================================================
  // ACADEMY & COMMUNITY
  // ============================================================
  app.get('/api/courses', async (_req, res) => {
    try {
      const rows = await withSeed(() => db.select().from(courses).orderBy(desc(courses.enrolledCount)));
      res.json({ courses: rows.map((c) => ({ ...c, syllabus: JSON.parse(c.syllabusJson || '[]') })) });
    } catch (error) {
      console.error('GET /api/courses failed:', error);
      res.status(500).json({ error: 'Failed to fetch academy courses.' });
    }
  });

  app.get('/api/community', async (_req, res) => {
    try {
      const rows = await withSeed(() => db.select().from(communityPosts).orderBy(desc(communityPosts.createdAt)));
      res.json({ posts: rows });
    } catch (error) {
      console.error('GET /api/community failed:', error);
      res.status(500).json({ error: 'Failed to load community feed.' });
    }
  });

  app.post('/api/community', requireAuth, async (req: AuthRequest, res) => {
    try {
      await ensureSeeded();
      const parsed = z
        .object({
          authorName: z.string().min(2).max(100),
          authorRole: z.string().min(2).max(60).default('Baker'),
          bakeryName: z.string().min(2).max(100).default('BAKERA Community'),
          category: z.enum(['showcase', 'recipe', 'event', 'competition', 'job']).default('showcase'),
          title: z.string().min(4).max(180),
          body: z.string().min(10).max(2000),
        })
        .safeParse(req.body);
      if (!parsed.success) {
        res.status(400).json({ error: 'Please complete title and post body.' });
        return;
      }
      const [post] = await db.insert(communityPosts).values(parsed.data).returning();
      res.status(201).json({ post });
    } catch (error) {
      console.error('POST /api/community failed:', error);
      res.status(500).json({ error: 'Failed to publish community post.' });
    }
  });

  // ============================================================
  // PROTECTED LIVE BI ANALYTICS, 16 INTELLIGENCE ENGINES, AI COPILOT & ADMIN
  // ============================================================
  app.get(
    '/api/analytics/overview',
    requireAuth,
    requirePermission('finance:view'),
    requireOrganizationMembership(),
    async (req: AuthRequest, res) => {
      try {
        const allowedOrgs = getAllowedOrganizationIds(req);
        const [allOrders, allRecipes, allLots, allMos, allOrgs, allProducts, allEquipment, logs, allBranches] = await withSeed(() =>
          Promise.all([
            allowedOrgs === 'all' ? db.select().from(orders) : allowedOrgs.length ? db.select().from(orders).where(inArray(orders.organizationId, allowedOrgs)) : Promise.resolve([]),
            allowedOrgs === 'all' ? db.select().from(recipes) : allowedOrgs.length ? db.select().from(recipes).where(inArray(recipes.organizationId, allowedOrgs)) : Promise.resolve([]),
            allowedOrgs === 'all' ? db.select().from(inventoryLots) : allowedOrgs.length ? db.select().from(inventoryLots).where(inArray(inventoryLots.organizationId, allowedOrgs)) : Promise.resolve([]),
            allowedOrgs === 'all' ? db.select().from(manufacturingOrders) : allowedOrgs.length ? db.select().from(manufacturingOrders).where(inArray(manufacturingOrders.organizationId, allowedOrgs)) : Promise.resolve([]),
            db.select().from(organizations),
            allowedOrgs === 'all' ? db.select().from(products) : allowedOrgs.length ? db.select().from(products).where(inArray(products.organizationId, allowedOrgs)) : Promise.resolve([]),
            allowedOrgs === 'all' ? db.select().from(equipmentAssets) : allowedOrgs.length ? db.select().from(equipmentAssets).where(inArray(equipmentAssets.organizationId, allowedOrgs)) : Promise.resolve([]),
            db.select().from(auditLogs).orderBy(desc(auditLogs.createdAt)).limit(30),
            allowedOrgs === 'all' ? db.select().from(branches) : allowedOrgs.length ? db.select().from(branches).where(inArray(branches.organizationId, allowedOrgs)) : Promise.resolve([]),
          ]),
        );

        const gmvVnd = allOrders.reduce((s, o) => s + o.totalVnd, 0);
        const collectedVnd = allOrders.reduce((s, o) => s + o.paidVnd, 0);
        const receivableVnd = Math.max(0, gmvVnd - collectedVnd);
        const avgOrderValueVnd = allOrders.length > 0 ? Math.round(gmvVnd / allOrders.length) : 0;
        const completedCount = allOrders.filter((o) => o.status === 'completed').length;
        const pendingOrders = allOrders.filter((o) => !['completed', 'cancelled', 'refunded'].includes(o.status)).length;

        const todayIso = new Date().toISOString().slice(0, 10);
        const soonIso = new Date(Date.now() + 14 * 86400000).toISOString().slice(0, 10);
        const lowStockLots = allLots.filter((l) => l.qtyOnHand - l.qtyReserved <= l.reorderPoint);
        const expiringSoonLots = allLots.filter((l) => l.expiresAt >= todayIso && l.expiresAt <= soonIso);
        const inventoryValuationVnd = Math.round(allLots.reduce((s, l) => s + l.qtyOnHand * l.unitCostVnd, 0));

        const avgGrossMarginPct =
          allRecipes.length > 0
            ? Number((allRecipes.reduce((s, r) => s + r.targetMarginPercent, 0) / allRecipes.length).toFixed(1))
            : 62;

        const plannedUnits = allMos.reduce((s, m) => s + m.plannedQty, 0);
        const actualUnits = allMos.reduce((s, m) => s + m.actualQty, 0);
        const wasteUnits = allMos.reduce((s, m) => s + m.wasteQty, 0);
        const yieldPct = plannedUnits > 0 ? Number(((actualUnits / plannedUnits) * 100).toFixed(1)) : 100;

        const channelMap: Record<string, { channel: string; revenueVnd: number; orders: number }> = {};
        for (const o of allOrders) {
          if (!channelMap[o.channel]) channelMap[o.channel] = { channel: o.channel, revenueVnd: 0, orders: 0 };
          channelMap[o.channel].revenueVnd += o.totalVnd;
          channelMap[o.channel].orders += 1;
        }

        const avgEquipmentUtilizationPct =
          allEquipment.length > 0
            ? Math.round(allEquipment.reduce((s, e) => s + e.utilizationPercent, 0) / allEquipment.length)
            : 0;

        res.json({
          kpis: {
            gmvVnd,
            collectedVnd,
            receivableVnd,
            inventoryValuationVnd,
            avgOrderValueVnd,
            totalOrders: allOrders.length,
            completedOrders: completedCount,
            pendingOrders,
            activeOrganizations: allOrgs.length,
            activeBranches: allBranches.length,
            activeProducts: allProducts.length,
            lowStockCount: lowStockLots.length,
            expiringSoonCount: expiringSoonLots.length,
            avgGrossMarginPct,
            activeManufacturingOrders: allMos.filter((m) => m.stage !== 'dispatch').length,
            productionYieldPct: yieldPct,
            wasteUnits,
            avgEquipmentUtilizationPct,
          },
          revenueByChannel: Object.values(channelMap),
          branches: allBranches,
          intelligenceEngines: SIXTEEN_INTELLIGENCE_ENGINES,
          integrations: INTEGRATION_ADAPTERS,
          payosStatus: getPayosConfigStatus(),
          emailStatus: getEmailProviderStatus(),
          auditLogs: hasPermission(req.activeRole, 'admin:audit') ? logs : logs.filter((l) => allowedOrgs === 'all' || (l.organizationId && allowedOrgs.includes(l.organizationId))),
          metricDefinitions: [
            { metric: 'GMV', formula: 'SUM(orders.total_vnd) trên phạm vi tổ chức được cấp quyền trong PostgreSQL.' },
            { metric: 'AOV', formula: 'GMV / COUNT(orders) — giá trị đơn hàng bình quân.' },
            { metric: 'Gross Margin %', formula: '(Giá bán - Giá vốn đơn vị) / Giá bán × 100 (khác với Markup %).' },
            { metric: 'Production Yield %', formula: 'SUM(actual_qty) / SUM(planned_qty) × 100 trên bảng manufacturing_orders.' },
          ],
        });
      } catch (error) {
        console.error('GET /api/analytics/overview failed:', error);
        res.status(500).json({ error: 'Failed to compute analytics.' });
      }
    },
  );

  app.post('/api/intelligence/run', requireAuth, (req: AuthRequest, res) => {
    const code = String(req.body?.code || 'BAKERA LINGUA') as IntelligenceEngineCode;
    const valid = SIXTEEN_INTELLIGENCE_ENGINES.some((e) => e.code === code);
    if (!valid) {
      res.status(400).json({ error: 'Unknown BAKERA intelligence engine code.' });
      return;
    }
    const output = executeIntelligenceEngine(code, (req.body?.payload as Record<string, unknown>) || {});
    res.json(output);
  });

  app.post('/api/ai/copilot', requireAuth, requireOrganizationMembership(), async (req: AuthRequest, res) => {
    try {
      const question = String(req.body?.question || '').trim();
      const locale = String(req.body?.locale || 'vi');
      if (!question) {
        res.status(400).json({ error: 'Question is required.' });
        return;
      }

      const allowedOrgs = getAllowedOrganizationIds(req);
      const [allOrders, allRecipes, allLots, allMos] = await withSeed(() =>
        Promise.all([
          allowedOrgs === 'all' ? db.select().from(orders) : allowedOrgs.length ? db.select().from(orders).where(inArray(orders.organizationId, allowedOrgs)) : Promise.resolve([]),
          allowedOrgs === 'all' ? db.select().from(recipes) : allowedOrgs.length ? db.select().from(recipes).where(inArray(recipes.organizationId, allowedOrgs)) : Promise.resolve([]),
          allowedOrgs === 'all' ? db.select().from(inventoryLots) : allowedOrgs.length ? db.select().from(inventoryLots).where(inArray(inventoryLots.organizationId, allowedOrgs)) : Promise.resolve([]),
          allowedOrgs === 'all' ? db.select().from(manufacturingOrders) : allowedOrgs.length ? db.select().from(manufacturingOrders).where(inArray(manufacturingOrders.organizationId, allowedOrgs)) : Promise.resolve([]),
        ]),
      );

      const todayIso = new Date().toISOString().slice(0, 10);
      const soonIso = new Date(Date.now() + 14 * 86400000).toISOString().slice(0, 10);
      const result = await runBakeraCopilot({
        question,
        locale,
        liveContext: {
          totalRevenueVnd: allOrders.reduce((s, o) => s + o.totalVnd, 0),
          orderCount: allOrders.length,
          pendingOrders: allOrders.filter((o) => !['completed', 'cancelled', 'refunded'].includes(o.status)).length,
          lowStockCount: allLots.filter((l) => l.qtyOnHand - l.qtyReserved <= l.reorderPoint).length,
          expiringSoonCount: allLots.filter((l) => l.expiresAt >= todayIso && l.expiresAt <= soonIso).length,
          activeProductionOrders: allMos.filter((m) => m.stage !== 'dispatch').length,
          avgGrossMarginPct:
            allRecipes.length > 0
              ? Number((allRecipes.reduce((s, r) => s + r.targetMarginPercent, 0) / allRecipes.length).toFixed(1))
              : 62,
        },
      });
      res.json(result);
    } catch (error) {
      console.error('POST /api/ai/copilot failed:', error);
      res.status(502).json({ error: 'BAKERA AI Copilot is temporarily unavailable.' });
    }
  });

  // Protected Platform Admin Console API
  app.get('/api/admin/overview', requireAuth, requirePermission('admin:platform'), async (_req, res) => {
    try {
      const [allUsers, allOrgs, logs] = await withSeed(() =>
        Promise.all([
          db.select().from(users).orderBy(desc(users.createdAt)).limit(50),
          db.select().from(organizations).orderBy(desc(organizations.createdAt)),
          db.select().from(auditLogs).orderBy(desc(auditLogs.createdAt)).limit(50),
        ]),
      );
      res.json({
        users: allUsers.map((u) => ({
          id: u.id,
          email: u.email,
          fullName: u.fullName,
          activeRole: u.activeRole,
          preferredLang: u.preferredLang,
          loyaltyPoints: u.loyaltyPoints,
        })),
        organizations: allOrgs,
        auditLogs: logs,
        notifications: getNotificationHistory(),
        payosStatus: getPayosConfigStatus(),
        emailStatus: getEmailProviderStatus(),
        databaseConfig: getDatabaseConfigSummary(),
      });
    } catch (error) {
      console.error('GET /api/admin/overview failed:', error);
      res.status(500).json({ error: 'Failed to load platform administration overview.' });
    }
  });

  app.post(
    '/api/admin/seed-demo',
    requireAuth,
    requirePermission('admin:platform'),
    async (req: AuthRequest, res) => {
      if (resolveOperatingMode(process.env).operatingMode === 'PRODUCTION') {
        res.status(403).json({
          error: 'Không cho phép khởi tạo dữ liệu mẫu trên môi trường production thương mại.',
          code: 'DEMO_SEED_BLOCKED_IN_PROD',
        });
        return;
      }
      if (activeSeedTask) {
        res.status(409).json({
          error: 'Một tiến trình khởi tạo dữ liệu mẫu đang chạy. Vui lòng đợi hoàn tất.',
          code: 'SEED_IN_PROGRESS',
        });
        return;
      }

      const stage = req.body?.stage === 'B' ? 'B' : 'A';
      const confirm = req.body?.confirmDemo === true;
      if (!confirm) {
        res.status(400).json({ error: 'Cần xác nhận rõ ràng confirmDemo: true để khởi tạo dữ liệu.' });
        return;
      }

      activeSeedTask = runScaleSeed(stage);
      try {
        const result = await activeSeedTask;
        res.json({ status: 'seeded', ...result });
      } catch (error) {
        console.error('POST /api/admin/seed-demo failed:', error);
        res.status(500).json({ error: 'Khởi tạo dữ liệu mẫu thất bại.' });
      } finally {
        activeSeedTask = null;
      }
    },
  );

  // ============================================================
  // EXPERIENCE MODE, SERVICE SIMULATION & CENTRALIZED CONFIG
  // ============================================================
  const manualGraphEdges: CommerceGraphEdge[] = [...DEFAULT_COMMERCE_GRAPH_EDGES];

  // Unified Mode & Capability Endpoints (SMP10 — NEVER cached across envs!)
  app.get('/api/capabilities', (_req, res) => {
    res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate');
    res.json(getServerCapabilities());
  });

  app.get('/api/diagnostics', (_req, res) => {
    res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate');
    const modeRes = resolveOperatingMode(process.env);
    const caps = getServerCapabilities();
    const dbSummary = getDatabaseConfigSummary();
    const payos = getPayosConfigStatus();
    res.json({
      version: caps.deploymentVersion,
      deploymentId: caps.deploymentId,
      cacheVersion: CACHE_VERSION,
      operatingMode: caps.operatingMode,
      modeSourceVar: modeRes.sourceVar,
      configConflict: modeRes.configConflict,
      conflictReason: modeRes.conflictReason,
      dataSource: caps.dataSource,
      transactionMode: caps.transactionMode,
      demoAdapterStatus: 'ready',
      databaseStatus: dbSummary.host === 'unconfigured' ? 'unconfigured' : 'configured',
      paymentStatus: payos.configured ? 'configured' : 'simulated',
      checkoutCapability: caps.canCheckout ? 'enabled' : 'disabled',
      canAcceptRealPayment: caps.canAcceptRealPayment,
      readOnlyReason: caps.readOnlyReason,
      secretsExposed: false,
      checkedAt: new Date().toISOString(),
    });
  });

  app.get('/api/experience/config', (_req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    const caps = getServerCapabilities();
    const mode = caps.operatingMode;
    res.json({
      mode,
      operatingMode: caps.operatingMode,
      dataSource: caps.dataSource,
      transactionMode: caps.transactionMode,
      checkoutDisabled: caps.checkoutDisabled,
      canAddToCart: caps.canAddToCart,
      canCheckout: caps.canCheckout,
      canSimulatePayment: caps.canSimulatePayment,
      canAcceptRealPayment: caps.canAcceptRealPayment,
      allFeaturesUnlocked: mode !== 'PRODUCTION',
      allowDemoRoleSwitch: mode !== 'PRODUCTION',
      unlockedModulesCount: UNLOCKED_EXPERIENCE_MODULES.length,
      unlockedModules: UNLOCKED_EXPERIENCE_MODULES,
      roleCards: EXPERIENCE_ROLE_CARDS,
      noteVi: caps.bannerMessageVi || 'Chế độ PRODUCTION đang bật — quyền quản trị và thanh toán được bảo vệ chặt chẽ.',
    });
  });

  app.get('/api/admin/system-config', optionalAuth, (req: AuthRequest, res) => {
    const mode = resolveExperienceMode(process.env);
    const isAdmin = req.activeRole === 'super_administrator' || req.activeRole === 'bakery_owner';
    if (mode === 'PRODUCTION' && !isAdmin) {
      res.status(403).json({ error: 'Yêu cầu quyền quản trị hệ thống.', code: 'FORBIDDEN' });
      return;
    }
    const items = buildSystemConfigStatus(process.env);
    res.json({
      mode,
      totalServices: items.length,
      configuredCount: items.filter((i) => i.status === 'configured').length,
      simulatedCount: items.filter((i) => i.status === 'simulated').length,
      missingCount: items.filter((i) => i.status === 'missing').length,
      services: items,
      secretsExposed: false,
    });
  });

  const SimulateServiceSchema = z.object({
    service: z.enum(['payment', 'email', 'sms', 'push', 'delivery', 'ai', 'invoice', 'webhook', 'storage']),
    outcome: z.enum(['success', 'failure', 'timeout', 'cancel', 'refund']).default('success'),
    amountVnd: z.number().int().min(0).max(500_000_000).optional(),
  });

  app.post('/api/simulate/service', (req, res) => {
    const mode = resolveExperienceMode(process.env);
    if (mode === 'PRODUCTION') {
      res.status(403).json({
        error: 'Trình mô phỏng dịch vụ bị tắt trong chế độ PRODUCTION.',
        code: 'SIMULATION_DISABLED_IN_PROD',
      });
      return;
    }
    const parsed = SimulateServiceSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Tham số mô phỏng không hợp lệ.', details: parsed.error.flatten() });
      return;
    }
    const result = runServiceSimulation(
      parsed.data.service as SimulatedServiceName,
      parsed.data.outcome as SimulationOutcome,
      parsed.data.amountVnd ?? 350000,
    );
    res.json(result);
  });

  // ============================================================
  // GLOBAL COMMERCE GRAPH, RECOMMENDATIONS & GROWTH WORKSPACE
  // ============================================================
  app.get('/api/commerce-graph/product/:slug', (req, res) => {
    const catalog = getDemoFallbackCatalog();
    const bakeries = getDemoFallbackBakeries();
    const targetSlug = String(req.params.slug || '');
    const product = catalog.find((p) => p.slug === targetSlug) || null;
    const refCategory = String(req.query.category || product?.category || 'Celebration Cakes');
    const refPrice = Number(req.query.priceVnd || product?.priceVnd || 280000);
    const refName = String(req.query.name || product?.name || 'Bánh tươi');
    const refServings = Number(req.query.servings || product?.servings || 6);

    const syntheticSource: MarketplaceProductDTO = product || {
      id: 0,
      organizationId: Number(req.query.organizationId || 0),
      slug: targetSlug,
      sku: 'REF',
      name: refName,
      nameEn: refName,
      category: refCategory,
      subCategory: '',
      description: '',
      priceVnd: refPrice,
      wholesalePriceVnd: Math.round(refPrice * 0.8),
      moq: 1,
      retailMoq: 1,
      unit: 'phần',
      servings: refServings,
      stockQty: 10,
      imageUrl: '/images/cake-celebration.jpg',
      rating: 4.8,
      isFeatured: false,
      isActive: true,
      isRescueEligible: false,
      rescuePriceVnd: null,
      rescuePickupWindow: null,
      allergens: [],
      dietary: [],
      occasionTags: [],
      variants: [],
      bakeryName: '',
      bakerySlug: '',
      bakeryCity: String(req.query.city || ''),
      bakeryDistrict: '',
      sameDayEligible: true,
      isDemoFallback: true,
    };

    const similar = recommendProducts(syntheticSource, catalog, {
      city: String(req.query.city || ''),
      limit: 6,
    });
    const samePrice = catalog
      .filter(
        (p) =>
          p.isActive &&
          !p.isB2B &&
          p.slug !== targetSlug &&
          p.priceVnd >= refPrice * 0.7 &&
          p.priceVnd <= refPrice * 1.3,
      )
      .slice(0, 4);
    const sameBakery = product
      ? catalog.filter((p) => p.bakerySlug === product.bakerySlug && p.slug !== targetSlug).slice(0, 4)
      : [];
    const crossSells = getSmartCrossSells(syntheticSource, catalog, 4);
    const upsells = getSmartUpsells(syntheticSource);
    const articles = getRelatedArticles(refCategory, 3);
    const similarBakeries = bakeries
      .filter((b) => ['bakery', 'home_baker', 'franchise'].includes(b.businessType))
      .slice(0, 4);
    const relatedCombos = getOfficeCombos().slice(0, 3);
    const activePromos = getPromoPrograms().slice(0, 3);

    res.json({
      source: 'commerce_graph_rule_engine',
      labelVi: 'Gợi ý kết hợp',
      isDemoRecommendation: true,
      similar,
      samePrice,
      sameBakery,
      crossSells,
      upsells,
      articles,
      similarBakeries,
      relatedCombos,
      activePromos,
      subscriptionHint: {
        eligible: !syntheticSource.isB2B,
        recommendedInterval: /cake/i.test(refCategory) ? 'monthly' : 'weekly',
        targetPath: '/subscriptions',
      },
    });
  });

  app.get('/api/commerce-graph/category/:category', (req, res) => {
    const cat = decodeURIComponent(String(req.params.category || 'all'));
    const data = getCategoryDiscovery360(cat, getDemoFallbackCatalog(), getDemoFallbackBakeries());
    res.json(data);
  });

  app.get('/api/commerce-graph/bakery/:slug', (req, res) => {
    const slug = String(req.params.slug || '');
    const bakeries = getDemoFallbackBakeries();
    const catalog = getDemoFallbackCatalog();
    const bakery = bakeries.find((b) => b.slug === slug);
    const city = bakery?.city || String(req.query.city || 'TP. Hồ Chí Minh');
    const similarBakeries = bakeries
      .filter(
        (b) =>
          b.slug !== slug &&
          ['bakery', 'home_baker', 'franchise'].includes(b.businessType) &&
          b.city === city,
      )
      .slice(0, 4);
    const signatureProducts = bakery ? catalog.filter((p) => p.bakerySlug === slug).slice(0, 6) : [];
    res.json({
      trustStatus: bakery ? 'demo_data' : 'reference_directory',
      trustLabelVi: bakery ? 'Dữ liệu Demo Beta (tách biệt dữ liệu thương mại)' : 'Hồ sơ tham khảo',
      similarBakeries: similarBakeries.length ? similarBakeries : bakeries.slice(0, 4),
      signatureProducts,
      promos: getPromoPrograms().slice(0, 3),
      officeCombos: getOfficeCombos().slice(0, 2),
      capabilitiesLinks: [
        { label: 'Đặt bánh theo yêu cầu 3D', to: '/cake-studio' },
        { label: 'Đặt tiệc & Combo', to: '/party-planner' },
        { label: 'Đặt định kỳ', to: '/subscriptions' },
      ],
    });
  });

  app.get('/api/commerce-graph/recommendations', (req, res) => {
    const catalog = getDemoFallbackCatalog();
    const city = String(req.query.city || '');
    const occasion = String(req.query.occasion || '');
    const maxBudget = Number(req.query.maxPrice || 0) || undefined;
    const limit = Math.min(Math.max(Number(req.query.limit || 8), 1), 24);
    const recs = recommendProducts(null, catalog, {
      city,
      occasionSlug: occasion || undefined,
      preferredBudgetMaxVnd: maxBudget,
      limit,
    });
    res.json({
      labelVi: 'Gợi ý kết hợp',
      recommendations: recs,
      total: recs.length,
    });
  });

  app.get('/api/growth/overview', (_req, res) => {
    const mode = resolveExperienceMode(process.env);
    res.json({
      mode,
      edges: manualGraphEdges,
      articles: CONTENT_COMMERCE_ARTICLES.map((a) => ({
        id: a.id,
        titleVi: a.titleVi,
        category: a.category,
        relatedCategories: a.relatedCategories,
      })),
      experiments: [
        { id: 'exp-1', name: 'Cross-sell nến & thiệp trên trang Bánh sinh nhật', status: 'running', variantA: 'Hiển thị cuối trang', variantB: 'Checklist ngay dưới nút mua', dataSource: 'demo_preview' },
        { id: 'exp-2', name: 'Gợi ý hộp quà Vàng Kem trong giỏ hàng', status: 'running', variantA: '1 gợi ý gọn', variantB: '2 gợi ý kèm giá chênh', dataSource: 'demo_preview' },
      ],
    });
  });

  const CreateGraphRuleSchema = z.object({
    fromType: z.enum(['Product', 'Category', 'Collection', 'Occasion', 'Article', 'Bakery']),
    fromId: z.string().min(1).max(120),
    relation: z.enum([
      'RELATED_TO', 'SIMILAR_TO', 'COMPLEMENTS', 'UPGRADE_TO', 'BELONGS_TO',
      'SUITABLE_FOR', 'PART_OF_BUNDLE', 'FEATURED_IN', 'SUBSCRIBE_TO', 'CUSTOMIZABLE_WITH',
    ]),
    toType: z.enum(['Product', 'Category', 'Collection', 'Occasion', 'Article', 'Bundle', 'Service', 'Subscription', 'CakeTemplate']),
    toId: z.string().min(1).max(120),
    labelVi: z.string().min(2).max(80),
    weight: z.number().int().min(1).max(100).default(80),
    isSponsored: z.boolean().optional(),
  });

  app.post('/api/growth/rules', optionalAuth, (req: AuthRequest, res) => {
    const mode = resolveExperienceMode(process.env);
    if (mode === 'PRODUCTION' && !req.dbUserId) {
      res.status(401).json({ error: 'Yêu cầu đăng nhập quản trị.' });
      return;
    }
    const parsed = CreateGraphRuleSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Dữ liệu liên kết không hợp lệ.', details: parsed.error.flatten() });
      return;
    }
    const created: CommerceGraphEdge = {
      id: `edg-m-${Date.now().toString(36)}`,
      ...parsed.data,
      source: req.activeRole === 'super_administrator' ? 'admin_manual' : 'vendor_manual',
      status: 'active',
      validUntil: null,
      displayRule: 'Manual rule configured via Growth Workspace',
    };
    manualGraphEdges.unshift(created);
    res.status(201).json({ edge: created });
  });

  // ============================================================
  // MEDIA ASSET MANIFEST & DUPLICATE AUDIT (SMP09 ULTRA)
  // ============================================================
  app.get('/api/public/media-manifest', (_req, res) => {
    const audit = detectExactDuplicates(MEDIA_ASSET_REGISTRY);
    res.json({
      verifiedCount: MEDIA_ASSET_REGISTRY.length,
      exactDuplicateGroups: audit.duplicateGroups,
      uniqueHashes: audit.uniqueHashes,
      assets: MEDIA_ASSET_REGISTRY,
      noteVi: 'Danh mục hình ảnh thật đã xác minh SHA-256 trên ổ đĩa (/public/images/). Không báo cáo khống số lượng chưa có tài nguyên thực tế.',
    });
  });

  // ============================================================
  // CENTRAL CMS API (Draft / Preview / Publish / Schedule / Rollback)
  // ============================================================
  app.get('/api/public/cms/config', (req, res) => {
    const preview = req.query.preview === 'true';
    res.json(getPublicCmsConfig(preview));
  });

  app.get('/api/cms/admin', (_req, res) => {
    res.json(getCmsAdminSnapshot());
  });

  const canMutateCms = (req: AuthRequest): boolean => {
    const modeRes = resolveOperatingMode(process.env);
    if (modeRes.operatingMode === 'PRODUCTION') {
      return isPlatformAdminRole(req.activeRole);
    }
    return true;
  };

  app.post('/api/cms/draft', optionalAuth, (req: AuthRequest, res) => {
    if (!canMutateCms(req)) {
      res.status(403).json({ error: 'Cần quyền Quản trị viên trong chế độ Production.' });
      return;
    }
    const body = req.body || {};
    const snapshot = saveCmsDraft(
      {
        homepageSections: Array.isArray(body.homepageSections) ? body.homepageSections : undefined,
        megaMenuOverrides: Array.isArray(body.megaMenuOverrides) ? body.megaMenuOverrides : undefined,
        heroBanner: body.heroBanner && typeof body.heroBanner === 'object' ? body.heroBanner : undefined,
      },
      req.activeRole || 'admin-demo',
      typeof body.note === 'string' && body.note.trim() ? body.note.trim() : 'Lưu bản nháp từ CMS Manager',
    );
    res.json(snapshot);
  });

  app.post('/api/cms/publish', optionalAuth, (req: AuthRequest, res) => {
    if (!canMutateCms(req)) {
      res.status(403).json({ error: 'Cần quyền Quản trị viên trong chế độ Production.' });
      return;
    }
    const note = typeof req.body?.note === 'string' && req.body.note.trim() ? req.body.note.trim() : 'Xuất bản nội dung CMS';
    res.json(publishCmsDraft(req.activeRole || 'admin-demo', note));
  });

  app.post('/api/cms/unpublish', optionalAuth, (req: AuthRequest, res) => {
    if (!canMutateCms(req)) {
      res.status(403).json({ error: 'Cần quyền Quản trị viên trong chế độ Production.' });
      return;
    }
    res.json(unpublishCms(req.activeRole || 'admin-demo'));
  });

  app.post('/api/cms/schedule', optionalAuth, (req: AuthRequest, res) => {
    if (!canMutateCms(req)) {
      res.status(403).json({ error: 'Cần quyền Quản trị viên trong chế độ Production.' });
      return;
    }
    const scheduledAt = typeof req.body?.scheduledAt === 'string' ? req.body.scheduledAt.trim() : '';
    if (!scheduledAt) {
      res.status(400).json({ error: 'Vui lòng chọn thời điểm xuất bản hợp lệ.' });
      return;
    }
    res.json(scheduleCmsDraft(scheduledAt, req.activeRole || 'admin-demo'));
  });

  app.post('/api/cms/rollback', optionalAuth, (req: AuthRequest, res) => {
    if (!canMutateCms(req)) {
      res.status(403).json({ error: 'Cần quyền Quản trị viên trong chế độ Production.' });
      return;
    }
    const targetVersion = Number(req.body?.version);
    if (!Number.isFinite(targetVersion) || targetVersion <= 0) {
      res.status(400).json({ error: 'Số phiên bản không hợp lệ.' });
      return;
    }
    const result = rollbackCmsVersion(targetVersion, req.activeRole || 'admin-demo');
    if (!result.ok) {
      res.status(404).json({ error: result.error });
      return;
    }
    res.json(result.snapshot);
  });

  // ============================================================
  // DYNAMIC XML SITEMAP & ROBOTS.TXT (SEO)
  // ============================================================
  app.get('/robots.txt', (_req, res) => {
    const base = (process.env.APP_URL || 'https://bakera-beta.vercel.app').replace(/\/$/, '');
    res.type('text/plain').send(
      `User-agent: *\nAllow: /\nDisallow: /admin\nDisallow: /workspace\nDisallow: /account\nDisallow: /experience\nSitemap: ${base}/sitemap.xml\n`,
    );
  });

  app.get('/sitemap.xml', (_req, res) => {
    const base = (process.env.APP_URL || 'https://bakera-beta.vercel.app').replace(/\/$/, '');
    const staticRoutes = [
      '/', '/market', '/fresh', '/moments', '/party-planner', '/office',
      '/subscriptions', '/map', '/cake-studio', '/services', '/corporate-gifts',
      '/promotions', '/journal', '/recipes', '/academy',
    ];
    const occasionRoutes = MOMENT_OCCASIONS.map((o) => `/moments/${o.slug}`);
    const catRoutes = MARKETPLACE_CATEGORIES
      .filter((c) => c.id !== 'all' && !c.isB2B)
      .map((c) => `/market/${encodeURIComponent(c.id)}`);
    const allPaths = [...staticRoutes, ...occasionRoutes, ...catRoutes];
    const langs = SUPPORTED_LOCALES;
    const urlsXml = allPaths
      .map((p) => {
        const loc = `${base}${p}`;
        const alts = langs
          .map((l) => `    <xhtml:link rel="alternate" hreflang="${l}" href="${loc}?lang=${l}"/>`)
          .join('\n');
        return `  <url>\n    <loc>${loc}</loc>\n    <changefreq>weekly</changefreq>\n${alts}\n  </url>`;
      })
      .join('\n');
    res.type('application/xml').send(
      `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${urlsXml}\n</urlset>`,
    );
  });

  // Global Express error handler — ensures JSON response & prevents raw crashes
  app.use((err: unknown, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
    console.error('BAKERA Express unhandled route error:', err);
    if (res.headersSent) return;
    const isJsonSyntaxError =
      typeof err === 'object' && err !== null && 'type' in err && (err as { type?: string }).type === 'entity.parse.failed';
    if (isJsonSyntaxError) {
      res.status(400).json({ error: 'Nội dung JSON không hợp lệ.', code: 'INVALID_JSON' });
      return;
    }
    res.status(500).json({ error: 'Đã xảy ra lỗi nội bộ máy chủ.', code: 'INTERNAL_SERVER_ERROR' });
  });

  return app;
}
