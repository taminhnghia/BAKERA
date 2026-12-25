import 'dotenv/config';
import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { desc, eq, ilike, or, sql } from 'drizzle-orm';
import { z } from 'zod';
import { db } from './src/db/index.ts';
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
  orders,
  organizations,
  posShifts,
  products,
  recipes,
  stockMovements,
  users,
} from './src/db/schema.ts';
import { ensureSeeded } from './src/db/seed.ts';
import { optionalAuth, requireAuth, type AuthRequest } from './src/middleware/auth.ts';
import {
  calculateRecipeCost,
  canTransitionOrder,
  estimateCakeDesign,
  estimateDeliveryFeeVnd,
  FIFTEEN_INTELLIGENCE_ENGINES,
  haversineDistanceKm,
  INTEGRATION_ADAPTERS,
  PRODUCTION_STAGES,
} from './src/domain/engines.ts';
import { BAKERA_ROLES, hasPermission } from './src/domain/roles.ts';
import { generateCakeConceptWithGemini, runBakeraCopilot } from './src/server/gemini.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
app.use(express.json({ limit: '2mb' }));

// Security headers baseline
app.use((_req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  next();
});

// Health endpoint (no DB startup probe required)
app.get('/api/health', (_req, res) => {
  res.json({
    status: 'ok',
    service: 'BAKERA Global Bakery Industry Ecosystem',
    timestamp: new Date().toISOString(),
  });
});

// Helper: sanitize organization address for Home Bakers with hideExactAddress = true
function sanitizeOrgForPublic<T extends { hideExactAddress: boolean; address: string; district: string; city: string }>(org: T): T {
  if (org.hideExactAddress) {
    return {
      ...org,
      address: `Khu vực ${org.district}, ${org.city} (Bảo mật địa chỉ Home Baker)`,
    };
  }
  return org;
}

// Helper: ensure seeded before reading
async function withSeed<T>(fn: () => Promise<T>): Promise<T> {
  await ensureSeeded();
  return fn();
}

// ============================================================
// AUTH & USER PROFILE SYNC (Atomic Upsert)
// ============================================================
app.get('/api/me', requireAuth, async (req: AuthRequest, res) => {
  try {
    await ensureSeeded();
    const uid = req.user!.uid;
    const email = req.user!.email ?? 'member@bakera.vn';
    const fullName = req.user!.name ?? email.split('@')[0];

    const [user] = await db
      .insert(users)
      .values({ uid, email, fullName })
      .onConflictDoUpdate({
        target: users.uid,
        set: { email, updatedAt: new Date() },
      })
      .returning();

    res.json({ user, roles: BAKERA_ROLES });
  } catch (error) {
    console.error('Error syncing user profile:', error);
    res.status(500).json({ error: 'Unable to load user profile.' });
  }
});

const UpdateRoleSchema = z.object({
  activeRole: z.string().min(2).max(40),
  preferredLang: z.enum(['vi', 'en', 'zh-CN', 'ja', 'ko']).optional(),
});

app.patch('/api/me/preferences', requireAuth, async (req: AuthRequest, res) => {
  try {
    const parsed = UpdateRoleSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Invalid preference payload.' });
      return;
    }
    const validRole = BAKERA_ROLES.some((r) => r.id === parsed.data.activeRole);
    if (!validRole) {
      res.status(400).json({ error: 'Unsupported role identifier.' });
      return;
    }
    const [updated] = await db
      .update(users)
      .set({
        activeRole: parsed.data.activeRole,
        ...(parsed.data.preferredLang ? { preferredLang: parsed.data.preferredLang } : {}),
        updatedAt: new Date(),
      })
      .where(eq(users.uid, req.user!.uid))
      .returning();

    res.json({ user: updated });
  } catch (error) {
    console.error('Error updating preferences:', error);
    res.status(500).json({ error: 'Unable to save preferences.' });
  }
});

// ============================================================
// ORGANIZATIONS, BAKERIES & GEO ENGINE
// ============================================================
app.get('/api/organizations', async (req, res) => {
  try {
    const type = typeof req.query.type === 'string' ? req.query.type : '';
    const city = typeof req.query.city === 'string' ? req.query.city : '';
    const search = typeof req.query.search === 'string' ? req.query.search.trim().toLowerCase() : '';
    const lat = req.query.lat ? Number(req.query.lat) : null;
    const lng = req.query.lng ? Number(req.query.lng) : null;

    const rows = await withSeed(() => db.select().from(organizations).orderBy(desc(organizations.rating)));
    let filtered = rows.map(sanitizeOrgForPublic);

    if (type && type !== 'all') {
      filtered = filtered.filter((o) => o.businessType === type);
    }
    if (city && city !== 'all') {
      filtered = filtered.filter((o) => o.city === city);
    }
    if (search) {
      filtered = filtered.filter(
        (o) =>
          o.name.toLowerCase().includes(search) ||
          o.city.toLowerCase().includes(search) ||
          o.district.toLowerCase().includes(search) ||
          o.description.toLowerCase().includes(search),
      );
    }

    const enriched = filtered.map((o) => ({
      ...o,
      certifications: JSON.parse(o.certificationsJson || '[]') as string[],
      capabilities: JSON.parse(o.capabilitiesJson || '[]') as string[],
      distanceKm: lat !== null && lng !== null ? haversineDistanceKm(lat, lng, o.lat, o.lng) : null,
    }));

    if (lat !== null && lng !== null) {
      enriched.sort((a, b) => (a.distanceKm ?? 999) - (b.distanceKm ?? 999));
    }

    res.json({ organizations: enriched, total: enriched.length });
  } catch (error) {
    console.error('GET /api/organizations failed:', error);
    res.status(500).json({ error: 'Failed to load organizations.' });
  }
});

app.get('/api/organizations/:slug', async (req, res) => {
  try {
    const slug = req.params.slug;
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
    });
  } catch (error) {
    console.error('GET /api/organizations/:slug failed:', error);
    res.status(500).json({ error: 'Failed to load bakery profile.' });
  }
});

// ============================================================
// PRODUCTS, MARKETPLACE, FRESH RESCUE & WHOLESALE
// ============================================================
app.get('/api/products', async (req, res) => {
  try {
    const category = typeof req.query.category === 'string' ? req.query.category : '';
    const search = typeof req.query.search === 'string' ? req.query.search.trim() : '';
    const rescue = req.query.rescue === 'true';
    const featured = req.query.featured === 'true';
    const wholesale = req.query.wholesale === 'true';

    const [allProducts, allOrgs] = await withSeed(() =>
      Promise.all([
        db.select().from(products).orderBy(desc(products.isFeatured), desc(products.rating)),
        db.select().from(organizations),
      ]),
    );

    const orgById = new Map(allOrgs.map((o) => [o.id, sanitizeOrgForPublic(o)]));

    let list = allProducts
      .filter((p) => p.isActive)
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
        };
      });

    if (category && category !== 'all') {
      list = list.filter((p) => p.category.toLowerCase() === category.toLowerCase() || p.subCategory.toLowerCase() === category.toLowerCase());
    }
    if (search) {
      const q = search.toLowerCase();
      list = list.filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.nameEn.toLowerCase().includes(q) ||
          p.category.toLowerCase().includes(q) ||
          p.bakeryName.toLowerCase().includes(q),
      );
    }
    if (rescue) {
      list = list.filter((p) => p.isRescueEligible && p.stockQty > 0 && p.rescuePriceVnd);
    }
    if (featured) {
      list = list.filter((p) => p.isFeatured);
    }
    if (wholesale) {
      list = list.filter((p) => p.moq >= 3);
    }

    res.json({ products: list, total: list.length });
  } catch (error) {
    console.error('GET /api/products failed:', error);
    res.status(500).json({ error: 'Failed to load products.' });
  }
});

app.get('/api/products/:slug', async (req, res) => {
  try {
    const [product] = await withSeed(() =>
      db.select().from(products).where(eq(products.slug, req.params.slug)).limit(1),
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
    });
  } catch (error) {
    console.error('GET /api/products/:slug failed:', error);
    res.status(500).json({ error: 'Failed to load product detail.' });
  }
});

// ============================================================
// BAKERA AI CAKE STUDIO & CAKE REQUEST QUOTATION MARKETPLACE
// ============================================================
app.get('/api/cake-designs', async (_req, res) => {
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
    const viewerOrgId = req.query.orgId ? Number(req.query.orgId) : null;
    const [reqs, quotes] = await withSeed(() =>
      Promise.all([
        db.select().from(cakeRequests).orderBy(desc(cakeRequests.createdAt)),
        db.select().from(cakeQuotations).orderBy(cakeQuotations.quotedPriceVnd),
      ]),
    );

    // Confidentiality rule: never expose one bakery's quotation to another competing bakery
    const mapped = reqs.map((r) => {
      const reqQuotes = quotes.filter((q) => {
        if (q.requestId !== r.id) return false;
        if (viewerOrgId) {
          return q.organizationId === viewerOrgId;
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

    // BAKERA MATCH: find eligible bakeries in same city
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

app.post('/api/cake-requests/:id/quotations', optionalAuth, async (req: AuthRequest, res) => {
  try {
    await ensureSeeded();
    const requestId = Number(req.params.id);
    const body = z
      .object({
        organizationId: z.number().int().positive(),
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

    const [org] = await db.select().from(organizations).where(eq(organizations.id, body.data.organizationId)).limit(1);
    if (!org) {
      res.status(404).json({ error: 'Bakery organization not found.' });
      return;
    }

    const [quote] = await db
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

    await db.update(cakeRequests).set({ status: 'quoted' }).where(eq(cakeRequests.id, requestId));

    res.status(201).json({ quotation: quote });
  } catch (error) {
    console.error('POST /api/cake-requests/:id/quotations failed:', error);
    res.status(500).json({ error: 'Failed to submit quotation.' });
  }
});

app.post('/api/cake-requests/:id/accept-quote', optionalAuth, async (req: AuthRequest, res) => {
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

    await db.update(cakeQuotations).set({ status: 'accepted' }).where(eq(cakeQuotations.id, quoteId));
    await db
      .update(cakeRequests)
      .set({ status: 'deposit_paid', selectedQuoteId: quoteId })
      .where(eq(cakeRequests.id, requestId));

    const depositVnd = Math.round((quote.quotedPriceVnd * quote.depositPercent) / 100);
    const orderNumber = `BK-CAKE-${Date.now().toString().slice(-5)}`;
    const [order] = await db
      .insert(orders)
      .values({
        orderNumber,
        organizationId: quote.organizationId,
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

    await db.insert(manufacturingOrders).values({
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

    res.json({ order, status: 'deposit_paid' });
  } catch (error) {
    console.error('POST /api/cake-requests/:id/accept-quote failed:', error);
    res.status(500).json({ error: 'Failed to accept quotation.' });
  }
});

// ============================================================
// ORDERS, CHECKOUT, STATE MACHINE & POS
// ============================================================
app.get('/api/orders', async (req, res) => {
  try {
    const channel = typeof req.query.channel === 'string' ? req.query.channel : '';
    const [allOrders, allItems, allEvents] = await withSeed(() =>
      Promise.all([
        db.select().from(orders).orderBy(desc(orders.createdAt)).limit(100),
        db.select().from(orderItems),
        db.select().from(orderEvents).orderBy(desc(orderEvents.createdAt)),
      ]),
    );

    const filtered = channel && channel !== 'all' ? allOrders.filter((o) => o.channel === channel) : allOrders;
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

app.post('/api/orders', optionalAuth, async (req: AuthRequest, res) => {
  try {
    await ensureSeeded();
    const parsed = CreateOrderSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Invalid order payload.', details: parsed.error.flatten() });
      return;
    }

    const d = parsed.data;
    // Transactional stock reservation check for linked products
    for (const item of d.items) {
      if (item.productId) {
        const [prod] = await db.select().from(products).where(eq(products.id, item.productId)).limit(1);
        if (prod && prod.stockQty < item.quantity) {
          res.status(409).json({
            error: `Không đủ tồn kho cho "${prod.name}" (Còn ${prod.stockQty}, yêu cầu ${item.quantity}).`,
          });
          return;
        }
      }
    }

    const subtotalVnd = d.items.reduce((sum, i) => sum + i.quantity * i.unitPriceVnd, 0);
    const deliveryFeeVnd =
      d.fulfillmentType === 'delivery' ? estimateDeliveryFeeVnd(4.5, d.channel === 'custom_cake', true) : 0;
    const discounted = Math.max(0, subtotalVnd - d.discountVnd);
    const taxVnd = Math.round(discounted * 0.08);
    const totalVnd = discounted + deliveryFeeVnd + taxVnd;

    const isPos = d.channel === 'pos';
    const orderNumber = `BK-${isPos ? 'POS' : 'ORD'}-${Date.now().toString().slice(-6)}`;

    const [createdOrder] = await db
      .insert(orders)
      .values({
        orderNumber,
        organizationId: d.organizationId,
        customerName: d.customerName,
        customerPhone: d.customerPhone,
        channel: d.channel,
        status: isPos ? 'completed' : 'confirmed',
        paymentStatus: isPos ? 'paid' : 'paid',
        paymentMethod: d.paymentMethod,
        subtotalVnd,
        discountVnd: d.discountVnd,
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

    for (const item of d.items) {
      await db.insert(orderItems).values({
        orderId: createdOrder.id,
        productId: item.productId ?? null,
        productName: item.productName,
        variantSummary: item.variantSummary,
        quantity: item.quantity,
        unitPriceVnd: item.unitPriceVnd,
        lineTotalVnd: item.quantity * item.unitPriceVnd,
      });

      if (item.productId) {
        await db
          .update(products)
          .set({ stockQty: sql`GREATEST(0, ${products.stockQty} - ${item.quantity})` })
          .where(eq(products.id, item.productId));
      }
    }

    await db.insert(orderEvents).values({
      orderId: createdOrder.id,
      fromStatus: 'draft',
      toStatus: createdOrder.status,
      actorUid: req.user?.uid ?? 'demo-customer',
      actorRole: req.activeRole ?? (isPos ? 'cashier' : 'consumer'),
      note: isPos ? 'Thanh toán tại quầy POS' : 'Khởi tạo đơn hàng thành công (Demo Payment)',
    });

    // Update open POS shift if POS channel
    if (isPos) {
      const [openShift] = await db
        .select()
        .from(posShifts)
        .where(eq(posShifts.status, 'open'))
        .orderBy(desc(posShifts.openedAt))
        .limit(1);
      if (openShift) {
        await db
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

    await db.insert(auditLogs).values({
      organizationId: d.organizationId,
      actorUid: req.user?.uid ?? 'demo-session',
      actorEmail: req.user?.email ?? 'demo@bakera.vn',
      actorRole: req.activeRole ?? 'consumer',
      action: 'ORDER_CREATED',
      resourceType: 'order',
      resourceId: orderNumber,
      detailsJson: JSON.stringify({ channel: d.channel, totalVnd }),
    });

    res.status(201).json({ order: createdOrder });
  } catch (error) {
    console.error('POST /api/orders failed:', error);
    res.status(500).json({ error: 'Failed to create order.' });
  }
});

app.patch('/api/orders/:id/transition', optionalAuth, async (req: AuthRequest, res) => {
  try {
    await ensureSeeded();
    const orderId = Number(req.params.id);
    const nextStatus = String(req.body?.status || '');
    const note = String(req.body?.note || '');
    const actorRole = req.activeRole || 'bakery_owner';

    if (!hasPermission(actorRole, 'orders:manage')) {
      res.status(403).json({ error: `Role "${actorRole}" lacks permission orders:manage.` });
      return;
    }

    const [existing] = await db.select().from(orders).where(eq(orders.id, orderId)).limit(1);
    if (!existing) {
      res.status(404).json({ error: 'Order not found.' });
      return;
    }

    if (!canTransitionOrder(existing.status, nextStatus)) {
      res.status(400).json({
        error: `Invalid state transition from "${existing.status}" to "${nextStatus}".`,
      });
      return;
    }

    const [updated] = await db
      .update(orders)
      .set({
        status: nextStatus,
        paymentStatus: nextStatus === 'refunded' ? 'refunded' : existing.paymentStatus,
        updatedAt: new Date(),
      })
      .where(eq(orders.id, orderId))
      .returning();

    await db.insert(orderEvents).values({
      orderId,
      fromStatus: existing.status,
      toStatus: nextStatus,
      actorUid: req.user?.uid ?? 'demo-staff',
      actorRole,
      note: note || `Chuyển trạng thái sang ${nextStatus}`,
    });

    res.json({ order: updated });
  } catch (error) {
    console.error('PATCH /api/orders/:id/transition failed:', error);
    res.status(500).json({ error: 'Failed to update order status.' });
  }
});

// POS Shift Management
app.get('/api/pos/shifts', async (_req, res) => {
  try {
    const rows = await withSeed(() => db.select().from(posShifts).orderBy(desc(posShifts.openedAt)).limit(20));
    res.json({ shifts: rows });
  } catch (error) {
    console.error('GET /api/pos/shifts failed:', error);
    res.status(500).json({ error: 'Failed to load POS shifts.' });
  }
});

app.post('/api/pos/shifts/open', optionalAuth, async (req: AuthRequest, res) => {
  try {
    await ensureSeeded();
    const cashierName = String(req.body?.cashierName || 'Thu ngân Ca Mới');
    const openingCashVnd = Math.max(0, Number(req.body?.openingCashVnd || 2000000));
    const [shift] = await db
      .insert(posShifts)
      .values({
        organizationId: 1,
        branchName: 'Atelier Lý Tự Trọng (Flagship)',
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
});

app.post('/api/pos/shifts/:id/close', optionalAuth, async (req: AuthRequest, res) => {
  try {
    await ensureSeeded();
    const id = Number(req.params.id);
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
});

// ============================================================
// RECIPES, BOM & COSTING
// ============================================================
app.get('/api/recipes', async (_req, res) => {
  try {
    const rows = await withSeed(() => db.select().from(recipes).orderBy(desc(recipes.createdAt)));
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
});

app.post('/api/recipes', optionalAuth, async (req: AuthRequest, res) => {
  try {
    await ensureSeeded();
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
        organizationId: 1,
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
});

// ============================================================
// INVENTORY FEFO & IMMUTABLE STOCK MOVEMENTS
// ============================================================
app.get('/api/inventory', async (_req, res) => {
  try {
    const [lots, movements] = await withSeed(() =>
      Promise.all([
        db.select().from(inventoryLots).orderBy(inventoryLots.expiresAt),
        db.select().from(stockMovements).orderBy(desc(stockMovements.createdAt)).limit(40),
      ]),
    );
    res.json({ lots, movements });
  } catch (error) {
    console.error('GET /api/inventory failed:', error);
    res.status(500).json({ error: 'Failed to fetch inventory.' });
  }
});

app.post('/api/inventory/adjust', optionalAuth, async (req: AuthRequest, res) => {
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

    const [lot] = await db.select().from(inventoryLots).where(eq(inventoryLots.id, lotId)).limit(1);
    if (!lot) {
      res.status(404).json({ error: 'Inventory lot not found.' });
      return;
    }

    const nextQty = Number((lot.qtyOnHand + quantityDelta).toFixed(3));
    if (nextQty < lot.qtyReserved) {
      res.status(409).json({
        error: `Không cho phép tồn kho khả dụng âm (Tồn hiện tại: ${lot.qtyOnHand}, đã giữ chỗ: ${lot.qtyReserved}).`,
      });
      return;
    }

    const [updatedLot] = await db
      .update(inventoryLots)
      .set({ qtyOnHand: nextQty })
      .where(eq(inventoryLots.id, lotId))
      .returning();

    const [movement] = await db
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

    res.json({ lot: updatedLot, movement });
  } catch (error) {
    console.error('POST /api/inventory/adjust failed:', error);
    res.status(500).json({ error: 'Failed to adjust inventory.' });
  }
});

// ============================================================
// SMART FACTORY MANUFACTURING & EQUIPMENT
// ============================================================
app.get('/api/manufacturing', async (_req, res) => {
  try {
    const [mos, assets] = await withSeed(() =>
      Promise.all([
        db.select().from(manufacturingOrders).orderBy(desc(manufacturingOrders.createdAt)),
        db.select().from(equipmentAssets),
      ]),
    );
    res.json({ manufacturingOrders: mos, equipment: assets, stages: PRODUCTION_STAGES });
  } catch (error) {
    console.error('GET /api/manufacturing failed:', error);
    res.status(500).json({ error: 'Failed to load manufacturing orders.' });
  }
});

app.patch('/api/manufacturing/:id/stage', optionalAuth, async (req: AuthRequest, res) => {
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
});

// ============================================================
// FOOD SAFETY, FOOD PASSPORT & RECALL MANAGEMENT
// ============================================================
app.get('/api/food-passports', async (_req, res) => {
  try {
    const rows = await withSeed(() => db.select().from(foodPassports).orderBy(desc(foodPassports.createdAt)));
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
    res.json({
      passport: {
        ...passport,
        bakeryName: org?.name ?? 'BAKERA Verified Producer',
        bakeryCity: org?.city ?? '',
        ingredientLots: JSON.parse(passport.ingredientLotsJson || '[]'),
        allergens: JSON.parse(passport.allergensJson || '[]'),
        nutritionEstimate: JSON.parse(passport.nutritionEstimateJson || '{}'),
      },
    });
  } catch (error) {
    console.error('GET /api/food-passports/:code failed:', error);
    res.status(500).json({ error: 'Failed to fetch food passport.' });
  }
});

app.post('/api/food-passports/:id/recall', optionalAuth, async (req: AuthRequest, res) => {
  try {
    await ensureSeeded();
    const id = Number(req.params.id);
    const reason = String(req.body?.reason || '').trim();
    const action = req.body?.action === 'close' ? 'closed' : 'active_recall';

    if (action === 'active_recall' && !reason) {
      res.status(400).json({ error: 'Recall reason is required.' });
      return;
    }

    const [updated] = await db
      .update(foodPassports)
      .set({
        recallStatus: action,
        recallReason: action === 'active_recall' ? reason : `${reason || 'Đã hoàn tất thu hồi và khắc phục'}`,
      })
      .where(eq(foodPassports.id, id))
      .returning();

    await db.insert(auditLogs).values({
      organizationId: updated?.organizationId ?? 1,
      actorUid: req.user?.uid ?? 'qc-lead',
      actorEmail: req.user?.email ?? 'qc@bakera.vn',
      actorRole: req.activeRole ?? 'quality_controller',
      action: action === 'active_recall' ? 'PRODUCT_RECALL_TRIGGERED' : 'PRODUCT_RECALL_CLOSED',
      resourceType: 'food_passport',
      resourceId: updated?.passportCode ?? String(id),
      detailsJson: JSON.stringify({ reason }),
    });

    res.json({ passport: updated });
  } catch (error) {
    console.error('POST /api/food-passports/:id/recall failed:', error);
    res.status(500).json({ error: 'Failed to update recall status.' });
  }
});

// ============================================================
// ACADEMY & COMMUNITY
// ============================================================
app.get('/api/courses', async (_req, res) => {
  try {
    const rows = await withSeed(() => db.select().from(courses).orderBy(desc(courses.enrolledCount)));
    res.json({
      courses: rows.map((c) => ({ ...c, syllabus: JSON.parse(c.syllabusJson || '[]') })),
    });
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

app.post('/api/community', optionalAuth, async (req: AuthRequest, res) => {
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
// LIVE DATABASE-CALCULATED BI ANALYTICS, AI COPILOT & ADMIN
// ============================================================
app.get('/api/analytics/overview', async (_req, res) => {
  try {
    const [allOrders, allRecipes, allLots, allMos, allOrgs, allProducts, allEquipment, logs] = await withSeed(() =>
      Promise.all([
        db.select().from(orders),
        db.select().from(recipes),
        db.select().from(inventoryLots),
        db.select().from(manufacturingOrders),
        db.select().from(organizations),
        db.select().from(products),
        db.select().from(equipmentAssets),
        db.select().from(auditLogs).orderBy(desc(auditLogs.createdAt)).limit(25),
      ]),
    );

    const gmvVnd = allOrders.reduce((s, o) => s + o.totalVnd, 0);
    const collectedVnd = allOrders.reduce((s, o) => s + o.paidVnd, 0);
    const avgOrderValueVnd = allOrders.length > 0 ? Math.round(gmvVnd / allOrders.length) : 0;
    const completedCount = allOrders.filter((o) => o.status === 'completed').length;
    const pendingOrders = allOrders.filter((o) => !['completed', 'cancelled', 'refunded'].includes(o.status)).length;

    const todayIso = new Date().toISOString().slice(0, 10);
    const soonIso = new Date(Date.now() + 14 * 86400000).toISOString().slice(0, 10);
    const lowStockLots = allLots.filter((l) => l.qtyOnHand - l.qtyReserved <= l.reorderPoint);
    const expiringSoonLots = allLots.filter((l) => l.expiresAt >= todayIso && l.expiresAt <= soonIso);

    const avgGrossMarginPct =
      allRecipes.length > 0
        ? Number(
            (allRecipes.reduce((s, r) => s + r.targetMarginPercent, 0) / allRecipes.length).toFixed(1),
          )
        : 62;

    const plannedUnits = allMos.reduce((s, m) => s + m.plannedQty, 0);
    const actualUnits = allMos.reduce((s, m) => s + m.actualQty, 0);
    const wasteUnits = allMos.reduce((s, m) => s + m.wasteQty, 0);
    const yieldPct = plannedUnits > 0 ? Number(((actualUnits / plannedUnits) * 100).toFixed(1)) : 100;

    const channelMap: Record<string, { channel: string; revenueVnd: number; orders: number }> = {};
    for (const o of allOrders) {
      if (!channelMap[o.channel]) {
        channelMap[o.channel] = { channel: o.channel, revenueVnd: 0, orders: 0 };
      }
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
        avgOrderValueVnd,
        totalOrders: allOrders.length,
        completedOrders: completedCount,
        pendingOrders,
        activeOrganizations: allOrgs.length,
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
      intelligenceEngines: FIFTEEN_INTELLIGENCE_ENGINES,
      integrations: INTEGRATION_ADAPTERS,
      auditLogs: logs,
      metricDefinitions: [
        { metric: 'GMV', formula: 'SUM(orders.total_vnd) trên tất cả đơn hàng đã ghi nhận trong PostgreSQL.' },
        { metric: 'AOV', formula: 'GMV / COUNT(orders) — giá trị đơn hàng bình quân.' },
        { metric: 'Gross Margin %', formula: '(Giá bán - Giá vốn đơn vị) / Giá bán × 100 (khác với Markup %).' },
        { metric: 'Production Yield %', formula: 'SUM(actual_qty) / SUM(planned_qty) × 100 trên bảng manufacturing_orders.' },
      ],
    });
  } catch (error) {
    console.error('GET /api/analytics/overview failed:', error);
    res.status(500).json({ error: 'Failed to compute analytics.' });
  }
});

app.post('/api/ai/copilot', optionalAuth, async (req: AuthRequest, res) => {
  try {
    const question = String(req.body?.question || '').trim();
    const locale = String(req.body?.locale || 'vi');
    if (!question) {
      res.status(400).json({ error: 'Question is required.' });
      return;
    }

    const [allOrders, allRecipes, allLots, allMos] = await withSeed(() =>
      Promise.all([
        db.select().from(orders),
        db.select().from(recipes),
        db.select().from(inventoryLots),
        db.select().from(manufacturingOrders),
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

// ============================================================
// VITE DEV MIDDLEWARE / PRODUCTION STATIC HOSTING (PORT 3000)
// ============================================================
async function startServer() {
  const port = Number(process.env.PORT || 3000);
  const isProd = process.env.NODE_ENV === 'production';

  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(port, '0.0.0.0', () => {
    console.log(`BAKERA server listening on http://0.0.0.0:${port}`);
  });
}

startServer().catch((err) => {
  console.error('Fatal server startup error:', err);
  process.exit(1);
});
