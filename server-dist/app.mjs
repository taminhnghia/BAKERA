var __defProp = Object.defineProperty;
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: true });
};

// src/server/app.ts
import express from "express";
import { and, desc, eq as eq3, inArray, or, sql as sql2 } from "drizzle-orm";
import { z } from "zod";

// src/db/index.ts
import { drizzle } from "drizzle-orm/node-postgres";
import { Pool } from "pg";

// src/db/schema.ts
var schema_exports = {};
__export(schema_exports, {
  auditLogs: () => auditLogs,
  branches: () => branches,
  cakeDesigns: () => cakeDesigns,
  cakeQuotations: () => cakeQuotations,
  cakeRequests: () => cakeRequests,
  communityPosts: () => communityPosts,
  courses: () => courses,
  equipmentAssets: () => equipmentAssets,
  foodPassports: () => foodPassports,
  inventoryLots: () => inventoryLots,
  manufacturingOrders: () => manufacturingOrders,
  orderEvents: () => orderEvents,
  orderItems: () => orderItems,
  orders: () => orders,
  organizationMembers: () => organizationMembers,
  organizations: () => organizations,
  posShifts: () => posShifts,
  products: () => products,
  recipes: () => recipes,
  stockMovements: () => stockMovements,
  users: () => users
});
import {
  boolean,
  doublePrecision,
  integer,
  pgTable,
  serial,
  text,
  timestamp
} from "drizzle-orm/pg-core";
var users = pgTable("users", {
  id: serial("id").primaryKey(),
  uid: text("uid").notNull().unique(),
  email: text("email").notNull(),
  fullName: text("full_name").notNull().default("BAKERA Member"),
  phone: text("phone").default(""),
  preferredLang: text("preferred_lang").notNull().default("vi"),
  loyaltyPoints: integer("loyalty_points").notNull().default(250),
  membershipTier: text("membership_tier").notNull().default("Artisan"),
  activeRole: text("active_role").notNull().default("consumer"),
  activeOrgId: integer("active_org_id"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull()
});
var organizations = pgTable("organizations", {
  id: serial("id").primaryKey(),
  slug: text("slug").notNull().unique(),
  name: text("name").notNull(),
  businessType: text("business_type").notNull().default("bakery"),
  // bakery | home_baker | factory | supplier | equipment_vendor | franchise | academy
  city: text("city").notNull(),
  district: text("district").notNull(),
  address: text("address").notNull(),
  hideExactAddress: boolean("hide_exact_address").notNull().default(false),
  lat: doublePrecision("lat").notNull(),
  lng: doublePrecision("lng").notNull(),
  deliveryRadiusKm: doublePrecision("delivery_radius_km").notNull().default(8),
  rating: doublePrecision("rating").notNull().default(4.8),
  reviewCount: integer("review_count").notNull().default(0),
  certificationsJson: text("certifications_json").notNull().default("[]"),
  capabilitiesJson: text("capabilities_json").notNull().default("[]"),
  openingHours: text("opening_hours").notNull().default("06:30 - 21:00"),
  sameDayEligible: boolean("same_day_eligible").notNull().default(true),
  verified: boolean("verified").notNull().default(true),
  subscriptionPlan: text("subscription_plan").notNull().default("business"),
  coverImage: text("cover_image").notNull(),
  description: text("description").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull()
});
var organizationMembers = pgTable("organization_members", {
  id: serial("id").primaryKey(),
  organizationId: integer("organization_id").references(() => organizations.id, { onDelete: "cascade" }).notNull(),
  userId: integer("user_id").references(() => users.id, { onDelete: "cascade" }).notNull(),
  role: text("role").notNull().default("bakery_owner"),
  branchName: text("branch_name").notNull().default("Flagship"),
  status: text("status").notNull().default("active"),
  createdAt: timestamp("created_at").defaultNow().notNull()
});
var branches = pgTable("branches", {
  id: serial("id").primaryKey(),
  organizationId: integer("organization_id").references(() => organizations.id, { onDelete: "cascade" }).notNull(),
  name: text("name").notNull(),
  code: text("code").notNull(),
  city: text("city").notNull(),
  district: text("district").notNull(),
  address: text("address").notNull(),
  lat: doublePrecision("lat").notNull(),
  lng: doublePrecision("lng").notNull(),
  openingHours: text("opening_hours").notNull().default("07:00 - 21:00"),
  isActive: boolean("is_active").notNull().default(true),
  createdAt: timestamp("created_at").defaultNow().notNull()
});
var products = pgTable("products", {
  id: serial("id").primaryKey(),
  organizationId: integer("organization_id").references(() => organizations.id, { onDelete: "cascade" }).notNull(),
  slug: text("slug").notNull().unique(),
  sku: text("sku").notNull(),
  name: text("name").notNull(),
  nameEn: text("name_en").notNull(),
  category: text("category").notNull(),
  subCategory: text("sub_category").notNull().default("artisan"),
  description: text("description").notNull(),
  priceVnd: integer("price_vnd").notNull(),
  wholesalePriceVnd: integer("wholesale_price_vnd").notNull(),
  moq: integer("moq").notNull().default(10),
  costVnd: integer("cost_vnd").notNull(),
  unit: text("unit").notNull().default("c\xE1i"),
  weightGrams: integer("weight_grams").notNull().default(180),
  servings: integer("servings").notNull().default(1),
  prepTimeHours: integer("prep_time_hours").notNull().default(2),
  shelfLifeHours: integer("shelf_life_hours").notNull().default(48),
  storageInstructions: text("storage_instructions").notNull().default("B\u1EA3o qu\u1EA3n m\xE1t 4\xB0C - 8\xB0C"),
  allergensJson: text("allergens_json").notNull().default('["Gluten","Dairy","Eggs"]'),
  dietaryJson: text("dietary_json").notNull().default("[]"),
  variantsJson: text("variants_json").notNull().default("[]"),
  stockQty: integer("stock_qty").notNull().default(20),
  imageUrl: text("image_url").notNull(),
  rating: doublePrecision("rating").notNull().default(4.8),
  reviewCount: integer("review_count").notNull().default(12),
  isRescueEligible: boolean("is_rescue_eligible").notNull().default(false),
  rescuePriceVnd: integer("rescue_price_vnd"),
  rescuePickupWindow: text("rescue_pickup_window"),
  isFeatured: boolean("is_featured").notNull().default(false),
  isActive: boolean("is_active").notNull().default(true),
  createdAt: timestamp("created_at").defaultNow().notNull()
});
var cakeDesigns = pgTable("cake_designs", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").references(() => users.id, { onDelete: "set null" }),
  title: text("title").notNull(),
  shape: text("shape").notNull().default("round"),
  // round | square | heart | hexagon
  sizeCm: integer("size_cm").notNull().default(20),
  tiers: integer("tiers").notNull().default(2),
  sponge: text("sponge").notNull().default("vanilla_bean"),
  filling: text("filling").notNull().default("salted_caramel_fig"),
  frosting: text("frosting").notNull().default("swiss_meringue"),
  decoration: text("decoration").notNull().default("botanical_gold"),
  colorHex: text("color_hex").notNull().default("#F5EDE1"),
  accentHex: text("accent_hex").notNull().default("#B98246"),
  inscription: text("inscription").notNull().default("Ch\xFAc M\u1EEBng Sinh Nh\u1EADt"),
  servings: integer("servings").notNull().default(24),
  budgetVnd: integer("budget_vnd").notNull().default(145e4),
  eventDate: text("event_date").notNull().default("2026-12-30"),
  dietaryNotes: text("dietary_notes").notNull().default("\xCDt \u0111\u01B0\u1EDDng"),
  allergenNotes: text("allergen_notes").notNull().default("Kh\xF4ng \u0111\u1EADu ph\u1ED9ng"),
  fulfillmentType: text("fulfillment_type").notNull().default("delivery"),
  estimatedPriceVnd: integer("estimated_price_vnd").notNull().default(138e4),
  estimatedLeadHours: integer("estimated_lead_hours").notNull().default(36),
  feasibilityStatus: text("feasibility_status").notNull().default("feasible_pending_bakery_approval"),
  aiConceptNote: text("ai_concept_note").notNull().default(""),
  version: integer("version").notNull().default(1),
  createdAt: timestamp("created_at").defaultNow().notNull()
});
var cakeRequests = pgTable("cake_requests", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").references(() => users.id, { onDelete: "set null" }),
  designId: integer("design_id").references(() => cakeDesigns.id, { onDelete: "set null" }),
  customerName: text("customer_name").notNull(),
  customerPhone: text("customer_phone").notNull(),
  title: text("title").notNull(),
  eventDate: text("event_date").notNull(),
  city: text("city").notNull(),
  district: text("district").notNull(),
  servings: integer("servings").notNull().default(20),
  budgetMinVnd: integer("budget_min_vnd").notNull(),
  budgetMaxVnd: integer("budget_max_vnd").notNull(),
  specificationsJson: text("specifications_json").notNull().default("{}"),
  status: text("status").notNull().default("open"),
  // open | quoted | accepted | deposit_paid | in_production | completed | cancelled
  selectedQuoteId: integer("selected_quote_id"),
  createdAt: timestamp("created_at").defaultNow().notNull()
});
var cakeQuotations = pgTable("cake_quotations", {
  id: serial("id").primaryKey(),
  requestId: integer("request_id").references(() => cakeRequests.id, { onDelete: "cascade" }).notNull(),
  organizationId: integer("organization_id").references(() => organizations.id, { onDelete: "cascade" }).notNull(),
  bakeryName: text("bakery_name").notNull(),
  quotedPriceVnd: integer("quoted_price_vnd").notNull(),
  depositPercent: integer("deposit_percent").notNull().default(40),
  leadTimeHours: integer("lead_time_hours").notNull().default(24),
  notes: text("notes").notNull(),
  validUntil: text("valid_until").notNull(),
  status: text("status").notNull().default("pending"),
  // pending | accepted | rejected | expired
  createdAt: timestamp("created_at").defaultNow().notNull()
});
var orders = pgTable("orders", {
  id: serial("id").primaryKey(),
  orderNumber: text("order_number").notNull().unique(),
  organizationId: integer("organization_id").references(() => organizations.id, { onDelete: "cascade" }).notNull(),
  branchName: text("branch_name").notNull().default("Flagship"),
  userId: integer("user_id").references(() => users.id, { onDelete: "set null" }),
  customerName: text("customer_name").notNull(),
  customerPhone: text("customer_phone").notNull(),
  channel: text("channel").notNull().default("marketplace"),
  // marketplace | pos | custom_cake | wholesale | rescue
  status: text("status").notNull().default("pending_confirmation"),
  paymentStatus: text("payment_status").notNull().default("unpaid"),
  // unpaid | deposit_paid | paid | refund_pending | refunded
  paymentMethod: text("payment_method").notNull().default("qr_payos_demo"),
  subtotalVnd: integer("subtotal_vnd").notNull(),
  discountVnd: integer("discount_vnd").notNull().default(0),
  deliveryFeeVnd: integer("delivery_fee_vnd").notNull().default(0),
  taxVnd: integer("tax_vnd").notNull().default(0),
  totalVnd: integer("total_vnd").notNull(),
  depositVnd: integer("deposit_vnd").notNull().default(0),
  paidVnd: integer("paid_vnd").notNull().default(0),
  fulfillmentType: text("fulfillment_type").notNull().default("delivery"),
  deliveryAddress: text("delivery_address").notNull().default(""),
  scheduledAt: text("scheduled_at").notNull().default(""),
  notes: text("notes").notNull().default(""),
  isDemoPayment: boolean("is_demo_payment").notNull().default(true),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull()
});
var orderItems = pgTable("order_items", {
  id: serial("id").primaryKey(),
  orderId: integer("order_id").references(() => orders.id, { onDelete: "cascade" }).notNull(),
  productId: integer("product_id").references(() => products.id, { onDelete: "set null" }),
  productName: text("product_name").notNull(),
  variantSummary: text("variant_summary").notNull().default("Standard"),
  quantity: integer("quantity").notNull(),
  unitPriceVnd: integer("unit_price_vnd").notNull(),
  lineTotalVnd: integer("line_total_vnd").notNull()
});
var orderEvents = pgTable("order_events", {
  id: serial("id").primaryKey(),
  orderId: integer("order_id").references(() => orders.id, { onDelete: "cascade" }).notNull(),
  fromStatus: text("from_status").notNull(),
  toStatus: text("to_status").notNull(),
  actorUid: text("actor_uid").notNull().default("system"),
  actorRole: text("actor_role").notNull().default("system"),
  note: text("note").notNull().default(""),
  createdAt: timestamp("created_at").defaultNow().notNull()
});
var recipes = pgTable("recipes", {
  id: serial("id").primaryKey(),
  organizationId: integer("organization_id").references(() => organizations.id, { onDelete: "cascade" }).notNull(),
  code: text("code").notNull().unique(),
  name: text("name").notNull(),
  category: text("category").notNull(),
  version: integer("version").notNull().default(1),
  yieldQty: doublePrecision("yield_qty").notNull().default(12),
  yieldUnit: text("yield_unit").notNull().default("c\xE1i"),
  laborMinutes: integer("labor_minutes").notNull().default(90),
  laborRatePerHourVnd: integer("labor_rate_per_hour_vnd").notNull().default(85e3),
  energyCostVnd: integer("energy_cost_vnd").notNull().default(35e3),
  packagingCostVnd: integer("packaging_cost_vnd").notNull().default(42e3),
  overheadPercent: doublePrecision("overhead_percent").notNull().default(12),
  expectedWastePercent: doublePrecision("expected_waste_percent").notNull().default(4),
  targetMarginPercent: doublePrecision("target_margin_percent").notNull().default(62),
  allergensJson: text("allergens_json").notNull().default('["Gluten","Dairy"]'),
  storageRequirements: text("storage_requirements").notNull().default("18\xB0C n\u01A1i kh\xF4 tho\xE1ng"),
  instructions: text("instructions").notNull().default(""),
  ingredientsJson: text("ingredients_json").notNull().default("[]"),
  computedTotalCostVnd: integer("computed_total_cost_vnd").notNull().default(0),
  computedUnitCostVnd: integer("computed_unit_cost_vnd").notNull().default(0),
  status: text("status").notNull().default("approved"),
  createdAt: timestamp("created_at").defaultNow().notNull()
});
var inventoryLots = pgTable("inventory_lots", {
  id: serial("id").primaryKey(),
  organizationId: integer("organization_id").references(() => organizations.id, { onDelete: "cascade" }).notNull(),
  warehouseName: text("warehouse_name").notNull().default("Kho Ch\xEDnh Q1"),
  itemType: text("item_type").notNull().default("raw_material"),
  // raw_material | packaging | semi_finished | finished
  sku: text("sku").notNull(),
  name: text("name").notNull(),
  batchCode: text("batch_code").notNull(),
  supplierName: text("supplier_name").notNull(),
  origin: text("origin").notNull().default("Vi\u1EC7t Nam"),
  unit: text("unit").notNull().default("kg"),
  qtyOnHand: doublePrecision("qty_on_hand").notNull().default(0),
  qtyReserved: doublePrecision("qty_reserved").notNull().default(0),
  reorderPoint: doublePrecision("reorder_point").notNull().default(10),
  unitCostVnd: integer("unit_cost_vnd").notNull().default(0),
  manufacturedAt: text("manufactured_at").notNull(),
  expiresAt: text("expires_at").notNull(),
  storageTemp: text("storage_temp").notNull().default("2\xB0C - 6\xB0C"),
  qualityStatus: text("quality_status").notNull().default("approved"),
  // approved | quarantine | recalled | expired
  createdAt: timestamp("created_at").defaultNow().notNull()
});
var stockMovements = pgTable("stock_movements", {
  id: serial("id").primaryKey(),
  organizationId: integer("organization_id").references(() => organizations.id, { onDelete: "cascade" }).notNull(),
  lotId: integer("lot_id").references(() => inventoryLots.id, { onDelete: "cascade" }).notNull(),
  movementType: text("movement_type").notNull(),
  // receipt | issue | reservation | release | adjustment | transfer | waste | rescue
  quantityDelta: doublePrecision("quantity_delta").notNull(),
  reason: text("reason").notNull(),
  referenceCode: text("reference_code").notNull().default(""),
  actorEmail: text("actor_email").notNull().default("ops@bakera.vn"),
  createdAt: timestamp("created_at").defaultNow().notNull()
});
var manufacturingOrders = pgTable("manufacturing_orders", {
  id: serial("id").primaryKey(),
  organizationId: integer("organization_id").references(() => organizations.id, { onDelete: "cascade" }).notNull(),
  moNumber: text("mo_number").notNull().unique(),
  orderId: integer("order_id").references(() => orders.id, { onDelete: "set null" }),
  recipeId: integer("recipe_id").references(() => recipes.id, { onDelete: "set null" }),
  productName: text("product_name").notNull(),
  productionType: text("production_type").notNull().default("make_to_stock"),
  plannedQty: integer("planned_qty").notNull(),
  actualQty: integer("actual_qty").notNull().default(0),
  wasteQty: integer("waste_qty").notNull().default(0),
  stage: text("stage").notNull().default("material_preparation"),
  assignedEquipment: text("assigned_equipment").notNull().default("Deck Oven #01"),
  assignedBaker: text("assigned_baker").notNull().default("Chef Minh Qu\xE2n"),
  scheduledStart: text("scheduled_start").notNull(),
  scheduledEnd: text("scheduled_end").notNull(),
  estimatedMinutes: integer("estimated_minutes").notNull().default(120),
  qualityStatus: text("quality_status").notNull().default("pending"),
  notes: text("notes").notNull().default(""),
  createdAt: timestamp("created_at").defaultNow().notNull()
});
var equipmentAssets = pgTable("equipment_assets", {
  id: serial("id").primaryKey(),
  organizationId: integer("organization_id").references(() => organizations.id, { onDelete: "cascade" }).notNull(),
  name: text("name").notNull(),
  category: text("category").notNull(),
  // oven | mixer | proofer | chiller | freezer | sheeter
  capacityUnitsPerHour: integer("capacity_units_per_hour").notNull().default(48),
  powerKw: doublePrecision("power_kw").notNull().default(6.5),
  status: text("status").notNull().default("operational"),
  // operational | maintenance | downtime
  nextMaintenanceDate: text("next_maintenance_date").notNull(),
  utilizationPercent: integer("utilization_percent").notNull().default(72),
  createdAt: timestamp("created_at").defaultNow().notNull()
});
var foodPassports = pgTable("food_passports", {
  id: serial("id").primaryKey(),
  passportCode: text("passport_code").notNull().unique(),
  organizationId: integer("organization_id").references(() => organizations.id, { onDelete: "cascade" }).notNull(),
  productName: text("product_name").notNull(),
  batchCode: text("batch_code").notNull(),
  manufacturedAt: text("manufactured_at").notNull(),
  expiresAt: text("expires_at").notNull(),
  storageTemp: text("storage_temp").notNull(),
  ingredientLotsJson: text("ingredient_lots_json").notNull().default("[]"),
  allergensJson: text("allergens_json").notNull().default("[]"),
  crossContactWarning: text("cross_contact_warning").notNull().default("S\u1EA3n xu\u1EA5t t\u1EA1i x\u01B0\u1EDFng c\xF3 s\u1EED d\u1EE5ng b\u1ED9t m\xEC (gluten), s\u1EEFa, tr\u1EE9ng v\xE0 c\xE1c lo\u1EA1i h\u1EA1t."),
  nutritionEstimateJson: text("nutrition_estimate_json").notNull().default("{}"),
  inspectionStatus: text("inspection_status").notNull().default("approved"),
  inspectorName: text("inspector_name").notNull().default("Nguy\u1EC5n Lan Anh (QC)"),
  recallStatus: text("recall_status").notNull().default("clear"),
  // clear | active_recall | closed
  recallReason: text("recall_reason").notNull().default(""),
  createdAt: timestamp("created_at").defaultNow().notNull()
});
var posShifts = pgTable("pos_shifts", {
  id: serial("id").primaryKey(),
  organizationId: integer("organization_id").references(() => organizations.id, { onDelete: "cascade" }).notNull(),
  branchName: text("branch_name").notNull().default("Flagship Q1"),
  cashierName: text("cashier_name").notNull(),
  openingCashVnd: integer("opening_cash_vnd").notNull().default(2e6),
  expectedCashVnd: integer("expected_cash_vnd").notNull().default(2e6),
  actualCashVnd: integer("actual_cash_vnd"),
  totalSalesVnd: integer("total_sales_vnd").notNull().default(0),
  orderCount: integer("order_count").notNull().default(0),
  status: text("status").notNull().default("open"),
  // open | closed
  openedAt: timestamp("opened_at").defaultNow().notNull(),
  closedAt: timestamp("closed_at")
});
var courses = pgTable("courses", {
  id: serial("id").primaryKey(),
  slug: text("slug").notNull().unique(),
  title: text("title").notNull(),
  instructorName: text("instructor_name").notNull(),
  level: text("level").notNull().default("Intermediate"),
  format: text("format").notNull().default("online_course"),
  // online_course | workshop
  city: text("city").notNull().default("TP. H\u1ED3 Ch\xED Minh"),
  durationHours: integer("duration_hours").notNull().default(12),
  priceVnd: integer("price_vnd").notNull(),
  rating: doublePrecision("rating").notNull().default(4.9),
  enrolledCount: integer("enrolled_count").notNull().default(140),
  category: text("category").notNull(),
  syllabusJson: text("syllabus_json").notNull().default("[]"),
  imageUrl: text("image_url").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull()
});
var communityPosts = pgTable("community_posts", {
  id: serial("id").primaryKey(),
  authorName: text("author_name").notNull(),
  authorRole: text("author_role").notNull(),
  bakeryName: text("bakery_name").notNull(),
  category: text("category").notNull().default("showcase"),
  // showcase | recipe | event | competition | job
  title: text("title").notNull(),
  body: text("body").notNull(),
  likesCount: integer("likes_count").notNull().default(0),
  commentsCount: integer("comments_count").notNull().default(0),
  imageUrl: text("image_url"),
  createdAt: timestamp("created_at").defaultNow().notNull()
});
var auditLogs = pgTable("audit_logs", {
  id: serial("id").primaryKey(),
  organizationId: integer("organization_id"),
  actorUid: text("actor_uid").notNull().default("system"),
  actorEmail: text("actor_email").notNull().default("system@bakera.vn"),
  actorRole: text("actor_role").notNull().default("system"),
  action: text("action").notNull(),
  resourceType: text("resource_type").notNull(),
  resourceId: text("resource_id").notNull(),
  detailsJson: text("details_json").notNull().default("{}"),
  createdAt: timestamp("created_at").defaultNow().notNull()
});

// src/db/index.ts
function parsePort(raw, fallback = 5432) {
  const n = Number(raw);
  return Number.isInteger(n) && n > 0 && n <= 65535 ? n : fallback;
}
function parseSslConfig() {
  const raw = (process.env["SQL_SSL"] || "").trim().toLowerCase();
  if (raw === "true" || raw === "require" || raw === "1") {
    return {
      rejectUnauthorized: process.env["SQL_SSL_REJECT_UNAUTHORIZED"] !== "false"
    };
  }
  if (raw === "no-verify") {
    return { rejectUnauthorized: false };
  }
  return false;
}
function buildPoolConfig() {
  const isServerless = process.env["VERCEL"] === "1" || process.env["AWS_LAMBDA_FUNCTION_NAME"] !== void 0;
  const maxPoolSize = Number(process.env["SQL_POOL_MAX"]) || (isServerless ? 3 : 10);
  const connectionTimeoutMillis = Number(process.env["SQL_CONNECT_TIMEOUT_MS"]) || 15e3;
  const idleTimeoutMillis = Number(process.env["SQL_IDLE_TIMEOUT_MS"]) || (isServerless ? 1e4 : 3e4);
  const ssl = parseSslConfig();
  if (process.env["SQL_HOST"]) {
    const port = parsePort(process.env["SQL_PORT"], 5432);
    const config2 = {
      host: process.env["SQL_HOST"],
      port,
      user: process.env["SQL_USER"],
      password: process.env["SQL_PASSWORD"],
      database: process.env["SQL_DB_NAME"],
      ssl,
      max: maxPoolSize,
      connectionTimeoutMillis,
      idleTimeoutMillis,
      allowExitOnIdle: isServerless
    };
    return {
      config: config2,
      summary: {
        mode: "structured_sql",
        host: process.env["SQL_HOST"],
        port,
        database: process.env["SQL_DB_NAME"] || "",
        sslEnabled: Boolean(ssl),
        maxPoolSize,
        connectionTimeoutMillis,
        serverless: isServerless
      }
    };
  }
  const connectionString = process.env["DATABASE_URL"];
  const config = {
    connectionString,
    ssl: ssl || (connectionString?.includes("sslmode=require") ? { rejectUnauthorized: process.env["SQL_SSL_REJECT_UNAUTHORIZED"] !== "false" } : false),
    max: maxPoolSize,
    connectionTimeoutMillis,
    idleTimeoutMillis,
    allowExitOnIdle: isServerless
  };
  return {
    config,
    summary: {
      mode: "database_url",
      host: connectionString ? "configured-via-url" : "unconfigured",
      port: parsePort(process.env["SQL_PORT"], 5432),
      database: process.env["SQL_DB_NAME"] || "from-url",
      sslEnabled: Boolean(config.ssl),
      maxPoolSize,
      connectionTimeoutMillis,
      serverless: isServerless
    }
  };
}
var createPool = () => {
  if (!global._postgresPool) {
    const { config } = buildPoolConfig();
    global._postgresPool = new Pool(config);
    global._postgresPool.on("error", (err) => {
      console.error("Unexpected error on idle SQL pool client:", err);
    });
  }
  return global._postgresPool;
};
function getDatabaseConfigSummary() {
  return buildPoolConfig().summary;
}
var pool = createPool();
var db = drizzle(pool, { schema: schema_exports });

// src/db/seed.ts
import { sql } from "drizzle-orm";

// src/domain/engines.ts
var ORDER_TRANSITIONS = {
  draft: ["pending_confirmation", "cancelled"],
  pending_confirmation: ["awaiting_deposit", "confirmed", "cancelled"],
  awaiting_deposit: ["confirmed", "cancelled"],
  confirmed: ["scheduled", "in_production", "cancelled", "refund_pending"],
  scheduled: ["in_production", "cancelled", "refund_pending"],
  in_production: ["quality_inspection", "cancelled", "disputed"],
  quality_inspection: ["ready_for_pickup", "ready_for_delivery", "in_production"],
  ready_for_pickup: ["completed", "cancelled", "disputed"],
  ready_for_delivery: ["out_for_delivery", "cancelled"],
  out_for_delivery: ["delivered", "disputed"],
  delivered: ["completed", "disputed", "refund_pending"],
  completed: ["disputed", "refund_pending"],
  cancelled: ["refund_pending"],
  refund_pending: ["refunded"],
  refunded: [],
  disputed: ["completed", "refund_pending", "cancelled"]
};
function canTransitionOrder(from, to) {
  const allowed = ORDER_TRANSITIONS[from];
  if (!allowed) return false;
  return allowed.includes(to);
}
var PRODUCTION_STAGES = [
  "material_preparation",
  "mixing",
  "dough_preparation",
  "proofing",
  "baking",
  "cooling",
  "filling",
  "decorating",
  "quality_inspection",
  "packaging",
  "storage",
  "dispatch"
];
function normalizeToBaseGrams(qty, unit) {
  switch (unit) {
    case "kg":
      return qty * 1e3;
    case "l":
      return qty * 1e3;
    case "g":
    case "ml":
      return qty;
    case "pcs":
      return qty * 50;
  }
}
function calculateRecipeCost(input) {
  const yieldQty = Math.max(1, input.yieldQty);
  const rawMaterialCostVnd = input.ingredients.reduce((acc, item) => {
    return acc + Math.max(0, item.quantity) * Math.max(0, item.unitCostVnd);
  }, 0);
  const directLaborCostVnd = Math.max(0, input.laborMinutes) / 60 * Math.max(0, input.laborRatePerHourVnd);
  const energyCostVnd = Math.max(0, input.energyCostVnd);
  const packagingCostVnd = Math.max(0, input.packagingCostVnd);
  const primeAndDirect = rawMaterialCostVnd + directLaborCostVnd + energyCostVnd + packagingCostVnd;
  const overheadCostVnd = primeAndDirect * (Math.max(0, input.overheadPercent) / 100);
  const subtotalBeforeWaste = primeAndDirect + overheadCostVnd;
  const wasteRate = Math.min(0.45, Math.max(0, input.expectedWastePercent) / 100);
  const wasteCostVnd = subtotalBeforeWaste * (wasteRate / (1 - wasteRate));
  const totalBatchCostVnd = Math.round(subtotalBeforeWaste + wasteCostVnd);
  const unitCostVnd = Math.round(totalBatchCostVnd / yieldQty);
  const clampedMargin = Math.min(92, Math.max(5, input.targetMarginPercent));
  const suggestedPriceBeforeTaxVnd = Math.round(unitCostVnd / (1 - clampedMargin / 100));
  const taxRate = Math.max(0, input.taxPercent ?? 8) / 100;
  const suggestedPriceWithTaxVnd = Math.round(suggestedPriceBeforeTaxVnd * (1 + taxRate));
  const grossMarginPercent = suggestedPriceBeforeTaxVnd > 0 ? Number(((suggestedPriceBeforeTaxVnd - unitCostVnd) / suggestedPriceBeforeTaxVnd * 100).toFixed(2)) : 0;
  const markupPercent = unitCostVnd > 0 ? Number(((suggestedPriceBeforeTaxVnd - unitCostVnd) / unitCostVnd * 100).toFixed(2)) : 0;
  const flourMass = input.ingredients.filter((i) => i.isFlour).reduce((sum, i) => sum + normalizeToBaseGrams(i.quantity, i.unit), 0);
  const bakersPercentages = input.ingredients.map((i) => {
    const grams = normalizeToBaseGrams(i.quantity, i.unit);
    const bakerPct = flourMass > 0 ? Number((grams / flourMass * 100).toFixed(1)) : 0;
    return { name: i.name, grams, bakerPct };
  });
  return {
    rawMaterialCostVnd: Math.round(rawMaterialCostVnd),
    directLaborCostVnd: Math.round(directLaborCostVnd),
    energyCostVnd: Math.round(energyCostVnd),
    packagingCostVnd: Math.round(packagingCostVnd),
    overheadCostVnd: Math.round(overheadCostVnd),
    wasteCostVnd: Math.round(wasteCostVnd),
    totalBatchCostVnd,
    unitCostVnd,
    suggestedPriceBeforeTaxVnd,
    suggestedPriceWithTaxVnd,
    grossMarginPercent,
    markupPercent,
    bakersPercentages
  };
}
function estimateCakeDesign(config) {
  const shapeFactor = {
    round: 1,
    square: 1.18,
    heart: 1.12,
    hexagon: 1.22
  };
  const baseAreaRatio = Math.pow(Math.max(14, config.sizeCm) / 16, 2);
  let totalServings = 0;
  for (let t = 0; t < Math.max(1, Math.min(4, config.tiers)); t++) {
    const tierDiam = Math.max(12, config.sizeCm - t * 4);
    totalServings += Math.round(Math.PI * Math.pow(tierDiam / 2, 2) / 24);
  }
  const baseCakeVnd = Math.round(38e4 * baseAreaRatio * shapeFactor[config.shape]);
  const tierStructuralVnd = config.tiers > 1 ? (config.tiers - 1) * 42e4 : 0;
  const fillingPremiumMap = {
    salted_caramel_fig: 12e4,
    valrhona_ganache: 18e4,
    pistachio_praline: 21e4,
    mango_passion_compote: 95e3,
    matcha_mascarpone: 14e4,
    strawberry_chantilly: 9e4
  };
  const fillingPremiumVnd = (fillingPremiumMap[config.filling] ?? 1e5) * config.tiers;
  const decorMap = {
    minimal_ribbon: 8e4,
    botanical_gold: 22e4,
    fresh_berries_fig: 19e4,
    macaron_crown: 24e4,
    sculpted_chocolate: 34e4,
    sugar_flowers: 48e4
  };
  const decorationVnd = decorMap[config.decoration] ?? 15e4;
  const dietaryAdjustmentVnd = (config.dietaryFlags?.length ?? 0) * 85e3;
  const estimatedPriceVnd = Math.round((baseCakeVnd + tierStructuralVnd + fillingPremiumVnd + decorationVnd + dietaryAdjustmentVnd) / 1e4) * 1e4;
  const estimatedLeadHours = 18 + (config.tiers - 1) * 14 + (config.decoration === "sugar_flowers" ? 24 : 6);
  const needsStructuralReview = config.tiers >= 3 || config.shape === "heart" && config.tiers >= 2;
  return {
    estimatedServings: Math.max(6, totalServings),
    estimatedPriceVnd,
    deposit40Vnd: Math.round(estimatedPriceVnd * 0.4),
    estimatedLeadHours,
    feasibility: needsStructuralReview ? "requires_structural_dowel_review" : "feasible_pending_bakery_approval",
    feasibilityNote: needsStructuralReview ? "B\xE1nh nhi\u1EC1u t\u1EA7ng y\xEAu c\u1EA7u tr\u1EE5c ch\u1ED1ng t\u1EA7ng th\u1EF1c ph\u1EA9m v\xE0 xe giao l\u1EA1nh chuy\xEAn d\u1EE5ng. C\u1EA7n ti\u1EC7m b\xE1nh x\xE1c nh\u1EADn k\u1EF9 thu\u1EADt tr\u01B0\u1EDBc khi s\u1EA3n xu\u1EA5t." : "Kh\u1EA3 thi theo ti\xEAu chu\u1EA9n k\u1EF9 thu\u1EADt BAKERA. Thi\u1EBFt k\u1EBF minh h\u1ECDa c\u1EA7n ti\u1EC7m b\xE1nh x\xE1c nh\u1EADn kh\u1EA3 n\u0103ng t\xE1i t\u1EA1o th\u1EF1c t\u1EBF v\xE0 l\u1ECBch l\xF2.",
    costBreakdown: {
      baseCakeVnd,
      tierStructuralVnd,
      fillingPremiumVnd,
      decorationVnd,
      dietaryAdjustmentVnd
    }
  };
}
function haversineDistanceKm(lat1, lng1, lat2, lng2) {
  const R = 6371;
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLng = (lng2 - lng1) * Math.PI / 180;
  const a = Math.sin(dLat / 2) * Math.sin(dLat / 2) + Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) * Math.sin(dLng / 2) * Math.sin(dLng / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return Number((R * c).toFixed(2));
}
function estimateDeliveryFeeVnd(distanceKm, isFragileCake, chilledRequired) {
  const base = 22e3;
  const perKm = distanceKm > 3 ? (distanceKm - 3) * 6500 : 0;
  const fragileFee = isFragileCake ? 25e3 : 0;
  const coldChainFee = chilledRequired ? 18e3 : 0;
  return Math.round((base + perKm + fragileFee + coldChainFee) / 1e3) * 1e3;
}
function isLotSafeForRescue(lot, nowDateIso) {
  return lot.qualityStatus === "approved" && lot.expiresAt >= nowDateIso;
}
var SIXTEEN_INTELLIGENCE_ENGINES = [
  { code: "BAKERA GEO", name: "Geographic Intelligence", mode: "Deterministic Haversine + MapLibre Bounds & Privacy Mask", status: "active" },
  { code: "BAKERA MATCH", name: "Customer & Bakery Matching", mode: "Capability + Distance + Budget Scoring", status: "active" },
  { code: "BAKERA DESIGN", name: "AI-Assisted Cake Design", mode: "3D PBR Studio + Gemini Concept Assistant", status: "active" },
  { code: "BAKERA COST", name: "Recipe & Product Costing", mode: "Multi-level BOM + Waste + Margin Engine", status: "active" },
  { code: "BAKERA PLAN", name: "Production Planning", mode: "12-Stage Kanban + Equipment Capacity Guard", status: "active" },
  { code: "BAKERA FRESH", name: "Freshness & Rescue Intelligence", mode: "FEFO Expiry Filter + Markdown Safety Guard", status: "active" },
  { code: "BAKERA TRUST", name: "Partner Verification", mode: "Certification & Compliance Scoring", status: "active" },
  { code: "BAKERA SUPPLY", name: "Procurement Intelligence", mode: "Reorder Point & MOQ Optimization", status: "active" },
  { code: "BAKERA GROWTH", name: "Marketing & Loyalty Intelligence", mode: "Tiered Points Ledger & Retention Rules", status: "active" },
  { code: "BAKERA AI", name: "Business Copilot", mode: "Server-Side Gemini Interactions API + Rule Fallback", status: "active" },
  { code: "BAKERA PRICE", name: "Pricing Recommendations", mode: "Margin vs Markup Guardrails", status: "active" },
  { code: "BAKERA QUALITY", name: "Quality & Recall Monitoring", mode: "Lot Traceability & Food Passport Blocking", status: "active" },
  { code: "BAKERA ROUTE", name: "Delivery Optimization", mode: "Cold-Chain & Fragile Cake Estimator", status: "active" },
  { code: "BAKERA INSIGHT", name: "Analytics & Forecasting", mode: "Live PostgreSQL Aggregations", status: "active" },
  { code: "BAKERA FLOW", name: "Workflow Automation", mode: "Order-to-MO & Low-Stock Trigger Rules", status: "active" },
  { code: "BAKERA LINGUA", name: "Multilingual Localization Engine", mode: "6-Language Parity (vi/en/zh-CN/ja/ko/es) + Terminology Audit", status: "active" }
];
function executeIntelligenceEngine(code, payload) {
  switch (code) {
    case "BAKERA GEO": {
      const km = haversineDistanceKm(
        Number(payload.lat1 ?? 10.7769),
        Number(payload.lng1 ?? 106.7009),
        Number(payload.lat2 ?? 10.8031),
        Number(payload.lng2 ?? 106.7318)
      );
      return { engine: code, deterministic: true, summary: `Distance calculated: ${km} km`, metrics: { distanceKm: km } };
    }
    case "BAKERA ROUTE": {
      const fee = estimateDeliveryFeeVnd(
        Number(payload.distanceKm ?? 5),
        Boolean(payload.isFragileCake ?? true),
        Boolean(payload.chilledRequired ?? true)
      );
      return { engine: code, deterministic: true, summary: `Cold-chain route fee: ${fee} VND`, metrics: { feeVnd: fee } };
    }
    case "BAKERA FRESH": {
      const safe = isLotSafeForRescue(
        {
          expiresAt: String(payload.expiresAt ?? "2099-01-01"),
          qualityStatus: String(payload.qualityStatus ?? "approved")
        },
        String(payload.nowDateIso ?? (/* @__PURE__ */ new Date()).toISOString().slice(0, 10))
      );
      return { engine: code, deterministic: true, summary: safe ? "Lot approved for BAKERA Fresh rescue" : "Lot blocked by expiry/QC guard", metrics: { rescueEligible: safe } };
    }
    case "BAKERA LINGUA": {
      const locale = String(payload.locale ?? "vi");
      const supported = ["vi", "en", "zh-CN", "ja", "ko", "es"];
      const valid = supported.includes(locale);
      return {
        engine: code,
        deterministic: true,
        summary: valid ? `Locale "${locale}" verified across 6-language parity registry` : `Unsupported locale "${locale}", falling back to "vi"`,
        metrics: { requestedLocale: locale, resolvedLocale: valid ? locale : "vi", totalSupportedLocales: supported.length }
      };
    }
    case "BAKERA PRICE": {
      const cost = Math.max(1, Number(payload.unitCostVnd ?? 3e4));
      const margin = Math.min(90, Math.max(5, Number(payload.targetMarginPct ?? 62)));
      const price = Math.round(cost / (1 - margin / 100));
      const markup = Number(((price - cost) / cost * 100).toFixed(1));
      return { engine: code, deterministic: true, summary: `Recommended net price ${price} VND (${margin}% gross margin / ${markup}% markup)`, metrics: { recommendedPriceVnd: price, grossMarginPct: margin, markupPct: markup } };
    }
    default:
      return {
        engine: code,
        deterministic: true,
        summary: `${code} executed with deterministic domain guardrails.`,
        metrics: { inputKeys: Object.keys(payload).length, status: "active" }
      };
  }
}
var INTEGRATION_ADAPTERS = [
  { id: "roar_coffee", name: "ROAR Coffee", useCase: "Coffee & bakery menu cross-listing", status: "mock_adapter" },
  { id: "nexo_erp", name: "NEXO ERP", useCase: "Enterprise accounting & GL sync", status: "disconnected" },
  { id: "bizbox", name: "BIZBOX", useCase: "B2B procurement & e-invoicing", status: "disconnected" },
  { id: "vietsource", name: "VietSource", useCase: "Agricultural & ingredient supplier discovery", status: "mock_adapter" },
  { id: "socivi", name: "SOCIVI", useCase: "Omnichannel social publishing", status: "disconnected" },
  { id: "viecai", name: "ViecAI", useCase: "Baker & pastry chef recruitment", status: "mock_adapter" },
  { id: "hoc_hanh", name: "H\u1ECDc H\xE0nh", useCase: "Accredited culinary & bakery LMS sync", status: "disconnected" },
  { id: "ntrip", name: "NTRIP", useCase: "Culinary & artisan bakery tourism routes", status: "unavailable" },
  { id: "vinaoffice", name: "VinaOffice", useCase: "Corporate team celebration & pantry orders", status: "mock_adapter" },
  { id: "nexo_one", name: "NEXO One", useCase: "Partner distribution & franchise telemetry", status: "disconnected" },
  { id: "payos", name: "PayOS", useCase: "VietQR payment & verified webhook reconciliation", status: "demo_mode" },
  { id: "resend", name: "Resend Email", useCase: "6-language transactional email notifications", status: "demo_mode" }
];

// src/db/seed.ts
var IMG_HERO = "/src/assets/images/hero_artisan_bakery_1798177944529.jpg";
var IMG_CAKE = "/src/assets/images/product_celebration_cake_1798177944958.jpg";
var IMG_CROISSANT = "/src/assets/images/product_croissant_viennoiserie_1798177943713.jpg";
var IMG_SOURDOUGH = "/src/assets/images/product_sourdough_artisan_1798177945194.jpg";
var IMG_MOUSSE = "/src/assets/images/product_mousse_pastry_1798177947044.jpg";
var IMG_KITCHEN = "/src/assets/images/bakery_workshop_kitchen_1798177946578.jpg";
var seedPromise = null;
async function ensureSeeded() {
  if (!seedPromise) {
    seedPromise = runDeterministicSeed().catch((err) => {
      seedPromise = null;
      throw err;
    });
  }
  return seedPromise;
}
async function runDeterministicSeed() {
  const existing = await db.select({ count: sql`count(*)::int` }).from(organizations);
  if ((existing[0]?.count ?? 0) > 0) {
    return;
  }
  console.log("[BAKERA Seed] Initializing deterministic Vietnamese & regional bakery ecosystem dataset...");
  const insertedOrgs = await db.insert(organizations).values([
    {
      slug: "atelier-saigon-levain",
      name: "Atelier S\xE0i G\xF2n Levain (Demo)",
      businessType: "bakery",
      city: "TP. H\u1ED3 Ch\xED Minh",
      district: "Qu\u1EADn 1",
      address: "42 L\xFD T\u1EF1 Tr\u1ECDng, Ph\u01B0\u1EDDng B\u1EBFn Ngh\xE9, Qu\u1EADn 1",
      hideExactAddress: false,
      lat: 10.7769,
      lng: 106.7009,
      deliveryRadiusKm: 12,
      rating: 4.9,
      reviewCount: 418,
      certificationsJson: JSON.stringify(["ISO 22000", "VSATTP HCMC", "Organic Levain"]),
      capabilitiesJson: JSON.stringify(["Custom Wedding Cakes", "Sourdough", "Viennoiserie", "B2B Hotel Supply"]),
      openingHours: "06:30 - 21:00",
      sameDayEligible: true,
      verified: true,
      subscriptionPlan: "professional",
      coverImage: IMG_HERO,
      description: "X\u01B0\u1EDFng b\xE1nh th\u1EE7 c\xF4ng k\u1EBFt h\u1EE3p k\u1EF9 thu\u1EADt l\xEAn men t\u1EF1 nhi\xEAn 36 gi\u1EDD v\xE0 nguy\xEAn li\u1EC7u cacao \u0110\u1EAFk L\u1EAFk."
    },
    {
      slug: "la-crume-patisserie-thao-dien",
      name: "La Crume P\xE2tisserie Th\u1EA3o \u0110i\u1EC1n (Demo)",
      businessType: "bakery",
      city: "TP. H\u1ED3 Ch\xED Minh",
      district: "TP. Th\u1EE7 \u0110\u1EE9c",
      address: "18 Xu\xE2n Th\u1EE7y, Th\u1EA3o \u0110i\u1EC1n, TP. Th\u1EE7 \u0110\u1EE9c",
      hideExactAddress: false,
      lat: 10.8045,
      lng: 106.7337,
      deliveryRadiusKm: 15,
      rating: 4.8,
      reviewCount: 286,
      certificationsJson: JSON.stringify(["HACCP", "VSATTP HCMC"]),
      capabilitiesJson: JSON.stringify(["Entremets", "Multi-Tier Celebration Cakes", "Corporate Gift Boxes"]),
      openingHours: "07:30 - 21:30",
      sameDayEligible: true,
      verified: true,
      subscriptionPlan: "business",
      coverImage: IMG_MOUSSE,
      description: "Chuy\xEAn d\xF2ng b\xE1nh mousse hi\u1EC7n \u0111\u1EA1i, b\xE1nh sinh nh\u1EADt thi\u1EBFt k\u1EBF \xEDt ng\u1ECDt v\xE0 h\u1ED9p qu\xE0 doanh nghi\u1EC7p."
    },
    {
      slug: "bep-banh-nha-mai-home-baker",
      name: "B\u1EBFp B\xE1nh Nh\xE0 Mai \u2014 Home Atelier (Demo)",
      businessType: "home_baker",
      city: "H\xE0 N\u1ED9i",
      district: "Qu\u1EADn T\xE2y H\u1ED3",
      address: "Khu v\u1EF1c Qu\u1EA3ng An, Qu\u1EADn T\xE2y H\u1ED3 (\u0110\u1ECBa ch\u1EC9 chi ti\u1EBFt \u1EA9n theo quy\u1EC1n ri\xEAng t\u01B0)",
      hideExactAddress: true,
      lat: 21.0642,
      lng: 105.8242,
      deliveryRadiusKm: 8,
      rating: 4.9,
      reviewCount: 152,
      certificationsJson: JSON.stringify(["Verified Home Kitchen", "Food Hygiene Certificate"]),
      capabilitiesJson: JSON.stringify(["Custom Birthday Cakes", "Gluten-Free", "Reduced Sugar"]),
      openingHours: "09:00 - 19:00 (\u0110\u1EB7t tr\u01B0\u1EDBc)",
      sameDayEligible: false,
      verified: true,
      subscriptionPlan: "home_baker",
      coverImage: IMG_CAKE,
      description: "B\u1EBFp b\xE1nh th\u1EE7 c\xF4ng t\u1EA1i gia chuy\xEAn d\xF2ng b\xE1nh hoa kem b\u01A1 Th\u1EE5y S\u0129 \xEDt \u0111\u01B0\u1EDDng v\xE0 nguy\xEAn li\u1EC7u h\u1EEFu c\u01A1."
    },
    {
      slug: "hanoi-heritage-boulangerie",
      name: "H\xE0 N\u1ED9i Heritage Boulangerie (Demo)",
      businessType: "bakery",
      city: "H\xE0 N\u1ED9i",
      district: "Qu\u1EADn Ho\xE0n Ki\u1EBFm",
      address: "28 Tr\xE0ng Ti\u1EC1n, Qu\u1EADn Ho\xE0n Ki\u1EBFm, H\xE0 N\u1ED9i",
      hideExactAddress: false,
      lat: 21.0245,
      lng: 105.8535,
      deliveryRadiusKm: 10,
      rating: 4.7,
      reviewCount: 340,
      certificationsJson: JSON.stringify(["HACCP", "VSATTP H\xE0 N\u1ED9i"]),
      capabilitiesJson: JSON.stringify(["Vietnamese B\xE1nh M\xEC", "French Baguette", "Croissants", "Coffee Pairing"]),
      openingHours: "06:00 - 20:30",
      sameDayEligible: true,
      verified: true,
      subscriptionPlan: "chain",
      coverImage: IMG_CROISSANT,
      description: "Giao thoa gi\u1EEFa b\xE1nh m\xEC gi\xF2n truy\u1EC1n th\u1ED1ng H\xE0 N\u1ED9i v\xE0 d\xF2ng b\xE1nh ng\xE0n l\u1EDBp b\u01A1 Ph\xE1p AOP."
    },
    {
      slug: "danang-smart-bake-factory",
      name: "\u0110\xE0 N\u1EB5ng Smart Bake Central Factory (Demo)",
      businessType: "factory",
      city: "\u0110\xE0 N\u1EB5ng",
      district: "Qu\u1EADn H\u1EA3i Ch\xE2u",
      address: "L\xF4 C4 Khu C\xF4ng Nghi\u1EC7p H\xF2a C\u1EA7m, \u0110\xE0 N\u1EB5ng",
      hideExactAddress: false,
      lat: 16.0132,
      lng: 108.1912,
      deliveryRadiusKm: 40,
      rating: 4.9,
      reviewCount: 94,
      certificationsJson: JSON.stringify(["ISO 22000", "FSSC 22000", "Halal Ready"]),
      capabilitiesJson: JSON.stringify(["OEM/ODM Frozen Dough", "Hotel & Resort Wholesale", "Mooncake Production"]),
      openingHours: "05:00 - 22:00",
      sameDayEligible: true,
      verified: true,
      subscriptionPlan: "enterprise",
      coverImage: IMG_KITCHEN,
      description: "Nh\xE0 m\xE1y s\u1EA3n xu\u1EA5t b\xE1nh \u0111\xF4ng l\u1EA1nh b\xE1n th\xE0nh ph\u1EA9m v\xE0 gia c\xF4ng OEM cho chu\u1ED7i kh\xE1ch s\u1EA1n mi\u1EC1n Trung."
    },
    {
      slug: "mekong-flour-dairy-supply",
      name: "Mekong Mill & Dairy Supply Co. (Demo)",
      businessType: "supplier",
      city: "TP. H\u1ED3 Ch\xED Minh",
      district: "Qu\u1EADn 7",
      address: "89 Nguy\u1EC5n V\u0103n Linh, Qu\u1EADn 7, TP. H\u1ED3 Ch\xED Minh",
      hideExactAddress: false,
      lat: 10.7295,
      lng: 106.7188,
      deliveryRadiusKm: 60,
      rating: 4.8,
      reviewCount: 210,
      certificationsJson: JSON.stringify(["ISO 9001", "Cold Chain Certified"]),
      capabilitiesJson: JSON.stringify(["T55/T65 Flour", "AOP Butter", "Single-Origin Chocolate", "Eco Packaging"]),
      openingHours: "07:30 - 18:00",
      sameDayEligible: true,
      verified: true,
      subscriptionPlan: "business",
      coverImage: IMG_SOURDOUGH,
      description: "Nh\xE0 ph\xE2n ph\u1ED1i nguy\xEAn li\u1EC7u b\xE1nh chuy\xEAn nghi\u1EC7p \u0111\u1EA1t chu\u1EA9n chu\u1ED7i l\u1EA1nh, cung \u1EE9ng gi\xE1 s\u1EC9 theo b\u1EADc MOQ."
    },
    {
      slug: "bakera-culinary-academy-hcmc",
      name: "BAKERA Culinary Academy & Lab (Demo)",
      businessType: "academy",
      city: "TP. H\u1ED3 Ch\xED Minh",
      district: "Qu\u1EADn 3",
      address: "112 V\xF5 V\u0103n T\u1EA7n, Qu\u1EADn 3, TP. H\u1ED3 Ch\xED Minh",
      hideExactAddress: false,
      lat: 10.7745,
      lng: 106.6881,
      deliveryRadiusKm: 5,
      rating: 5,
      reviewCount: 165,
      certificationsJson: JSON.stringify(["Certified Baking Training Center"]),
      capabilitiesJson: JSON.stringify(["Lamination Lab", "Sourdough Mastery", "Bakery ERP Bootcamp"]),
      openingHours: "08:00 - 20:00",
      sameDayEligible: false,
      verified: true,
      subscriptionPlan: "professional",
      coverImage: IMG_KITCHEN,
      description: "Trung t\xE2m \u0111\xE0o t\u1EA1o k\u1EF9 thu\u1EADt l\xE0m b\xE1nh chuy\xEAn s\xE2u v\xE0 v\u1EADn h\xE0nh x\u01B0\u1EDFng b\xE1nh b\u1EB1ng c\xF4ng ngh\u1EC7."
    },
    {
      slug: "dalat-highland-crust",
      name: "\u0110\xE0 L\u1EA1t Highland Crust & Tea (Demo)",
      businessType: "bakery",
      city: "\u0110\xE0 L\u1EA1t",
      district: "Ph\u01B0\u1EDDng 1",
      address: "15 Phan B\u1ED9i Ch\xE2u, Ph\u01B0\u1EDDng 1, \u0110\xE0 L\u1EA1t",
      hideExactAddress: false,
      lat: 11.9416,
      lng: 108.4383,
      deliveryRadiusKm: 10,
      rating: 4.9,
      reviewCount: 204,
      certificationsJson: JSON.stringify(["OCOP L\xE2m \u0110\u1ED3ng", "VSATTP"]),
      capabilitiesJson: JSON.stringify(["Strawberry Tarts", "Artisan Sourdough", "Gift Boxes"]),
      openingHours: "07:00 - 21:00",
      sameDayEligible: true,
      verified: true,
      subscriptionPlan: "starter",
      coverImage: IMG_SOURDOUGH,
      description: "Ti\u1EC7m b\xE1nh cao nguy\xEAn s\u1EED d\u1EE5ng d\xE2u t\xE2y, ph\xFAc b\u1ED3n t\u1EED v\xE0 tr\xE0 \xD4 Long b\u1EA3n \u0111\u1ECBa \u0110\xE0 L\u1EA1t."
    }
  ]).returning();
  const [orgSaigon, orgLaCrume, orgHomeMai, orgHanoi, orgFactory, orgSupplier] = insertedOrgs;
  await db.insert(branches).values([
    { organizationId: orgSaigon.id, name: "Atelier L\xFD T\u1EF1 Tr\u1ECDng (Flagship)", code: "SGL-Q1", city: "TP. H\u1ED3 Ch\xED Minh", district: "Qu\u1EADn 1", address: "42 L\xFD T\u1EF1 Tr\u1ECDng, Q1", lat: 10.7769, lng: 106.7009, openingHours: "06:30 - 21:00" },
    { organizationId: orgSaigon.id, name: "Atelier Ph\xFA M\u1EF9 H\u01B0ng", code: "SGL-Q7", city: "TP. H\u1ED3 Ch\xED Minh", district: "Qu\u1EADn 7", address: "204 H\xE0 Huy T\u1EADp, Q7", lat: 10.7282, lng: 106.7064, openingHours: "07:00 - 21:00" },
    { organizationId: orgLaCrume.id, name: "La Crume Th\u1EA3o \u0110i\u1EC1n", code: "LCP-TD", city: "TP. H\u1ED3 Ch\xED Minh", district: "TP. Th\u1EE7 \u0110\u1EE9c", address: "18 Xu\xE2n Th\u1EE7y, Th\u1EA3o \u0110i\u1EC1n", lat: 10.8045, lng: 106.7337, openingHours: "07:30 - 21:30" },
    { organizationId: orgHanoi.id, name: "Heritage Tr\xE0ng Ti\u1EC1n", code: "HHB-HK", city: "H\xE0 N\u1ED9i", district: "Qu\u1EADn Ho\xE0n Ki\u1EBFm", address: "28 Tr\xE0ng Ti\u1EC1n, Ho\xE0n Ki\u1EBFm", lat: 21.0245, lng: 105.8535, openingHours: "06:00 - 20:30" }
  ]);
  const insertedProducts = await db.insert(products).values([
    {
      organizationId: orgLaCrume.id,
      slug: "banh-kem-sung-caramel-hai-tang",
      sku: "BK-CAKE-001",
      name: "B\xE1nh Kem Sung T\u01B0\u01A1i & Caramel Mu\u1ED1i 2 T\u1EA7ng",
      nameEn: "Two-Tier Fig & Salted Caramel Celebration Cake",
      category: "Celebration Cakes",
      subCategory: "Custom Cakes",
      description: "C\u1ED1t b\xE1nh vani Madagascar m\u1EC1m \u1EA9m, nh\xE2n m\u1EE9t sung t\u01B0\u01A1i v\xE0 caramel mu\u1ED1i bi\u1EC3n, ph\u1EE7 kem b\u01A1 Th\u1EE5y S\u0129 \xEDt ng\u1ECDt.",
      priceVnd: 138e4,
      wholesalePriceVnd: 105e4,
      moq: 3,
      costVnd: 51e4,
      unit: "\u1ED5",
      weightGrams: 1850,
      servings: 20,
      prepTimeHours: 24,
      shelfLifeHours: 72,
      storageInstructions: "B\u1EA3o qu\u1EA3n m\xE1t 4\xB0C - 6\xB0C, d\xF9ng ngon nh\u1EA5t trong 48 gi\u1EDD",
      allergensJson: JSON.stringify(["Gluten", "Dairy", "Eggs"]),
      dietaryJson: JSON.stringify(["Reduced-Sugar"]),
      variantsJson: JSON.stringify([
        { label: "16cm + 12cm (15-20 kh\xE1ch)", priceDeltaVnd: 0 },
        { label: "20cm + 14cm (25-32 kh\xE1ch)", priceDeltaVnd: 35e4 }
      ]),
      stockQty: 8,
      imageUrl: IMG_CAKE,
      rating: 4.9,
      reviewCount: 84,
      isRescueEligible: false,
      isFeatured: true
    },
    {
      organizationId: orgSaigon.id,
      slug: "croissant-bo-phap-aop-ngan-lop",
      sku: "BK-VIEN-002",
      name: "Croissant B\u01A1 Ph\xE1p AOP 27 L\u1EDBp T\u1ED5 Ong",
      nameEn: "French AOP Butter Laminated Croissant",
      category: "Croissants",
      subCategory: "Viennoiserie",
      description: "C\xE1n b\u1ED9t th\u1EE7 c\xF4ng 27 l\u1EDBp b\u1EB1ng b\u01A1 l\xEAn men Charentes-Poitou AOP, v\u1ECF gi\xF2n r\u1EE5m v\xE0 ru\u1ED9t t\u1ED5 ong th\u01A1m b\xE9o.",
      priceVnd: 58e3,
      wholesalePriceVnd: 38e3,
      moq: 30,
      costVnd: 21500,
      unit: "c\xE1i",
      weightGrams: 85,
      servings: 1,
      prepTimeHours: 1,
      shelfLifeHours: 24,
      storageInstructions: "Nhi\u1EC7t \u0111\u1ED9 ph\xF2ng trong ng\xE0y, n\u01B0\u1EDBng l\u1EA1i 170\xB0C trong 3 ph\xFAt",
      allergensJson: JSON.stringify(["Gluten", "Dairy", "Eggs"]),
      dietaryJson: JSON.stringify([]),
      variantsJson: JSON.stringify([
        { label: "H\u1ED9p 1 c\xE1i", priceDeltaVnd: 0 },
        { label: "H\u1ED9p 6 c\xE1i", priceDeltaVnd: 28e4 }
      ]),
      stockQty: 64,
      imageUrl: IMG_CROISSANT,
      rating: 4.9,
      reviewCount: 215,
      isRescueEligible: true,
      rescuePriceVnd: 32e3,
      rescuePickupWindow: "18:30 - 20:30 h\xF4m nay",
      isFeatured: true
    },
    {
      organizationId: orgSaigon.id,
      slug: "sourdough-country-len-men-36h",
      sku: "BK-BREAD-003",
      name: "B\xE1nh M\xEC Sourdough Country L\xEAn Men 36 Gi\u1EDD",
      nameEn: "36-Hour Fermented Country Sourdough Boule",
      category: "Sourdough",
      subCategory: "Artisan Bread",
      description: "L\xEAn men t\u1EF1 nhi\xEAn ho\xE0n to\xE0n kh\xF4ng men c\xF4ng nghi\u1EC7p, b\u1ED9t m\xEC h\u1EEFu c\u01A1 T65 k\u1EBFt h\u1EE3p 15% l\xFAa m\u1EA1ch \u0111en nguy\xEAn c\xE1m.",
      priceVnd: 115e3,
      wholesalePriceVnd: 78e3,
      moq: 15,
      costVnd: 39e3,
      unit: "\u1ED5",
      weightGrams: 750,
      servings: 8,
      prepTimeHours: 2,
      shelfLifeHours: 72,
      storageInstructions: "B\u1EA3o qu\u1EA3n t\xFAi gi\u1EA5y/v\u1EA3i tho\xE1ng kh\xED 2 ng\xE0y ho\u1EB7c c\u1EA5p \u0111\xF4ng c\u1EAFt l\xE1t",
      allergensJson: JSON.stringify(["Gluten"]),
      dietaryJson: JSON.stringify(["Vegan", "No Added Sugar"]),
      variantsJson: JSON.stringify([
        { label: "Nguy\xEAn \u1ED5 750g", priceDeltaVnd: 0 },
        { label: "C\u1EAFt l\xE1t s\u1EB5n 1.5cm", priceDeltaVnd: 0 }
      ]),
      stockQty: 26,
      imageUrl: IMG_SOURDOUGH,
      rating: 4.9,
      reviewCount: 162,
      isRescueEligible: true,
      rescuePriceVnd: 65e3,
      rescuePickupWindow: "19:00 - 20:45 h\xF4m nay",
      isFeatured: true
    },
    {
      organizationId: orgLaCrume.id,
      slug: "mousse-cacao-dak-lak-hat-de",
      sku: "BK-MOUS-004",
      name: "Entremet Mousse Cacao \u0110\u1EAFk L\u1EAFk 72% & H\u1EA1t Ph\u1EC9",
      nameEn: "72% Dak Lak Cacao & Hazelnut Praline Entremet",
      category: "Mousse Cakes",
      subCategory: "Patisserie",
      description: "L\u1EDBp g\u01B0\u01A1ng s\xF4-c\xF4-la b\xF3ng m\u1ECBn bao b\u1ECDc mousse cacao \u0111\u01A1n ngu\u1ED3n \u0110\u1EAFk L\u1EAFk, l\xF5i praline h\u1EA1t ph\u1EC9 gi\xF2n v\xE0 \u0111\u1EBF dacquoise.",
      priceVnd: 125e3,
      wholesalePriceVnd: 86e3,
      moq: 20,
      costVnd: 46e3,
      unit: "c\xE1i",
      weightGrams: 130,
      servings: 1,
      prepTimeHours: 2,
      shelfLifeHours: 48,
      storageInstructions: "Gi\u1EEF l\u1EA1nh 4\xB0C, th\u01B0\u1EDFng th\u1EE9c sau khi l\u1EA5y ra kh\u1ECFi t\u1EE7 10 ph\xFAt",
      allergensJson: JSON.stringify(["Gluten", "Dairy", "Eggs", "Tree Nuts"]),
      dietaryJson: JSON.stringify(["Reduced-Sugar"]),
      variantsJson: JSON.stringify([
        { label: "C\xE1 nh\xE2n 130g", priceDeltaVnd: 0 },
        { label: "\u1ED4 l\u1EDBn 18cm (8-10 kh\xE1ch)", priceDeltaVnd: 695e3 }
      ]),
      stockQty: 18,
      imageUrl: IMG_MOUSSE,
      rating: 5,
      reviewCount: 129,
      isRescueEligible: true,
      rescuePriceVnd: 75e3,
      rescuePickupWindow: "19:00 - 21:00 h\xF4m nay",
      isFeatured: true
    },
    {
      organizationId: orgHanoi.id,
      slug: "pain-au-chocolat-valrhona",
      sku: "BK-VIEN-005",
      name: "Pain au Chocolat Thanh Cacao \u0110en 70%",
      nameEn: "Pain au Chocolat with 70% Dark Batons",
      category: "Danish Pastries",
      subCategory: "Viennoiserie",
      description: "Hai thanh s\xF4-c\xF4-la \u0111en 70% b\u1ECDc trong l\u1EDBp b\u1ED9t ng\xE0n l\u1EDBp b\u01A1 Ph\xE1p n\u01B0\u1EDBng v\xE0ng \xF3ng.",
      priceVnd: 62e3,
      wholesalePriceVnd: 41e3,
      moq: 30,
      costVnd: 23e3,
      unit: "c\xE1i",
      weightGrams: 95,
      servings: 1,
      prepTimeHours: 1,
      shelfLifeHours: 24,
      storageInstructions: "D\xF9ng trong ng\xE0y \u1EDF nhi\u1EC7t \u0111\u1ED9 ph\xF2ng",
      allergensJson: JSON.stringify(["Gluten", "Dairy", "Eggs", "Soy"]),
      dietaryJson: JSON.stringify([]),
      variantsJson: JSON.stringify([{ label: "Ti\xEAu chu\u1EA9n 95g", priceDeltaVnd: 0 }]),
      stockQty: 42,
      imageUrl: IMG_CROISSANT,
      rating: 4.8,
      reviewCount: 97,
      isRescueEligible: true,
      rescuePriceVnd: 35e3,
      rescuePickupWindow: "18:00 - 20:00 h\xF4m nay",
      isFeatured: true
    },
    {
      organizationId: orgHomeMai.id,
      slug: "tart-hat-de-cuoi-phuc-bon-tu",
      sku: "BK-TART-006",
      name: "Tart H\u1EA1t D\u1EBB C\u01B0\u1EDDi Sicilia & Ph\xFAc B\u1ED3n T\u1EED \u0110\xE0 L\u1EA1t",
      nameEn: "Pistachio Cream & Dalat Raspberry Tartlet",
      category: "Tarts",
      subCategory: "Patisserie",
      description: "\u0110\u1EBF tart pate sucree n\u01B0\u1EDBng gi\xF2n th\u01A1m b\u01A1 h\u1EA1nh nh\xE2n, kem h\u1EA1t d\u1EBB c\u01B0\u1EDDi nguy\xEAn ch\u1EA5t v\xE0 ph\xFAc b\u1ED3n t\u1EED t\u01B0\u01A1i.",
      priceVnd: 98e3,
      wholesalePriceVnd: 68e3,
      moq: 15,
      costVnd: 38e3,
      unit: "c\xE1i",
      weightGrams: 115,
      servings: 1,
      prepTimeHours: 3,
      shelfLifeHours: 36,
      storageInstructions: "B\u1EA3o qu\u1EA3n m\xE1t 4\xB0C",
      allergensJson: JSON.stringify(["Gluten", "Dairy", "Eggs", "Tree Nuts"]),
      dietaryJson: JSON.stringify(["Reduced-Sugar"]),
      variantsJson: JSON.stringify([{ label: "Tart 9cm", priceDeltaVnd: 0 }]),
      stockQty: 14,
      imageUrl: IMG_MOUSSE,
      rating: 4.9,
      reviewCount: 73,
      isRescueEligible: false,
      isFeatured: true
    },
    {
      organizationId: orgHanoi.id,
      slug: "baguette-truyen-thong-phap",
      sku: "BK-BREAD-007",
      name: "Baguette Truy\u1EC1n Th\u1ED1ng V\u1ECF Gi\xF2n Men T\u1EF1 Nhi\xEAn",
      nameEn: "Traditional Crusty French Baguette",
      category: "Baguettes",
      subCategory: "Artisan Bread",
      description: "B\u1ED9t m\xEC T65 l\xEAn men ch\u1EADm 18 gi\u1EDD, v\u1ECF m\u1ECFng gi\xF2n tan, ru\u1ED9t m\u1EC1m tho\xE1ng kh\xED gi\xE0u h\u01B0\u01A1ng l\xFAa m\xEC.",
      priceVnd: 45e3,
      wholesalePriceVnd: 28e3,
      moq: 40,
      costVnd: 14500,
      unit: "\u1ED5",
      weightGrams: 300,
      servings: 3,
      prepTimeHours: 1,
      shelfLifeHours: 24,
      storageInstructions: "D\xF9ng ngon nh\u1EA5t trong 12 gi\u1EDD sau khi ra l\xF2",
      allergensJson: JSON.stringify(["Gluten"]),
      dietaryJson: JSON.stringify(["Vegan"]),
      variantsJson: JSON.stringify([{ label: "300g truy\u1EC1n th\u1ED1ng", priceDeltaVnd: 0 }]),
      stockQty: 50,
      imageUrl: IMG_SOURDOUGH,
      rating: 4.8,
      reviewCount: 184,
      isRescueEligible: true,
      rescuePriceVnd: 24e3,
      rescuePickupWindow: "18:30 - 20:30 h\xF4m nay",
      isFeatured: false
    },
    {
      organizationId: orgFactory.id,
      slug: "bot-croissant-cap-dong-oem-thung-60",
      sku: "BK-OEM-008",
      name: "B\xE1nh Croissant C\u1EA5p \u0110\xF4ng S\u1EB5n \u1EE6 (Th\xF9ng 60 c\xE1i \u2014 B2B OEM)",
      nameEn: "Frozen Ready-to-Bake Croissant Dough (Case of 60 \u2014 B2B)",
      category: "Frozen Bakery Products",
      subCategory: "Wholesale B2B",
      description: "Gi\u1EA3i ph\xE1p cho qu\xE1n c\xE0 ph\xEA & kh\xE1ch s\u1EA1n: ch\u1EC9 c\u1EA7n r\xE3 \u0111\xF4ng 30 ph\xFAt v\xE0 n\u01B0\u1EDBng 16 ph\xFAt \u0111\u1EC3 c\xF3 croissant t\u01B0\u01A1i n\xF3ng.",
      priceVnd: 168e4,
      wholesalePriceVnd: 144e4,
      moq: 5,
      costVnd: 92e4,
      unit: "th\xF9ng",
      weightGrams: 4800,
      servings: 60,
      prepTimeHours: 4,
      shelfLifeHours: 2160,
      storageInstructions: "C\u1EA5p \u0111\xF4ng s\xE2u -18\xB0C li\xEAn t\u1EE5c",
      allergensJson: JSON.stringify(["Gluten", "Dairy", "Eggs"]),
      dietaryJson: JSON.stringify([]),
      variantsJson: JSON.stringify([
        { label: "Th\xF9ng 60 c\xE1i x 80g", priceDeltaVnd: 0 },
        { label: "Th\xF9ng 100 mini x 40g", priceDeltaVnd: 12e4 }
      ]),
      stockQty: 120,
      imageUrl: IMG_KITCHEN,
      rating: 4.9,
      reviewCount: 47,
      isRescueEligible: false,
      isFeatured: false
    },
    {
      organizationId: orgSupplier.id,
      slug: "bot-mi-huu-co-t65-bao-25kg",
      sku: "BK-ING-009",
      name: "B\u1ED9t M\xEC Artisan T65 Protein 11.8% (Bao 25kg)",
      nameEn: "Artisan T65 Bread Flour 11.8% Protein (25kg Bag)",
      category: "Flour",
      subCategory: "Baking Ingredients",
      description: "B\u1ED9t m\xEC kh\xF4ng ch\u1EA5t t\u1EA9y tr\u1EAFng, \u0111\u1ED9 tro 0.65%, l\xFD t\u01B0\u1EDFng cho Sourdough, Baguette v\xE0 Ciabatta.",
      priceVnd: 74e4,
      wholesalePriceVnd: 665e3,
      moq: 10,
      costVnd: 54e4,
      unit: "bao",
      weightGrams: 25e3,
      servings: 50,
      prepTimeHours: 2,
      shelfLifeHours: 4320,
      storageInstructions: "Kho kh\xF4 m\xE1t <25\xB0C, \u0111\u1ED9 \u1EA9m <65%",
      allergensJson: JSON.stringify(["Gluten"]),
      dietaryJson: JSON.stringify(["Vegan"]),
      variantsJson: JSON.stringify([
        { label: "Bao 25kg", priceDeltaVnd: 0 },
        { label: "Pallet 20 bao (Chi\u1EBFt kh\u1EA5u 10%)", priceDeltaVnd: 1256e4 }
      ]),
      stockQty: 240,
      imageUrl: IMG_SOURDOUGH,
      rating: 4.9,
      reviewCount: 68,
      isRescueEligible: false,
      isFeatured: false
    },
    {
      organizationId: orgSupplier.id,
      slug: "bo-lat-can-bot-aop-84-thung-10kg",
      sku: "BK-ING-010",
      name: "B\u01A1 T\u1EA5m C\xE1n Ng\xE0n L\u1EDBp 84% B\xE9o AOP (Th\xF9ng 10kg)",
      nameEn: "84% Fat Lamination Butter Sheets AOP (10kg Carton)",
      category: "Butter",
      subCategory: "Baking Ingredients",
      description: "B\u01A1 t\u1EA5m d\u1EBBo chuy\xEAn d\u1EE5ng c\xE1n croissant, nhi\u1EC7t \u0111\u1ED9 ch\u1EA3y 34\xB0C gi\xFAp t\xE1ch l\u1EDBp s\u1EAFc n\xE9t v\xE0 th\u01A1m ng\u1EADy.",
      priceVnd: 345e4,
      wholesalePriceVnd: 318e4,
      moq: 3,
      costVnd: 279e4,
      unit: "th\xF9ng",
      weightGrams: 1e4,
      servings: 100,
      prepTimeHours: 2,
      shelfLifeHours: 4320,
      storageInstructions: "B\u1EA3o qu\u1EA3n l\u1EA1nh 2\xB0C - 4\xB0C ho\u1EB7c \u0111\xF4ng -18\xB0C",
      allergensJson: JSON.stringify(["Dairy"]),
      dietaryJson: JSON.stringify([]),
      variantsJson: JSON.stringify([{ label: "5 t\u1EA5m x 2kg (10kg)", priceDeltaVnd: 0 }]),
      stockQty: 85,
      imageUrl: IMG_CROISSANT,
      rating: 5,
      reviewCount: 54,
      isRescueEligible: false,
      isFeatured: false
    }
  ]).returning();
  const croissantIngredients = [
    { name: "B\u1ED9t m\xEC T55 Ph\xE1p", quantity: 1e3, unit: "g", unitCostVnd: 32, isFlour: true },
    { name: "B\u01A1 t\u1EA5m AOP 84%", quantity: 520, unit: "g", unitCostVnd: 345 },
    { name: "S\u1EEFa t\u01B0\u01A1i thanh tr\xF9ng", quantity: 500, unit: "ml", unitCostVnd: 36 },
    { name: "\u0110\u01B0\u1EDDng c\xE1t tinh luy\u1EC7n", quantity: 110, unit: "g", unitCostVnd: 24 },
    { name: "Men t\u01B0\u01A1i & mu\u1ED1i bi\u1EC3n", quantity: 42, unit: "g", unitCostVnd: 120 }
  ];
  const croissantCost = calculateRecipeCost({
    yieldQty: 24,
    ingredients: croissantIngredients,
    laborMinutes: 140,
    laborRatePerHourVnd: 95e3,
    energyCostVnd: 48e3,
    packagingCostVnd: 72e3,
    overheadPercent: 12,
    expectedWastePercent: 4,
    targetMarginPercent: 63
  });
  const sourdoughIngredients = [
    { name: "B\u1ED9t m\xEC h\u1EEFu c\u01A1 T65", quantity: 4250, unit: "g", unitCostVnd: 29.6, isFlour: true },
    { name: "B\u1ED9t l\xFAa m\u1EA1ch \u0111en nguy\xEAn c\xE1m", quantity: 750, unit: "g", unitCostVnd: 58, isFlour: true },
    { name: "N\u01B0\u1EDBc l\u1ECDc 24\xB0C", quantity: 3750, unit: "ml", unitCostVnd: 0.5 },
    { name: "Men c\xE1i t\u1EF1 nhi\xEAn (Levain)", quantity: 1e3, unit: "g", unitCostVnd: 22 },
    { name: "Mu\u1ED1i bi\u1EC3n Ph\xFA Qu\u1ED1c", quantity: 105, unit: "g", unitCostVnd: 18 }
  ];
  const sourdoughCost = calculateRecipeCost({
    yieldQty: 12,
    ingredients: sourdoughIngredients,
    laborMinutes: 110,
    laborRatePerHourVnd: 9e4,
    energyCostVnd: 62e3,
    packagingCostVnd: 48e3,
    overheadPercent: 10,
    expectedWastePercent: 3,
    targetMarginPercent: 65
  });
  const insertedRecipes = await db.insert(recipes).values([
    {
      organizationId: orgSaigon.id,
      code: "RCP-CRO-27L",
      name: "Croissant B\u01A1 Ph\xE1p AOP 27 L\u1EDBp",
      category: "Viennoiserie",
      version: 3,
      yieldQty: 24,
      yieldUnit: "c\xE1i",
      laborMinutes: 140,
      laborRatePerHourVnd: 95e3,
      energyCostVnd: 48e3,
      packagingCostVnd: 72e3,
      overheadPercent: 12,
      expectedWastePercent: 4,
      targetMarginPercent: 63,
      allergensJson: JSON.stringify(["Gluten", "Dairy", "Eggs"]),
      storageRequirements: "C\xE1n \u1EDF 16\xB0C, \u1EE7 26\xB0C \u0111\u1ED9 \u1EA9m 75%",
      instructions: "Nh\xE0o b\u1ED9t t\u1ED1c \u0111\u1ED9 ch\u1EADm 4p, t\u1ED1c \u0111\u1ED9 v\u1EEBa 5p. Ngh\u1EC9 l\u1EA1nh 12h \u1EDF 3\xB0C. C\xE1n g\u1EADp \u0111\xF4i + g\u1EADp \u0111\u01A1n (27 l\u1EDBp). N\u01B0\u1EDBng \u0111\u1ED1i l\u01B0u 175\xB0C trong 17 ph\xFAt.",
      ingredientsJson: JSON.stringify(croissantIngredients),
      computedTotalCostVnd: croissantCost.totalBatchCostVnd,
      computedUnitCostVnd: croissantCost.unitCostVnd,
      status: "approved"
    },
    {
      organizationId: orgSaigon.id,
      code: "RCP-SRD-36H",
      name: "Country Sourdough L\xEAn Men 36 Gi\u1EDD (75% Hydration)",
      category: "Artisan Bread",
      version: 5,
      yieldQty: 12,
      yieldUnit: "\u1ED5",
      laborMinutes: 110,
      laborRatePerHourVnd: 9e4,
      energyCostVnd: 62e3,
      packagingCostVnd: 48e3,
      overheadPercent: 10,
      expectedWastePercent: 3,
      targetMarginPercent: 65,
      allergensJson: JSON.stringify(["Gluten"]),
      storageRequirements: "\u1EE6 l\u1EA1nh 4\xB0C trong 18 gi\u1EDD, n\u01B0\u1EDBng l\xF2 s\xE0n \u0111\xE1 245\xB0C c\xF3 h\u01A1i n\u01B0\u1EDBc",
      instructions: "Autolyse 45 ph\xFAt. Tr\u1ED9n Levain & mu\u1ED1i. G\u1EADp b\u1ED9t 4 l\u1EA7n c\xE1ch nhau 30 ph\xFAt. Chia 820g, t\u1EA1o h\xECnh v\xE0o r\u1ED5 banneton, \u1EE7 l\u1EA1nh 18h. N\u01B0\u1EDBng 245\xB0C 20p c\xF3 h\u01A1i + 220\xB0C 18p.",
      ingredientsJson: JSON.stringify(sourdoughIngredients),
      computedTotalCostVnd: sourdoughCost.totalBatchCostVnd,
      computedUnitCostVnd: sourdoughCost.unitCostVnd,
      status: "approved"
    }
  ]).returning();
  const insertedLots = await db.insert(inventoryLots).values([
    {
      organizationId: orgSaigon.id,
      warehouseName: "Kho L\u1EA1nh Trung T\xE2m Q1",
      itemType: "raw_material",
      sku: "ING-BUT-AOP84",
      name: "B\u01A1 t\u1EA5m c\xE1n ng\xE0n l\u1EDBp AOP 84%",
      batchCode: "LOT-AOP-2612A",
      supplierName: "Mekong Mill & Dairy Supply",
      origin: "Charentes-Poitou, Ph\xE1p",
      unit: "kg",
      qtyOnHand: 42,
      qtyReserved: 8,
      reorderPoint: 20,
      unitCostVnd: 345e3,
      manufacturedAt: "2026-10-15",
      expiresAt: "2027-02-15",
      storageTemp: "2\xB0C - 4\xB0C",
      qualityStatus: "approved"
    },
    {
      organizationId: orgSaigon.id,
      warehouseName: "Kho Kh\xF4 Q1",
      itemType: "raw_material",
      sku: "ING-FLR-T65",
      name: "B\u1ED9t m\xEC h\u1EEFu c\u01A1 Artisan T65",
      batchCode: "LOT-T65-2611C",
      supplierName: "Mekong Mill & Dairy Supply",
      origin: "Vi\u1EC7t Nam / \xDAc Blend",
      unit: "kg",
      qtyOnHand: 185,
      qtyReserved: 25,
      reorderPoint: 100,
      unitCostVnd: 29600,
      manufacturedAt: "2026-11-01",
      expiresAt: "2027-05-01",
      storageTemp: "20\xB0C - 24\xB0C",
      qualityStatus: "approved"
    },
    {
      organizationId: orgSaigon.id,
      warehouseName: "Kho L\u1EA1nh Trung T\xE2m Q1",
      itemType: "raw_material",
      sku: "ING-CRM-35",
      name: "Whipping Cream 35% B\xE9o (S\u1EAFp h\u1EBFt h\u1EA1n \u2014 \u01AFu ti\xEAn FEFO)",
      batchCode: "LOT-CRM-2612X",
      supplierName: "Mekong Mill & Dairy Supply",
      origin: "New Zealand",
      unit: "l",
      qtyOnHand: 12,
      qtyReserved: 4,
      reorderPoint: 15,
      unitCostVnd: 158e3,
      manufacturedAt: "2026-11-28",
      expiresAt: "2026-12-28",
      storageTemp: "2\xB0C - 4\xB0C",
      qualityStatus: "approved"
    },
    {
      organizationId: orgSaigon.id,
      warehouseName: "Kho Nguy\xEAn Li\u1EC7u \u0110\u1EB7c S\u1EA3n",
      itemType: "raw_material",
      sku: "ING-CHO-72DL",
      name: "S\xF4-c\xF4-la \u0111en \u0111\u01A1n ngu\u1ED3n \u0110\u1EAFk L\u1EAFk 72%",
      batchCode: "LOT-DLK-2609B",
      supplierName: "Highland Cacao Collective",
      origin: "\u0110\u1EAFk L\u1EAFk, Vi\u1EC7t Nam",
      unit: "kg",
      qtyOnHand: 9.5,
      qtyReserved: 2,
      reorderPoint: 12,
      unitCostVnd: 42e4,
      manufacturedAt: "2026-09-10",
      expiresAt: "2027-09-10",
      storageTemp: "16\xB0C - 18\xB0C",
      qualityStatus: "approved"
    },
    {
      organizationId: orgSaigon.id,
      warehouseName: "Kho Bao B\xEC Q1",
      itemType: "packaging",
      sku: "PKG-BOX-2TIER",
      name: "H\u1ED9p b\xE1nh 2 t\u1EA7ng kraft cao c\u1EA5p c\u1EEDa s\u1ED5 k\xEDnh",
      batchCode: "LOT-PKG-2612",
      supplierName: "Saigon Eco Pack",
      origin: "Vi\u1EC7t Nam",
      unit: "pcs",
      qtyOnHand: 140,
      qtyReserved: 12,
      reorderPoint: 50,
      unitCostVnd: 24500,
      manufacturedAt: "2026-11-20",
      expiresAt: "2029-11-20",
      storageTemp: "Nhi\u1EC7t \u0111\u1ED9 ph\xF2ng",
      qualityStatus: "approved"
    }
  ]).returning();
  await db.insert(stockMovements).values([
    {
      organizationId: orgSaigon.id,
      lotId: insertedLots[0].id,
      movementType: "receipt",
      quantityDelta: 50,
      reason: "Nh\u1EADp kho PO-2026-118 t\u1EEB Mekong Mill & Dairy",
      referenceCode: "PO-2026-118",
      actorEmail: "warehouse@bakera.vn"
    },
    {
      organizationId: orgSaigon.id,
      lotId: insertedLots[0].id,
      movementType: "issue",
      quantityDelta: -8,
      reason: "Xu\u1EA5t s\u1EA3n xu\u1EA5t l\u1EC7nh MO-2026-041 (Croissant 27 l\u1EDBp)",
      referenceCode: "MO-2026-041",
      actorEmail: "production@bakera.vn"
    }
  ]);
  await db.insert(equipmentAssets).values([
    { organizationId: orgSaigon.id, name: "L\xF2 s\xE0n \u0111\xE1 3 t\u1EA7ng MIWE #01", category: "oven", capacityUnitsPerHour: 72, powerKw: 14.5, status: "operational", nextMaintenanceDate: "2027-01-15", utilizationPercent: 86 },
    { organizationId: orgSaigon.id, name: "L\xF2 \u0111\u1ED1i l\u01B0u 10 khay Unox #02", category: "oven", capacityUnitsPerHour: 120, powerKw: 11.2, status: "operational", nextMaintenanceDate: "2027-01-20", utilizationPercent: 78 },
    { organizationId: orgSaigon.id, name: "M\xE1y c\xE1n b\u1ED9t ng\xE0n l\u1EDBp Rondo", category: "sheeter", capacityUnitsPerHour: 180, powerKw: 2.2, status: "operational", nextMaintenanceDate: "2027-02-05", utilizationPercent: 64 },
    { organizationId: orgSaigon.id, name: "T\u1EE7 \u1EE7 ki\u1EC3m so\xE1t \u1EA9m 2 bu\u1ED3ng", category: "proofer", capacityUnitsPerHour: 240, powerKw: 3.1, status: "operational", nextMaintenanceDate: "2027-01-08", utilizationPercent: 91 },
    { organizationId: orgSaigon.id, name: "M\xE1y tr\u1ED9n b\u1ED9t xo\u1EAFn \u1ED1c 40kg", category: "mixer", capacityUnitsPerHour: 90, powerKw: 3.8, status: "maintenance", nextMaintenanceDate: "2026-12-27", utilizationPercent: 0 }
  ]);
  await db.insert(manufacturingOrders).values([
    {
      organizationId: orgSaigon.id,
      moNumber: "MO-2026-041",
      recipeId: insertedRecipes[0].id,
      productName: "Croissant B\u01A1 Ph\xE1p AOP 27 L\u1EDBp",
      productionType: "make_to_stock",
      plannedQty: 96,
      actualQty: 94,
      wasteQty: 2,
      stage: "baking",
      assignedEquipment: "L\xF2 \u0111\u1ED1i l\u01B0u 10 khay Unox #02",
      assignedBaker: "Chef Tr\u1EA7n Minh Qu\xE2n",
      scheduledStart: "04:30",
      scheduledEnd: "07:15",
      estimatedMinutes: 165,
      qualityStatus: "passed",
      notes: "\u0110\u1ED9 \u1EA9m t\u1EE7 \u1EE7 \u1ED5n \u0111\u1ECBnh 75%, t\xE1ch l\u1EDBp t\u1ED1t."
    },
    {
      organizationId: orgSaigon.id,
      moNumber: "MO-2026-042",
      recipeId: insertedRecipes[1].id,
      productName: "Country Sourdough L\xEAn Men 36 Gi\u1EDD",
      productionType: "batch",
      plannedQty: 36,
      actualQty: 36,
      wasteQty: 0,
      stage: "cooling",
      assignedEquipment: "L\xF2 s\xE0n \u0111\xE1 3 t\u1EA7ng MIWE #01",
      assignedBaker: "Chef L\xEA Ho\xE0ng Nam",
      scheduledStart: "05:00",
      scheduledEnd: "08:00",
      estimatedMinutes: 180,
      qualityStatus: "passed",
      notes: "V\u1ECF n\u1ED5 tai \u0111\u1EC1u, nhi\u1EC7t t\xE2m 98\xB0C."
    },
    {
      organizationId: orgSaigon.id,
      moNumber: "MO-2026-043",
      productName: "B\xE1nh Kem Sung T\u01B0\u01A1i 2 T\u1EA7ng (\u0110\u01A1n Custom #BK-9042)",
      productionType: "custom_cake",
      plannedQty: 1,
      actualQty: 0,
      wasteQty: 0,
      stage: "decorating",
      assignedEquipment: "B\xE0n l\u1EA1nh trang tr\xED #01",
      assignedBaker: "Pastry Chef Nguy\u1EC5n Th\u1EA3o Vy",
      scheduledStart: "09:00",
      scheduledEnd: "12:30",
      estimatedMinutes: 210,
      qualityStatus: "pending",
      notes: "Kh\xE1ch y\xEAu c\u1EA7u \xEDt \u0111\u01B0\u1EDDng, kh\xF4ng \u0111\u1EADu ph\u1ED9ng, g\u1EAFn tr\u1EE5c ch\u1ED1ng t\u1EA7ng th\u1EF1c ph\u1EA9m."
    },
    {
      organizationId: orgSaigon.id,
      moNumber: "MO-2026-044",
      productName: "Entremet Mousse Cacao \u0110\u1EAFk L\u1EAFk 72%",
      productionType: "make_to_order",
      plannedQty: 40,
      actualQty: 0,
      wasteQty: 0,
      stage: "quality_inspection",
      assignedEquipment: "T\u1EE7 c\u1EA5p \u0111\xF4ng nhanh Blast Chiller",
      assignedBaker: "Pastry Chef Nguy\u1EC5n Th\u1EA3o Vy",
      scheduledStart: "08:00",
      scheduledEnd: "11:30",
      estimatedMinutes: 210,
      qualityStatus: "pending",
      notes: "Ki\u1EC3m tra \u0111\u1ED9 b\xF3ng g\u01B0\u01A1ng glaze v\xE0 tem Food Passport."
    }
  ]);
  await db.insert(foodPassports).values([
    {
      passportCode: "FP-SGL-261225-01",
      organizationId: orgSaigon.id,
      productName: "Croissant B\u01A1 Ph\xE1p AOP 27 L\u1EDBp",
      batchCode: "BATCH-CRO-261225A",
      manufacturedAt: "2026-12-25 05:45 (ICT)",
      expiresAt: "2026-12-26 21:00 (ICT)",
      storageTemp: "18\xB0C - 22\xB0C n\u01A1i kh\xF4 tho\xE1ng",
      ingredientLotsJson: JSON.stringify([
        { ingredient: "B\u01A1 t\u1EA5m AOP 84%", lot: "LOT-AOP-2612A", origin: "Charentes-Poitou, Ph\xE1p", supplier: "Mekong Mill & Dairy" },
        { ingredient: "B\u1ED9t m\xEC h\u1EEFu c\u01A1 T65", lot: "LOT-T65-2611C", origin: "Vi\u1EC7t Nam / \xDAc", supplier: "Mekong Mill & Dairy" }
      ]),
      allergensJson: JSON.stringify(["Gluten (L\xFAa m\xEC)", "S\u1EEFa & ch\u1EBF ph\u1EA9m s\u1EEFa", "Tr\u1EE9ng"]),
      crossContactWarning: "S\u1EA3n xu\u1EA5t trong x\u01B0\u1EDFng c\xF3 s\u1EED d\u1EE5ng c\xE1c lo\u1EA1i h\u1EA1t (h\u1EA1nh nh\xE2n, h\u1EA1t ph\u1EC9, h\u1EA1t d\u1EBB c\u01B0\u1EDDi). Kh\xF4ng ch\u1EE9ng nh\u1EADn kh\xF4ng d\u1ECB \u1EE9ng tuy\u1EC7t \u0111\u1ED1i.",
      nutritionEstimateJson: JSON.stringify({
        servingGrams: 85,
        caloriesKcal: 342,
        carbsG: 37,
        proteinG: 7.2,
        fatG: 18.4,
        disclaimer: "\u01AF\u1EDBc t\xEDnh t\u1EEB c\xF4ng th\u1EE9c ti\xEAu chu\u1EA9n \u2014 kh\xF4ng ph\u1EA3i k\u1EBFt qu\u1EA3 ki\u1EC3m nghi\u1EC7m ph\xF2ng th\xED nghi\u1EC7m."
      }),
      inspectionStatus: "approved",
      inspectorName: "Nguy\u1EC5n Lan Anh (QC Lead)",
      recallStatus: "clear"
    },
    {
      passportCode: "FP-SGL-261225-02",
      organizationId: orgLaCrume.id,
      productName: "Entremet Mousse Cacao \u0110\u1EAFk L\u1EAFk 72%",
      batchCode: "BATCH-MOU-261225B",
      manufacturedAt: "2026-12-25 07:10 (ICT)",
      expiresAt: "2026-12-27 19:00 (ICT)",
      storageTemp: "2\xB0C - 6\xB0C li\xEAn t\u1EE5c",
      ingredientLotsJson: JSON.stringify([
        { ingredient: "S\xF4-c\xF4-la \u0110\u1EAFk L\u1EAFk 72%", lot: "LOT-DLK-2609B", origin: "\u0110\u1EAFk L\u1EAFk, Vi\u1EC7t Nam", supplier: "Highland Cacao Collective" },
        { ingredient: "Whipping Cream 35%", lot: "LOT-CRM-2612X", origin: "New Zealand", supplier: "Mekong Mill & Dairy" }
      ]),
      allergensJson: JSON.stringify(["Gluten", "S\u1EEFa", "Tr\u1EE9ng", "H\u1EA1t ph\u1EC9 (Tree Nuts)"]),
      crossContactWarning: "B\u1EA3o qu\u1EA3n l\u1EA1nh nghi\xEAm ng\u1EB7t; kh\xF4ng \u0111\u1EC3 ngo\xE0i nhi\u1EC7t \u0111\u1ED9 ph\xF2ng qu\xE1 45 ph\xFAt.",
      nutritionEstimateJson: JSON.stringify({
        servingGrams: 130,
        caloriesKcal: 418,
        carbsG: 34,
        proteinG: 6.8,
        fatG: 28.2,
        disclaimer: "\u01AF\u1EDBc t\xEDnh t\u1EEB c\xF4ng th\u1EE9c ti\xEAu chu\u1EA9n \u2014 kh\xF4ng ph\u1EA3i k\u1EBFt qu\u1EA3 ki\u1EC3m nghi\u1EC7m ph\xF2ng th\xED nghi\u1EC7m."
      }),
      inspectionStatus: "approved",
      inspectorName: "Tr\u1EA7n Gia Huy (QA)",
      recallStatus: "clear"
    }
  ]);
  const [design1] = await db.insert(cakeDesigns).values([
    {
      title: "B\xE1nh K\u1EF7 Ni\u1EC7m 2 T\u1EA7ng Kem B\u01A1 Sung & V\xE0ng L\xE1",
      shape: "round",
      sizeCm: 20,
      tiers: 2,
      sponge: "vanilla_bean",
      filling: "salted_caramel_fig",
      frosting: "swiss_meringue",
      decoration: "botanical_gold",
      colorHex: "#F5EDE1",
      accentHex: "#B98246",
      inscription: "Happy Anniversary 5 Years",
      servings: 24,
      budgetVnd: 15e5,
      eventDate: "2026-12-30",
      dietaryNotes: "\xCDt ng\u1ECDt 50%",
      allergenNotes: "Kh\xF4ng \u0111\u1EADu ph\u1ED9ng",
      fulfillmentType: "delivery",
      estimatedPriceVnd: 142e4,
      estimatedLeadHours: 38,
      feasibilityStatus: "feasible_pending_bakery_approval",
      aiConceptNote: "G\u1EE3i \xFD b\u1ED1 c\u1EE5c t\u1ED1i gi\u1EA3n phong c\xE1ch B\u1EAFc \xC2u k\u1EBFt h\u1EE3p c\xE0nh rosemary, sung t\u01B0\u01A1i c\u1EAFt m\xFAi v\xE0 vi\u1EC1n v\xE0ng th\u1EF1c ph\u1EA9m."
    }
  ]).returning();
  const [req1] = await db.insert(cakeRequests).values([
    {
      designId: design1.id,
      customerName: "Ph\u1EA1m Minh Th\u01B0 (Demo)",
      customerPhone: "0909 123 456",
      title: "C\u1EA7n \u0111\u1EB7t b\xE1nh k\u1EF7 ni\u1EC7m 2 t\u1EA7ng \xEDt ng\u1ECDt giao Qu\u1EADn 1",
      eventDate: "2026-12-30",
      city: "TP. H\u1ED3 Ch\xED Minh",
      district: "Qu\u1EADn 1",
      servings: 25,
      budgetMinVnd: 12e5,
      budgetMaxVnd: 17e5,
      specificationsJson: JSON.stringify({
        shape: "round",
        tiers: 2,
        sponge: "Vanilla Bean",
        filling: "Salted Caramel & Fig",
        dietary: "\xCDt ng\u1ECDt, kh\xF4ng \u0111\u1EADu ph\u1ED9ng"
      }),
      status: "quoted"
    }
  ]).returning();
  await db.insert(cakeQuotations).values([
    {
      requestId: req1.id,
      organizationId: orgLaCrume.id,
      bakeryName: orgLaCrume.name,
      quotedPriceVnd: 145e4,
      depositPercent: 40,
      leadTimeHours: 36,
      notes: "Bao g\u1ED3m tr\u1EE5c ch\u1ED1ng t\u1EA7ng th\u1EF1c ph\u1EA9m, h\u1ED9p k\xEDnh cao c\u1EA5p v\xE0 xe giao l\u1EA1nh chuy\xEAn d\u1EE5ng khu v\u1EF1c Q1.",
      validUntil: "2026-12-28",
      status: "pending"
    },
    {
      requestId: req1.id,
      organizationId: orgSaigon.id,
      bakeryName: orgSaigon.name,
      quotedPriceVnd: 139e4,
      depositPercent: 30,
      leadTimeHours: 30,
      notes: "S\u1EED d\u1EE5ng kem b\u01A1 Ph\xE1p \xEDt \u0111\u01B0\u1EDDng, t\u1EB7ng k\xE8m b\u1ED9 n\u1EBFn \u0111\u1ED3ng v\xE0 thi\u1EC7p vi\u1EBFt tay.",
      validUntil: "2026-12-28",
      status: "pending"
    }
  ]);
  const insertedOrders = await db.insert(orders).values([
    {
      orderNumber: "BK-2026-9041",
      organizationId: orgSaigon.id,
      branchName: "Atelier L\xFD T\u1EF1 Tr\u1ECDng (Flagship)",
      customerName: "Nguy\u1EC5n H\u1EEFu T\xEDn (Demo)",
      customerPhone: "0912 345 678",
      channel: "marketplace",
      status: "completed",
      paymentStatus: "paid",
      paymentMethod: "qr_payos_demo",
      subtotalVnd: 461e3,
      discountVnd: 0,
      deliveryFeeVnd: 28e3,
      taxVnd: 36880,
      totalVnd: 525880,
      depositVnd: 0,
      paidVnd: 525880,
      fulfillmentType: "delivery",
      deliveryAddress: "125 Hai B\xE0 Tr\u01B0ng, Qu\u1EADn 1, TP.HCM",
      scheduledAt: "2026-12-25 08:30",
      isDemoPayment: true
    },
    {
      orderNumber: "BK-2026-9042",
      organizationId: orgLaCrume.id,
      branchName: "La Crume Th\u1EA3o \u0110i\u1EC1n",
      customerName: "L\xEA Ng\u1ECDc \xC1nh (Demo)",
      customerPhone: "0988 451 209",
      channel: "custom_cake",
      status: "in_production",
      paymentStatus: "deposit_paid",
      paymentMethod: "qr_payos_demo",
      subtotalVnd: 138e4,
      discountVnd: 0,
      deliveryFeeVnd: 45e3,
      taxVnd: 110400,
      totalVnd: 1535400,
      depositVnd: 614160,
      paidVnd: 614160,
      fulfillmentType: "delivery",
      deliveryAddress: "88 \u0110\u1ED3ng Kh\u1EDFi, Qu\u1EADn 1, TP.HCM",
      scheduledAt: "2026-12-26 16:00",
      notes: "B\xE1nh sinh nh\u1EADt 2 t\u1EA7ng, ghi ch\u1EEF Happy Birthday Minh Anh",
      isDemoPayment: true
    },
    {
      orderNumber: "BK-2026-9043",
      organizationId: orgSaigon.id,
      branchName: "Atelier L\xFD T\u1EF1 Tr\u1ECDng (Flagship)",
      customerName: "Kh\xE1ch qu\u1EA7y POS #14",
      customerPhone: "0900 000 014",
      channel: "pos",
      status: "completed",
      paymentStatus: "paid",
      paymentMethod: "cash",
      subtotalVnd: 231e3,
      discountVnd: 0,
      deliveryFeeVnd: 0,
      taxVnd: 18480,
      totalVnd: 249480,
      depositVnd: 0,
      paidVnd: 249480,
      fulfillmentType: "counter",
      scheduledAt: "2026-12-25 09:15",
      isDemoPayment: true
    },
    {
      orderNumber: "BK-2026-9044",
      organizationId: orgFactory.id,
      branchName: "\u0110\xE0 N\u1EB5ng Smart Bake Central",
      customerName: "ROAR Specialty Coffee Chain (Demo)",
      customerPhone: "0283 888 9999",
      channel: "wholesale",
      status: "confirmed",
      paymentStatus: "deposit_paid",
      paymentMethod: "bank_transfer",
      subtotalVnd: 72e5,
      discountVnd: 36e4,
      deliveryFeeVnd: 15e4,
      taxVnd: 547200,
      totalVnd: 7537200,
      depositVnd: 2261160,
      paidVnd: 2261160,
      fulfillmentType: "delivery",
      deliveryAddress: "Kho T\u1ED5ng ROAR Coffee, Qu\u1EADn 3, TP.HCM",
      scheduledAt: "2026-12-27 05:30",
      notes: "\u0110\u01A1n \u0111\u1ECBnh k\u1EF3 h\xE0ng tu\u1EA7n: 5 th\xF9ng croissant \u0111\xF4ng l\u1EA1nh OEM",
      isDemoPayment: true
    },
    {
      orderNumber: "BK-2026-9045",
      organizationId: orgSaigon.id,
      branchName: "Atelier L\xFD T\u1EF1 Tr\u1ECDng (Flagship)",
      customerName: "Tr\u1EA7n Kh\xE1nh Linh (Demo)",
      customerPhone: "0933 212 908",
      channel: "rescue",
      status: "ready_for_pickup",
      paymentStatus: "paid",
      paymentMethod: "qr_payos_demo",
      subtotalVnd: 129e3,
      discountVnd: 0,
      deliveryFeeVnd: 0,
      taxVnd: 10320,
      totalVnd: 139320,
      depositVnd: 0,
      paidVnd: 139320,
      fulfillmentType: "pickup",
      scheduledAt: "2026-12-25 19:00",
      notes: "T\xFAi gi\u1EA3i c\u1EE9u Fresh: 2 Croissant + 1 Sourdough",
      isDemoPayment: true
    }
  ]).returning();
  await db.insert(orderItems).values([
    { orderId: insertedOrders[0].id, productId: insertedProducts[1].id, productName: insertedProducts[1].name, quantity: 4, unitPriceVnd: 58e3, lineTotalVnd: 232e3 },
    { orderId: insertedOrders[0].id, productId: insertedProducts[2].id, productName: insertedProducts[2].name, quantity: 2, unitPriceVnd: 115e3, lineTotalVnd: 23e4 },
    { orderId: insertedOrders[1].id, productId: insertedProducts[0].id, productName: insertedProducts[0].name, quantity: 1, unitPriceVnd: 138e4, lineTotalVnd: 138e4 },
    { orderId: insertedOrders[2].id, productId: insertedProducts[1].id, productName: insertedProducts[1].name, quantity: 2, unitPriceVnd: 58e3, lineTotalVnd: 116e3 },
    { orderId: insertedOrders[2].id, productId: insertedProducts[2].id, productName: insertedProducts[2].name, quantity: 1, unitPriceVnd: 115e3, lineTotalVnd: 115e3 },
    { orderId: insertedOrders[3].id, productId: insertedProducts[7].id, productName: insertedProducts[7].name, quantity: 5, unitPriceVnd: 144e4, lineTotalVnd: 72e5 },
    { orderId: insertedOrders[4].id, productId: insertedProducts[1].id, productName: `${insertedProducts[1].name} (Rescue)`, quantity: 2, unitPriceVnd: 32e3, lineTotalVnd: 64e3 },
    { orderId: insertedOrders[4].id, productId: insertedProducts[2].id, productName: `${insertedProducts[2].name} (Rescue)`, quantity: 1, unitPriceVnd: 65e3, lineTotalVnd: 65e3 }
  ]);
  await db.insert(orderEvents).values([
    { orderId: insertedOrders[1].id, fromStatus: "pending_confirmation", toStatus: "awaiting_deposit", actorRole: "bakery_owner", note: "X\xE1c nh\u1EADn l\u1ECBch l\xF2 & thi\u1EBFt k\u1EBF 2 t\u1EA7ng" },
    { orderId: insertedOrders[1].id, fromStatus: "awaiting_deposit", toStatus: "confirmed", actorRole: "system", note: "\u0110\xE3 nh\u1EADn c\u1ECDc 40% (Demo Payment)" },
    { orderId: insertedOrders[1].id, fromStatus: "confirmed", toStatus: "in_production", actorRole: "production_manager", note: "Chuy\u1EC3n l\u1EC7nh s\u1EA3n xu\u1EA5t MO-2026-043" }
  ]);
  await db.insert(posShifts).values([
    {
      organizationId: orgSaigon.id,
      branchName: "Atelier L\xFD T\u1EF1 Tr\u1ECDng (Flagship)",
      cashierName: "L\xEA Thanh T\xE2m (Ca S\xE1ng)",
      openingCashVnd: 2e6,
      expectedCashVnd: 2249480,
      totalSalesVnd: 249480,
      orderCount: 1,
      status: "open"
    }
  ]);
  await db.insert(courses).values([
    {
      slug: "lamination-croissant-chuyen-sau",
      title: "K\u1EF9 Thu\u1EADt C\xE1n B\u1ED9t Ng\xE0n L\u1EDBp & Croissant B\u01A1 Ph\xE1p Chu\u1EA9n C\xF4ng Nghi\u1EC7p",
      instructorName: "Master Baker Jean-Luc Bernard (Demo)",
      level: "Intermediate",
      format: "workshop",
      city: "TP. H\u1ED3 Ch\xED Minh",
      durationHours: 16,
      priceVnd: 48e5,
      rating: 4.9,
      enrolledCount: 284,
      category: "Viennoiserie",
      syllabusJson: JSON.stringify(["Khoa h\u1ECDc gluten & nhi\u1EC7t \u0111\u1ED9 b\u01A1 AOP", "C\xE1n g\u1EADp 27 l\u1EDBp v\xE0 ki\u1EC3m so\xE1t \u0111\u1ED9 d\xE0y", "Qu\u1EA3n tr\u1ECB t\u1EE7 \u1EE7 & n\u01B0\u1EDBng l\xF2 \u0111\u1ED1i l\u01B0u"]),
      imageUrl: IMG_CROISSANT
    },
    {
      slug: "sourdough-tu-nhien-nhiet-doi",
      title: "L\xE0m Ch\u1EE7 Men C\xE1i Sourdough Trong Kh\xED H\u1EADu Nhi\u1EC7t \u0110\u1EDBi Vi\u1EC7t Nam",
      instructorName: "Chef Tr\u1EA7n Minh Qu\xE2n (Demo)",
      level: "Beginner",
      format: "online_course",
      city: "Online + Lab Q3",
      durationHours: 10,
      priceVnd: 165e4,
      rating: 4.9,
      enrolledCount: 612,
      category: "Sourdough",
      syllabusJson: JSON.stringify(["Nu\xF4i c\u1EA5y & ph\u1EE5c h\u1ED3i Levain", "Baker\u2019s Percentage & Hydration 75-82%", "K\u1EF9 thu\u1EADt r\u1EA1ch b\xE1nh & t\u1EA1o h\u01A1i n\u01B0\u1EDBc"]),
      imageUrl: IMG_SOURDOUGH
    },
    {
      slug: "quan-tri-gia-von-va-erp-tiem-banh",
      title: "Qu\u1EA3n Tr\u1ECB Gi\xE1 V\u1ED1n (COGS), \u0110\u1ECBnh Gi\xE1 & Chu\u1ED7i L\u1EA1nh Cho Ch\u1EE7 Ti\u1EC7m B\xE1nh",
      instructorName: "MBA Nguy\u1EC5n Ph\u01B0\u01A1ng Th\u1EA3o (Demo)",
      level: "Advanced",
      format: "online_course",
      city: "Online",
      durationHours: 8,
      priceVnd: 129e4,
      rating: 5,
      enrolledCount: 419,
      category: "Bakery Business",
      syllabusJson: JSON.stringify(["X\xE2y d\u1EF1ng BOM \u0111a c\u1EA5p & ki\u1EC3m so\xE1t hao h\u1EE5t", "Ph\xE2n bi\u1EC7t Markup v\xE0 Gross Margin", "T\u1ED1i \u01B0u t\u1ED3n kho FEFO & gi\u1EA3m h\u1EE7y h\xE0ng cu\u1ED1i ng\xE0y"]),
      imageUrl: IMG_KITCHEN
    }
  ]);
  await db.insert(communityPosts).values([
    {
      authorName: "Chef Tr\u1EA7n Minh Qu\xE2n",
      authorRole: "Pastry Chef",
      bakeryName: "Atelier S\xE0i G\xF2n Levain (Demo)",
      category: "recipe",
      title: "Chia s\u1EBB bi\u1EC3u \u0111\u1ED3 nhi\u1EC7t \u0111\u1ED9 \u1EE7 l\u1EA1nh 18 gi\u1EDD cho Country Sourdough \u0111\u1ED9 \u1EA9m 78%",
      body: "Khi nhi\u1EC7t \u0111\u1ED9 ph\xF2ng t\u1EA1i TP.HCM l\xEAn 31\xB0C, h\u1EA1 nhi\u1EC7t \u0111\u1ED9 n\u01B0\u1EDBc nh\xE0o xu\u1ED1ng 14\xB0C gi\xFAp duy tr\xEC DDT chu\u1EA9n 25\xB0C, v\u1ECF b\xE1nh n\u1ED5 tai \u0111\u1EB9p v\xE0 kh\xF4ng b\u1ECB chua g\u1EAFt.",
      likesCount: 148,
      commentsCount: 32,
      imageUrl: IMG_SOURDOUGH
    },
    {
      authorName: "Nguy\u1EC5n Th\u1EA3o Vy",
      authorRole: "Bakery Owner",
      bakeryName: "La Crume P\xE2tisserie (Demo)",
      category: "showcase",
      title: "Gi\u1EA3m 62% b\xE1nh t\u1ED3n cu\u1ED1i ng\xE0y nh\u1EDD t\xEDnh n\u0103ng BAKERA Fresh & \u0110\u1ECBnh gi\xE1 t\u1EF1 \u0111\u1ED9ng",
      body: "T\u1EEB khi m\u1EDF khung gi\u1EDD gi\u1EA3i c\u1EE9u b\xE1nh t\u1EEB 19h00 v\u1EDBi m\u1EE9c chi\u1EBFt kh\u1EA5u ki\u1EC3m so\xE1t, ti\u1EC7m v\u1EEBa thu h\u1ED3i \u0111\u01B0\u1EE3c 18 tri\u1EC7u VND/th\xE1ng v\u1EEBa thu h\xFAt th\xEAm nhi\u1EC1u kh\xE1ch m\u1EDBi quanh Th\u1EA3o \u0110i\u1EC1n.",
      likesCount: 215,
      commentsCount: 41,
      imageUrl: IMG_MOUSSE
    },
    {
      authorName: "Hi\u1EC7p H\u1ED9i Ngh\u1EC1 B\xE1nh BAKERA",
      authorRole: "Event Organizer",
      bakeryName: "BAKERA Culinary Academy",
      category: "competition",
      title: "Vietnam Artisan Croissant & Sourdough Championship 2027 \u2014 M\u1EDF c\u1ED5ng \u0111\u0103ng k\xFD",
      body: "Cu\u1ED9c thi d\xE0nh cho c\xE1c ngh\u1EC7 nh\xE2n b\xE1nh m\xEC v\xE0 b\xE1nh ng\u1ECDt chuy\xEAn nghi\u1EC7p tr\xEAn to\xE0n qu\u1ED1c. Ban gi\xE1m kh\u1EA3o qu\u1ED1c t\u1EBF ch\u1EA5m \u0111i\u1EC3m tr\u1EF1c ti\u1EBFp theo ti\xEAu chu\u1EA9n t\u1ED5 ong, h\u01B0\u01A1ng v\u1ECB v\xE0 \u0111\u1ED9 \u1ED5n \u0111\u1ECBnh m\u1EBB n\u01B0\u1EDBng.",
      likesCount: 310,
      commentsCount: 64,
      imageUrl: IMG_CROISSANT
    }
  ]);
  await db.insert(auditLogs).values([
    {
      organizationId: orgSaigon.id,
      actorUid: "system-seed",
      actorEmail: "system@bakera.vn",
      actorRole: "super_administrator",
      action: "DATABASE_SEED_INITIALIZED",
      resourceType: "ecosystem",
      resourceId: "v1.0",
      detailsJson: JSON.stringify({ organizations: insertedOrgs.length, products: insertedProducts.length })
    }
  ]);
}

// src/middleware/auth.ts
import { eq } from "drizzle-orm";

// src/lib/firebase-admin.ts
import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
var GOOGLE_CERTS_URL = "https://www.googleapis.com/robot/v1/metadata/x509/securetoken@system.gserviceaccount.com";
var cachedCerts = null;
var cachedCertsExpiresAt = 0;
function resolveFirebaseProjectId() {
  const fromEnv = process.env["FIREBASE_PROJECT_ID"] || process.env["VITE_FIREBASE_PROJECT_ID"] || process.env["GOOGLE_CLOUD_PROJECT"];
  if (fromEnv && fromEnv.trim()) {
    return fromEnv.trim();
  }
  const candidatePaths = [
    path.resolve(process.cwd(), "firebase-applet-config.json"),
    new URL("../../firebase-applet-config.json", import.meta.url),
    new URL("../firebase-applet-config.json", import.meta.url)
  ];
  for (const p of candidatePaths) {
    try {
      const raw = fs.readFileSync(p, "utf8");
      const parsed = JSON.parse(raw);
      if (parsed.projectId) {
        return parsed.projectId;
      }
    } catch {
    }
  }
  return void 0;
}
function base64UrlDecode(segment) {
  const normalized = segment.replace(/-/g, "+").replace(/_/g, "/");
  const padding = normalized.length % 4 === 0 ? "" : "=".repeat(4 - normalized.length % 4);
  return Buffer.from(normalized + padding, "base64");
}
async function fetchGoogleCertificates(forceRefresh = false) {
  const now = Date.now();
  if (!forceRefresh && cachedCerts && now < cachedCertsExpiresAt) {
    return cachedCerts;
  }
  const response = await fetch(GOOGLE_CERTS_URL, {
    headers: { Accept: "application/json" }
  });
  if (!response.ok) {
    throw new Error(`Failed to fetch Firebase public certificates (HTTP ${response.status}).`);
  }
  const certs = await response.json();
  const cacheControl = response.headers.get("cache-control") || "";
  const maxAgeMatch = cacheControl.match(/max-age=(\d+)/i);
  const maxAgeSec = maxAgeMatch ? Math.min(Math.max(Number(maxAgeMatch[1]), 60), 21600) : 3600;
  cachedCerts = certs;
  cachedCertsExpiresAt = now + maxAgeSec * 1e3;
  return certs;
}
async function verifyFirebaseIdToken(token, options) {
  if (!token || typeof token !== "string") {
    throw new Error("Firebase ID token is required.");
  }
  const parts = token.split(".");
  if (parts.length !== 3) {
    throw new Error("Invalid Firebase ID token structure.");
  }
  const [headerB64, payloadB64, signatureB64] = parts;
  let header;
  let payload;
  try {
    header = JSON.parse(base64UrlDecode(headerB64).toString("utf8"));
    payload = JSON.parse(base64UrlDecode(payloadB64).toString("utf8"));
  } catch {
    throw new Error("Malformed Firebase ID token encoding.");
  }
  if (header.alg !== "RS256") {
    throw new Error(`Unsupported JWT algorithm: ${String(header.alg)}`);
  }
  if (!header.kid || typeof header.kid !== "string") {
    throw new Error("Missing key ID (kid) in Firebase ID token header.");
  }
  const projectId = options?.projectIdOverride || resolveFirebaseProjectId();
  if (!projectId) {
    throw new Error("FIREBASE_PROJECT_ID is not configured.");
  }
  const nowSec = options?.nowEpochSec ?? Math.floor(Date.now() / 1e3);
  const exp = Number(payload["exp"]);
  const iat = Number(payload["iat"]);
  const sub = typeof payload["sub"] === "string" ? payload["sub"] : "";
  const iss = typeof payload["iss"] === "string" ? payload["iss"] : "";
  const aud = typeof payload["aud"] === "string" ? payload["aud"] : "";
  if (!Number.isFinite(exp) || exp <= nowSec) {
    throw new Error("Firebase ID token has expired.");
  }
  if (!Number.isFinite(iat) || iat > nowSec + 300) {
    throw new Error("Firebase ID token issued-at (iat) claim is invalid.");
  }
  if (aud !== projectId) {
    throw new Error("Firebase ID token audience (aud) does not match projectId.");
  }
  if (iss !== `https://securetoken.google.com/${projectId}`) {
    throw new Error("Firebase ID token issuer (iss) is invalid.");
  }
  if (!sub || sub.length > 128) {
    throw new Error("Firebase ID token subject (sub) is invalid.");
  }
  const certs = options?.certsOverride || await fetchGoogleCertificates(false);
  let pemCert = certs[header.kid];
  if (!pemCert && !options?.certsOverride) {
    const refreshed = await fetchGoogleCertificates(true);
    pemCert = refreshed[header.kid];
  }
  if (!pemCert) {
    throw new Error("Unable to match Firebase ID token kid to a valid Google certificate.");
  }
  const verifier = crypto.createVerify("RSA-SHA256");
  verifier.update(`${headerB64}.${payloadB64}`);
  verifier.end();
  const sigBuffer = base64UrlDecode(signatureB64);
  const isValid = verifier.verify(pemCert, sigBuffer);
  if (!isValid) {
    throw new Error("Firebase ID token cryptographic signature verification failed.");
  }
  return {
    ...payload,
    uid: sub,
    sub,
    aud,
    iss,
    exp,
    iat,
    email: typeof payload["email"] === "string" ? payload["email"] : void 0,
    email_verified: Boolean(payload["email_verified"]),
    name: typeof payload["name"] === "string" ? payload["name"] : void 0,
    picture: typeof payload["picture"] === "string" ? payload["picture"] : void 0
  };
}
var adminAuth = {
  verifyIdToken: (token, _checkRevoked) => verifyFirebaseIdToken(token)
};

// src/domain/roles.ts
var BAKERA_ROLES = [
  { id: "guest", index: 1, labelVi: "Kh\xE1ch v\xE3ng lai", labelEn: "Guest", workspace: "public", permissions: ["marketplace:browse"] },
  { id: "consumer", index: 2, labelVi: "Kh\xE1ch h\xE0ng", labelEn: "Consumer", workspace: "account", permissions: ["marketplace:browse", "orders:create"] },
  { id: "home_baker", index: 3, labelVi: "Th\u1EE3 b\xE1nh t\u1EA1i gia", labelEn: "Home Baker", workspace: "business", permissions: ["marketplace:browse", "orders:create", "orders:manage", "recipes:view", "recipes:edit", "inventory:view", "inventory:adjust"] },
  { id: "bakery_owner", index: 4, labelVi: "Ch\u1EE7 ti\u1EC7m b\xE1nh", labelEn: "Bakery Owner", workspace: "business", permissions: ["marketplace:browse", "orders:create", "orders:manage", "pos:operate", "pos:refund", "production:view", "production:schedule", "recipes:view", "recipes:edit", "inventory:view", "inventory:adjust", "procurement:manage", "quality:inspect", "quality:recall", "finance:view", "finance:export", "crm:manage", "b2b:quote"] },
  { id: "branch_manager", index: 5, labelVi: "Qu\u1EA3n l\xFD chi nh\xE1nh", labelEn: "Branch Manager", workspace: "business", permissions: ["marketplace:browse", "orders:manage", "pos:operate", "pos:refund", "production:view", "inventory:view", "inventory:adjust", "quality:inspect", "finance:view", "crm:manage"] },
  { id: "cashier", index: 6, labelVi: "Thu ng\xE2n POS", labelEn: "Cashier", workspace: "business", permissions: ["pos:operate", "orders:create"] },
  { id: "sales_staff", index: 7, labelVi: "Nh\xE2n vi\xEAn b\xE1n h\xE0ng", labelEn: "Sales Staff", workspace: "business", permissions: ["marketplace:browse", "orders:create", "orders:manage", "crm:manage", "b2b:quote"] },
  { id: "production_manager", index: 8, labelVi: "Qu\u1EA3n l\xFD s\u1EA3n xu\u1EA5t", labelEn: "Production Manager", workspace: "business", permissions: ["production:view", "production:schedule", "recipes:view", "recipes:edit", "inventory:view", "quality:inspect"] },
  { id: "baker", index: 9, labelVi: "Th\u1EE3 l\xE0m b\xE1nh m\xEC", labelEn: "Baker", workspace: "business", permissions: ["production:view", "recipes:view", "inventory:view"] },
  { id: "pastry_chef", index: 10, labelVi: "B\u1EBFp tr\u01B0\u1EDFng b\xE1nh ng\u1ECDt", labelEn: "Pastry Chef", workspace: "business", permissions: ["production:view", "production:schedule", "recipes:view", "recipes:edit", "quality:inspect"] },
  { id: "quality_controller", index: 11, labelVi: "Ki\u1EC3m so\xE1t ch\u1EA5t l\u01B0\u1EE3ng (QC)", labelEn: "Quality Controller", workspace: "business", permissions: ["production:view", "inventory:view", "quality:inspect", "quality:recall"] },
  { id: "warehouse_staff", index: 12, labelVi: "Nh\xE2n vi\xEAn kho", labelEn: "Warehouse Staff", workspace: "business", permissions: ["inventory:view", "inventory:adjust"] },
  { id: "procurement_manager", index: 13, labelVi: "Qu\u1EA3n l\xFD thu mua", labelEn: "Procurement Manager", workspace: "business", permissions: ["inventory:view", "procurement:manage", "b2b:quote"] },
  { id: "accountant", index: 14, labelVi: "K\u1EBF to\xE1n", labelEn: "Accountant", workspace: "business", permissions: ["finance:view", "finance:export", "orders:manage"] },
  { id: "supplier", index: 15, labelVi: "Nh\xE0 cung c\u1EA5p nguy\xEAn li\u1EC7u", labelEn: "Supplier", workspace: "business", permissions: ["marketplace:browse", "b2b:quote", "orders:manage", "inventory:view", "inventory:adjust"] },
  { id: "equipment_vendor", index: 16, labelVi: "Nh\xE0 cung c\u1EA5p m\xE1y m\xF3c", labelEn: "Equipment Vendor", workspace: "business", permissions: ["marketplace:browse", "b2b:quote", "orders:manage"] },
  { id: "distributor", index: 17, labelVi: "Nh\xE0 ph\xE2n ph\u1ED1i", labelEn: "Distributor", workspace: "business", permissions: ["marketplace:browse", "b2b:quote", "orders:manage", "inventory:view"] },
  { id: "wholesale_buyer", index: 18, labelVi: "Kh\xE1ch mua s\u1EC9 B2B", labelEn: "Wholesale Buyer", workspace: "account", permissions: ["marketplace:browse", "orders:create", "b2b:quote"] },
  { id: "restaurant_partner", index: 19, labelVi: "\u0110\u1ED1i t\xE1c nh\xE0 h\xE0ng", labelEn: "Restaurant Partner", workspace: "account", permissions: ["marketplace:browse", "orders:create", "b2b:quote"] },
  { id: "coffee_shop_partner", index: 20, labelVi: "\u0110\u1ED1i t\xE1c qu\xE1n c\xE0 ph\xEA", labelEn: "Coffee Shop Partner", workspace: "account", permissions: ["marketplace:browse", "orders:create", "b2b:quote"] },
  { id: "hotel_partner", index: 21, labelVi: "\u0110\u1ED1i t\xE1c kh\xE1ch s\u1EA1n", labelEn: "Hotel Partner", workspace: "account", permissions: ["marketplace:browse", "orders:create", "b2b:quote"] },
  { id: "event_organizer", index: 22, labelVi: "\u0110\u01A1n v\u1ECB t\u1ED5 ch\u1EE9c s\u1EF1 ki\u1EC7n", labelEn: "Event Organizer", workspace: "account", permissions: ["marketplace:browse", "orders:create", "b2b:quote"] },
  { id: "instructor", index: 23, labelVi: "Gi\u1EA3ng vi\xEAn Academy", labelEn: "Instructor", workspace: "business", permissions: ["marketplace:browse", "academy:teach", "recipes:view", "recipes:edit"] },
  { id: "student", index: 24, labelVi: "H\u1ECDc vi\xEAn", labelEn: "Student", workspace: "account", permissions: ["marketplace:browse", "orders:create"] },
  { id: "delivery_partner", index: 25, labelVi: "\u0110\u1ED1i t\xE1c giao h\xE0ng", labelEn: "Delivery Partner", workspace: "business", permissions: ["orders:manage"] },
  { id: "franchise_owner", index: 26, labelVi: "Ch\u1EE7 nh\u01B0\u1EE3ng quy\u1EC1n", labelEn: "Franchise Owner", workspace: "business", permissions: ["orders:manage", "pos:operate", "production:view", "inventory:view", "finance:view", "quality:inspect"] },
  { id: "enterprise_manager", index: 27, labelVi: "Gi\xE1m \u0111\u1ED1c chu\u1ED7i / Doanh nghi\u1EC7p", labelEn: "Enterprise Manager", workspace: "business", permissions: ["marketplace:browse", "orders:manage", "pos:operate", "pos:refund", "production:view", "production:schedule", "recipes:view", "recipes:edit", "inventory:view", "inventory:adjust", "procurement:manage", "quality:inspect", "quality:recall", "finance:view", "finance:export", "crm:manage", "b2b:quote"] },
  { id: "customer_support", index: 28, labelVi: "Ch\u0103m s\xF3c kh\xE1ch h\xE0ng", labelEn: "Customer Support", workspace: "admin", permissions: ["orders:manage", "crm:manage"] },
  { id: "platform_administrator", index: 29, labelVi: "Qu\u1EA3n tr\u1ECB n\u1EC1n t\u1EA3ng", labelEn: "Platform Administrator", workspace: "admin", permissions: ["marketplace:browse", "orders:manage", "quality:recall", "finance:view", "admin:platform", "admin:audit"] },
  { id: "super_administrator", index: 30, labelVi: "Si\xEAu qu\u1EA3n tr\u1ECB vi\xEAn", labelEn: "Super Administrator", workspace: "admin", permissions: ["marketplace:browse", "orders:create", "orders:manage", "pos:operate", "pos:refund", "production:view", "production:schedule", "recipes:view", "recipes:edit", "inventory:view", "inventory:adjust", "procurement:manage", "quality:inspect", "quality:recall", "finance:view", "finance:export", "crm:manage", "b2b:quote", "academy:teach", "admin:platform", "admin:audit"] }
];
var ROLE_MAP = Object.fromEntries(
  BAKERA_ROLES.map((r) => [r.id, r])
);
function hasPermission(roleId, permission) {
  if (!roleId) return false;
  const def = ROLE_MAP[roleId];
  if (!def) return false;
  return def.permissions.includes(permission);
}

// src/middleware/auth.ts
var PRIVILEGED_PLATFORM_EMAILS = new Set(
  (process.env["PLATFORM_ADMIN_EMAILS"] || "taminhnghia.com@gmail.com").split(",").map((e) => e.trim().toLowerCase()).filter(Boolean)
);
function isDemoModeEnabled() {
  return process.env["NODE_ENV"] !== "production" && process.env["DEMO_MODE"] === "true";
}
function isValidRoleId(role) {
  return BAKERA_ROLES.some((r) => r.id === role);
}
function isPlatformAdminRole(role) {
  return role === "super_administrator" || role === "platform_administrator";
}
function canAssignOwnRole(requestedRole, memberships, isPlatformAdmin) {
  if (isPlatformAdmin) return true;
  if (requestedRole === "consumer" || requestedRole === "student") return true;
  return memberships.some((m) => m.status === "active" && m.role === requestedRole);
}
async function hydrateUserContext(req) {
  if (!req.user) {
    req.activeRole = "guest";
    req.activeOrgId = null;
    req.memberships = [];
    return;
  }
  const uid = req.user.uid;
  const email = (req.user.email || "member@bakera.vn").toLowerCase();
  const fullName = req.user.name || email.split("@")[0];
  const isBootstrapAdmin = PRIVILEGED_PLATFORM_EMAILS.has(email);
  const initialRole = isBootstrapAdmin ? "super_administrator" : "consumer";
  const [dbUser] = await db.insert(users).values({
    uid,
    email,
    fullName,
    activeRole: initialRole,
    activeOrgId: isBootstrapAdmin ? 1 : null
  }).onConflictDoUpdate({
    target: users.uid,
    set: {
      email,
      updatedAt: /* @__PURE__ */ new Date()
    }
  }).returning();
  const memberRows = await db.select().from(organizationMembers).where(eq(organizationMembers.userId, dbUser.id));
  const memberships = memberRows.filter((m) => m.status === "active" && isValidRoleId(m.role)).map((m) => ({
    organizationId: m.organizationId,
    role: m.role,
    branchName: m.branchName,
    status: m.status
  }));
  if (isBootstrapAdmin && memberships.length === 0) {
    memberships.push({
      organizationId: 1,
      role: "super_administrator",
      branchName: "Flagship",
      status: "active"
    });
  }
  req.dbUserId = dbUser.id;
  req.memberships = memberships;
  const storedRole = isValidRoleId(dbUser.activeRole) ? dbUser.activeRole : "consumer";
  if (isBootstrapAdmin) {
    req.activeRole = storedRole;
  } else if (canAssignOwnRole(storedRole, memberships, false)) {
    req.activeRole = storedRole;
  } else {
    req.activeRole = memberships[0]?.role ?? "consumer";
  }
  req.activeOrgId = dbUser.activeOrgId && (isPlatformAdminRole(req.activeRole) || memberships.some((m) => m.organizationId === dbUser.activeOrgId)) ? dbUser.activeOrgId : memberships[0]?.organizationId ?? null;
}
var optionalAuth = async (req, _res, next) => {
  const authHeader = req.headers.authorization;
  if (authHeader && authHeader.startsWith("Bearer ")) {
    const token = authHeader.slice("Bearer ".length).trim();
    if (token) {
      try {
        req.user = await adminAuth.verifyIdToken(token);
        await hydrateUserContext(req);
      } catch {
        req.user = void 0;
        req.activeRole = "guest";
        req.memberships = [];
      }
    }
  } else {
    req.activeRole = "guest";
    req.activeOrgId = null;
    req.memberships = [];
  }
  const demoRoleHeader = req.headers["x-bakera-demo-role"];
  if (isDemoModeEnabled() && typeof demoRoleHeader === "string" && isValidRoleId(demoRoleHeader)) {
    req.activeRole = demoRoleHeader;
    req.isDemoSession = true;
    if (!req.activeOrgId) req.activeOrgId = 1;
    if (!req.memberships || req.memberships.length === 0) {
      req.memberships = [{ organizationId: 1, role: demoRoleHeader, branchName: "Flagship", status: "active" }];
    }
  }
  next();
};
var requireAuth = async (req, res, next) => {
  const authHeader = req.headers.authorization;
  if (authHeader && authHeader.startsWith("Bearer ")) {
    const token = authHeader.slice("Bearer ".length).trim();
    if (!token) {
      res.status(401).json({ error: "Unauthorized: Empty bearer token." });
      return;
    }
    try {
      req.user = await adminAuth.verifyIdToken(token);
      await hydrateUserContext(req);
      const demoRoleHeader = req.headers["x-bakera-demo-role"];
      if (isDemoModeEnabled() && typeof demoRoleHeader === "string" && isValidRoleId(demoRoleHeader)) {
        req.activeRole = demoRoleHeader;
        req.isDemoSession = true;
      }
      next();
      return;
    } catch (error) {
      console.error("Error verifying Firebase ID token:", error);
      res.status(401).json({ error: "Unauthorized: Invalid or expired session token." });
      return;
    }
  }
  if (isDemoModeEnabled()) {
    const demoRoleHeader = req.headers["x-bakera-demo-role"];
    if (typeof demoRoleHeader === "string" && isValidRoleId(demoRoleHeader)) {
      req.activeRole = demoRoleHeader;
      req.activeOrgId = 1;
      req.memberships = [{ organizationId: 1, role: demoRoleHeader, branchName: "Flagship", status: "active" }];
      req.isDemoSession = true;
      next();
      return;
    }
  }
  res.status(401).json({
    error: "Unauthorized: Authentication is required to access this resource.",
    code: "AUTH_REQUIRED"
  });
};
function requirePermission(permission) {
  return (req, res, next) => {
    const role = req.activeRole || "guest";
    if (!hasPermission(role, permission)) {
      res.status(403).json({
        error: `Forbidden: Role "${role}" does not hold permission "${permission}".`,
        code: "PERMISSION_DENIED"
      });
      return;
    }
    next();
  };
}
function requireOrganizationMembership(orgIdResolver) {
  return (req, res, next) => {
    if (isPlatformAdminRole(req.activeRole)) {
      next();
      return;
    }
    const rawOrgId = orgIdResolver ? orgIdResolver(req) : Number(req.body?.organizationId || req.query?.organizationId || req.params?.organizationId || req.activeOrgId || 0);
    const memberships = req.memberships || [];
    if (memberships.length === 0) {
      res.status(403).json({
        error: "Forbidden: Active organization membership is required.",
        code: "ORG_MEMBERSHIP_REQUIRED"
      });
      return;
    }
    if (rawOrgId && !memberships.some((m) => m.organizationId === rawOrgId)) {
      res.status(403).json({
        error: "Forbidden: Cross-tenant organization access is denied.",
        code: "CROSS_TENANT_DENIED"
      });
      return;
    }
    next();
  };
}
function requireBranchAccess(branchResolver) {
  return (req, res, next) => {
    if (isPlatformAdminRole(req.activeRole) || req.activeRole === "bakery_owner" || req.activeRole === "enterprise_manager" || req.activeRole === "franchise_owner") {
      next();
      return;
    }
    const requestedBranch = branchResolver ? branchResolver(req) : String(req.body?.branchName || req.query?.branchName || "").trim();
    if (!requestedBranch) {
      next();
      return;
    }
    const memberships = req.memberships || [];
    const allowed = memberships.some(
      (m) => m.branchName === "*" || m.branchName.toLowerCase() === requestedBranch.toLowerCase()
    );
    if (!allowed) {
      res.status(403).json({
        error: `Forbidden: Access denied for branch "${requestedBranch}".`,
        code: "BRANCH_ACCESS_DENIED"
      });
      return;
    }
    next();
  };
}
function canAccessOrganizationResource(req, resourceOrgId) {
  if (isPlatformAdminRole(req.activeRole)) return true;
  return (req.memberships || []).some((m) => m.organizationId === resourceOrgId);
}
function getAllowedOrganizationIds(req) {
  if (isPlatformAdminRole(req.activeRole)) return "all";
  return (req.memberships || []).map((m) => m.organizationId);
}

// src/domain/i18n.ts
var SUPPORTED_LOCALES = ["vi", "en", "zh-CN", "ja", "ko", "es"];

// src/server/gemini.ts
import { GoogleGenAI } from "@google/genai";
var cachedClient = null;
function getGeminiClient() {
  const apiKey = process.env["GEMINI_API_KEY"];
  if (!apiKey || apiKey === "MY_GEMINI_API_KEY") {
    return null;
  }
  if (!cachedClient) {
    cachedClient = new GoogleGenAI({
      apiKey,
      httpOptions: { headers: { "User-Agent": "aistudio-build" } }
    });
  }
  return cachedClient;
}
async function generateCakeConceptWithGemini(params) {
  const ai = getGeminiClient();
  const prompt = `B\u1EA1n l\xE0 chuy\xEAn gia thi\u1EBFt k\u1EBF b\xE1nh kem cao c\u1EA5p c\u1EE7a h\u1EC7 sinh th\xE1i BAKERA. H\xE3y t\u1EA1o m\u1ED9t m\xF4 t\u1EA3 \xFD t\u01B0\u1EDFng b\xE1nh kem (Concept Illustration Note) s\xFAc t\xEDch trong 4-5 c\xE2u theo ng\xF4n ng\u1EEF "${params.locale}" d\u1EF1a tr\xEAn c\u1EA5u h\xECnh sau:
- H\xECnh d\xE1ng: ${params.shape}, \u0111\u01B0\u1EDDng k\xEDnh \u0111\xE1y ${params.sizeCm}cm, ${params.tiers} t\u1EA7ng
- C\u1ED1t b\xE1nh: ${params.sponge}
- Nh\xE2n b\xE1nh: ${params.filling}
- Ph\u1EE7 kem: ${params.frosting}
- Trang tr\xED: ${params.decoration}
- L\u01B0u \xFD dinh d\u01B0\u1EE1ng/d\u1ECB \u1EE9ng: ${params.dietaryNotes || "Ti\xEAu chu\u1EA9n"}
- D\xF2ng ch\u1EEF: ${params.inscription || "Kh\xF4ng ghi ch\u1EEF"}

B\u1EAFt bu\u1ED9c n\xEAu r\xF5: \u0111\xE2y l\xE0 \xFD t\u01B0\u1EDFng minh h\u1ECDa (concept illustration), c\u1EA7n ti\u1EC7m b\xE1nh x\xE1c nh\u1EADn t\xEDnh kh\u1EA3 thi k\u1EF9 thu\u1EADt v\xE0 l\u1ECBch l\xF2 tr\u01B0\u1EDBc khi s\u1EA3n xu\u1EA5t.`;
  if (!ai) {
    return {
      source: "rule_assistant",
      text: `[Tr\u1EE3 l\xFD Quy t\u1EAFc BAKERA \u2014 Kh\xF4ng k\u1EBFt n\u1ED1i AI] \xDD t\u01B0\u1EDFng minh h\u1ECDa: B\xE1nh ${params.tiers} t\u1EA7ng d\xE1ng ${params.shape} (${params.sizeCm}cm), k\u1EBFt h\u1EE3p c\u1ED1t ${params.sponge} c\xF9ng nh\xE2n ${params.filling} v\xE0 l\u1EDBp ph\u1EE7 ${params.frosting} phong c\xE1ch ${params.decoration}. L\u01B0u \xFD: \u0110\xE2y l\xE0 m\xF4 t\u1EA3 minh h\u1ECDa mang t\xEDnh tham kh\u1EA3o v\xE0 c\u1EA7n ti\u1EC7m b\xE1nh x\xE1c nh\u1EADn k\u1EF9 thu\u1EADt tr\u01B0\u1EDBc khi s\u1EA3n xu\u1EA5t.`
    };
  }
  const interaction = await ai.interactions.create({
    model: "gemini-helium",
    input: prompt,
    system_instruction: "You are an artisan pastry design consultant for BAKERA. Provide concise, realistic, bakery-feasible styling and flavor pairing notes. Never guarantee physical reproducibility without bakery approval.",
    generation_config: { thinking_level: "low" },
    store: false
  });
  return {
    source: "gemini",
    text: interaction.output_text?.trim() || "\xDD t\u01B0\u1EDFng minh h\u1ECDa \u0111\xE3 \u0111\u01B0\u1EE3c kh\u1EDFi t\u1EA1o. Vui l\xF2ng g\u1EEDi y\xEAu c\u1EA7u b\xE1o gi\xE1 \u0111\u1EC3 ti\u1EC7m b\xE1nh x\xE1c nh\u1EADn kh\u1EA3 n\u0103ng t\xE1i t\u1EA1o th\u1EF1c t\u1EBF."
  };
}
async function runBakeraCopilot(params) {
  const ai = getGeminiClient();
  const ctx = params.liveContext;
  if (!ai) {
    const bullets = [
      `Doanh thu th\u1EF1c t\u1EBF ghi nh\u1EADn tr\xEAn c\u01A1 s\u1EDF d\u1EEF li\u1EC7u: ${ctx.totalRevenueVnd.toLocaleString("vi-VN")} \u20AB tr\xEAn ${ctx.orderCount} \u0111\u01A1n h\xE0ng.`,
      `\u0110\u01A1n ch\u1EDD x\u1EED l\xFD/s\u1EA3n xu\u1EA5t: ${ctx.pendingOrders} \u0111\u01A1n; L\u1EC7nh s\u1EA3n xu\u1EA5t \u0111ang ch\u1EA1y: ${ctx.activeProductionOrders}.`,
      `C\u1EA3nh b\xE1o t\u1ED3n kho d\u01B0\u1EDBi m\u1EE9c \u0111\u1EB7t l\u1EA1i: ${ctx.lowStockCount} l\xF4; L\xF4 c\u1EADn h\u1EA1n c\u1EA7n \u01B0u ti\xEAn FEFO: ${ctx.expiringSoonCount}.`,
      `Bi\xEAn l\u1EE3i nhu\u1EADn g\u1ED9p b\xECnh qu\xE2n c\xF4ng th\u1EE9c: ${ctx.avgGrossMarginPct}%.`
    ];
    return {
      source: "rule_assistant",
      answer: `[Ch\u1EBF \u0111\u1ED9 Tr\u1EE3 l\xFD Quy t\u1EAFc BAKERA]
${bullets.join("\n")}

Khuy\u1EBFn ngh\u1ECB h\xE0nh \u0111\u1ED9ng: \u01AFu ti\xEAn s\u1EED d\u1EE5ng l\xF4 nguy\xEAn li\u1EC7u c\u1EADn h\u1EA1n theo FEFO v\xE0 ki\u1EC3m tra c\xF4ng su\u1EA5t l\xF2 tr\u01B0\u1EDBc khi nh\u1EADn th\xEAm \u0111\u01A1n b\xE1nh nhi\u1EC1u t\u1EA7ng. M\u1ECDi thay \u0111\u1ED5i d\u1EEF li\u1EC7u t\xE0i ch\xEDnh/s\u1EA3n xu\u1EA5t \u0111\u1EC1u y\xEAu c\u1EA7u x\xE1c nh\u1EADn th\u1EE7 c\xF4ng t\u1EEB ng\u01B0\u1EDDi c\xF3 th\u1EA9m quy\u1EC1n.`
    };
  }
  const interaction = await ai.interactions.create({
    model: "gemini-helium",
    input: `D\u1EEF li\u1EC7u v\u1EADn h\xE0nh th\u1EF1c t\u1EBF hi\u1EC7n t\u1EA1i t\u1EEB PostgreSQL:
- T\u1ED5ng doanh thu: ${ctx.totalRevenueVnd.toLocaleString("vi-VN")} VND (${ctx.orderCount} \u0111\u01A1n)
- \u0110\u01A1n ch\u01B0a ho\xE0n t\u1EA5t: ${ctx.pendingOrders}
- L\u1EC7nh s\u1EA3n xu\u1EA5t \u0111ang ho\u1EA1t \u0111\u1ED9ng: ${ctx.activeProductionOrders}
- S\u1ED1 l\xF4 t\u1ED3n kho d\u01B0\u1EDBi m\u1EE9c t\xE1i \u0111\u1EB7t h\xE0ng: ${ctx.lowStockCount}
- S\u1ED1 l\xF4 s\u1EAFp h\u1EBFt h\u1EA1n (FEFO): ${ctx.expiringSoonCount}
- Bi\xEAn l\u1EE3i nhu\u1EADn g\u1ED9p trung b\xECnh c\xF4ng th\u1EE9c: ${ctx.avgGrossMarginPct}%

C\xE2u h\u1ECFi c\u1EE7a ng\u01B0\u1EDDi qu\u1EA3n l\xFD (${params.locale}): ${params.question}`,
    system_instruction: "You are BAKERA AI, a precise bakery ERP and manufacturing copilot. Answer concisely using ONLY the live database metrics provided. Never fabricate statistics or financial figures. Clearly state uncertainty and remind the user that any operational or financial modifications require human authorization.",
    generation_config: { thinking_level: "low" },
    store: false
  });
  return {
    source: "gemini",
    answer: interaction.output_text?.trim() || "Kh\xF4ng nh\u1EADn \u0111\u01B0\u1EE3c ph\u1EA3n h\u1ED3i t\u1EEB h\u1EC7 th\u1ED1ng ph\xE2n t\xEDch. Vui l\xF2ng th\u1EED l\u1EA1i."
  };
}

// src/server/payos.ts
import crypto2 from "crypto";
function getPayosConfigStatus() {
  const missing = [];
  if (!process.env["PAYOS_CLIENT_ID"]) missing.push("PAYOS_CLIENT_ID");
  if (!process.env["PAYOS_API_KEY"]) missing.push("PAYOS_API_KEY");
  if (!process.env["PAYOS_CHECKSUM_KEY"]) missing.push("PAYOS_CHECKSUM_KEY");
  const configured = missing.length === 0;
  const liveEnabled = configured && process.env["PAYOS_LIVE_ENABLED"] === "true" && process.env["DEMO_MODE"] !== "true";
  return {
    configured,
    liveEnabled,
    mode: liveEnabled ? "live_payos" : "demo_mode",
    missingEnvVars: missing
  };
}
function computePayosSignature(data, checksumKey) {
  const sortedKeys = Object.keys(data).sort();
  const canonical = sortedKeys.map((key) => {
    const val = data[key];
    if (val === null || val === void 0 || val === "null" || val === "undefined") {
      return `${key}=`;
    }
    if (typeof val === "object") {
      return `${key}=${JSON.stringify(val)}`;
    }
    return `${key}=${String(val)}`;
  }).join("&");
  return crypto2.createHmac("sha256", checksumKey).update(canonical).digest("hex");
}
function verifyPayosWebhookSignature(payloadData, providedSignature, checksumKey = process.env["PAYOS_CHECKSUM_KEY"] || "") {
  if (!checksumKey || !providedSignature) return false;
  const expected = computePayosSignature(payloadData, checksumKey);
  const a = Buffer.from(expected, "utf8");
  const b = Buffer.from(providedSignature.trim().toLowerCase(), "utf8");
  if (a.length !== b.length) return false;
  return crypto2.timingSafeEqual(a, b);
}
async function createPayosPaymentLink(input) {
  const status = getPayosConfigStatus();
  if (!status.liveEnabled) {
    return {
      mode: "demo_mode",
      orderCode: input.orderCode,
      checkoutUrl: `${input.returnUrl}?demoPayment=1&order=${encodeURIComponent(input.orderNumber)}`,
      qrCode: `BAKERA-DEMO-VIETQR|${input.orderNumber}|${input.amountVnd}VND`,
      status: "DEMO_SIMULATED",
      note: "Demo mode payment preview \u2014 no live financial transaction was initiated. Configure PAYOS_* secrets and PAYOS_LIVE_ENABLED=true to activate commercial PayOS billing."
    };
  }
  const checksumKey = process.env["PAYOS_CHECKSUM_KEY"];
  const signaturePayload = {
    amount: Math.round(input.amountVnd),
    cancelUrl: input.cancelUrl,
    description: input.description.slice(0, 25),
    orderCode: input.orderCode,
    returnUrl: input.returnUrl
  };
  const signature = computePayosSignature(signaturePayload, checksumKey);
  const response = await fetch("https://api-merchant.payos.vn/v2/payment-requests", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-client-id": process.env["PAYOS_CLIENT_ID"],
      "x-api-key": process.env["PAYOS_API_KEY"]
    },
    body: JSON.stringify({
      ...signaturePayload,
      buyerName: input.buyerName,
      buyerEmail: input.buyerEmail,
      signature
    })
  });
  if (!response.ok) {
    const errText = await response.text();
    throw new Error(`PayOS payment request failed (${response.status}): ${errText.slice(0, 200)}`);
  }
  const json = await response.json();
  return {
    mode: "live_payos",
    orderCode: input.orderCode,
    checkoutUrl: json.data?.checkoutUrl || input.returnUrl,
    qrCode: json.data?.qrCode || "",
    status: "PENDING",
    note: "Live PayOS VietQR payment link created."
  };
}

// src/server/email.ts
var notificationHistory = [];
var TEMPLATE_SUBJECTS = {
  registration_verification: {
    vi: "BAKERA \u2014 X\xE1c minh \u0111\u1ECBa ch\u1EC9 email t\xE0i kho\u1EA3n c\u1EE7a b\u1EA1n",
    en: "BAKERA \u2014 Verify your account email address",
    "zh-CN": "BAKERA \u2014 \u9A8C\u8BC1\u60A8\u7684\u8D26\u6237\u90AE\u7BB1",
    ja: "BAKERA \u2014 \u30E1\u30FC\u30EB\u30A2\u30C9\u30EC\u30B9\u306E\u78BA\u8A8D",
    ko: "BAKERA \u2014 \uC774\uBA54\uC77C \uC8FC\uC18C \uC778\uC99D \uC548\uB0B4",
    es: "BAKERA \u2014 Verifica tu direcci\xF3n de correo electr\xF3nico"
  },
  password_recovery: {
    vi: "BAKERA \u2014 H\u01B0\u1EDBng d\u1EABn \u0111\u1EB7t l\u1EA1i m\u1EADt kh\u1EA9u",
    en: "BAKERA \u2014 Password recovery instructions",
    "zh-CN": "BAKERA \u2014 \u5BC6\u7801\u91CD\u7F6E\u8BF4\u660E",
    ja: "BAKERA \u2014 \u30D1\u30B9\u30EF\u30FC\u30C9\u518D\u8A2D\u5B9A\u306E\u3054\u6848\u5185",
    ko: "BAKERA \u2014 \uBE44\uBC00\uBC88\uD638 \uC7AC\uC124\uC815 \uC548\uB0B4",
    es: "BAKERA \u2014 Instrucciones para restablecer tu contrase\xF1a"
  },
  order_confirmation: {
    vi: "BAKERA \u2014 X\xE1c nh\u1EADn \u0111\u01A1n h\xE0ng b\xE1nh c\u1EE7a b\u1EA1n",
    en: "BAKERA \u2014 Your bakery order is confirmed",
    "zh-CN": "BAKERA \u2014 \u60A8\u7684\u70D8\u7119\u8BA2\u5355\u5DF2\u786E\u8BA4",
    ja: "BAKERA \u2014 \u3054\u6CE8\u6587\u304C\u78BA\u5B9A\u3057\u307E\u3057\u305F",
    ko: "BAKERA \u2014 \uBCA0\uC774\uCEE4\uB9AC \uC8FC\uBB38\uC774 \uD655\uC815\uB418\uC5C8\uC2B5\uB2C8\uB2E4",
    es: "BAKERA \u2014 Tu pedido de panader\xEDa ha sido confirmado"
  },
  cake_quotation: {
    vi: "BAKERA \u2014 B\u1EA1n nh\u1EADn \u0111\u01B0\u1EE3c b\xE1o gi\xE1 thi\u1EBFt k\u1EBF b\xE1nh m\u1EDBi",
    en: "BAKERA \u2014 You received a new custom cake quotation",
    "zh-CN": "BAKERA \u2014 \u60A8\u6536\u5230\u4E00\u4EFD\u65B0\u7684\u5B9A\u5236\u86CB\u7CD5\u62A5\u4EF7",
    ja: "BAKERA \u2014 \u30AB\u30B9\u30BF\u30E0\u30B1\u30FC\u30AD\u306E\u65B0\u3057\u3044\u898B\u7A4D\u3082\u308A\u304C\u5C4A\u304D\u307E\u3057\u305F",
    ko: "BAKERA \u2014 \uC0C8\uB85C\uC6B4 \uB9DE\uCDA4 \uCF00\uC774\uD06C \uACAC\uC801\uC774 \uB3C4\uCC29\uD588\uC2B5\uB2C8\uB2E4",
    es: "BAKERA \u2014 Has recibido una nueva cotizaci\xF3n de pastel personalizado"
  },
  deposit_received: {
    vi: "BAKERA \u2014 \u0110\xE3 ghi nh\u1EADn ti\u1EC1n \u0111\u1EB7t c\u1ECDc \u0111\u01A1n b\xE1nh",
    en: "BAKERA \u2014 Custom cake deposit received",
    "zh-CN": "BAKERA \u2014 \u5DF2\u6536\u5230\u60A8\u7684\u86CB\u7CD5\u5B9A\u91D1",
    ja: "BAKERA \u2014 \u3054\u4E88\u7D04\u91D1\u3092\u53D7\u9818\u3057\u307E\u3057\u305F",
    ko: "BAKERA \u2014 \uB9DE\uCDA4 \uCF00\uC774\uD06C \uC608\uC57D\uAE08\uC774 \uD655\uC778\uB418\uC5C8\uC2B5\uB2C8\uB2E4",
    es: "BAKERA \u2014 Dep\xF3sito de pastel personalizado recibido"
  },
  production_update: {
    vi: "BAKERA \u2014 C\u1EADp nh\u1EADt ti\u1EBFn \u0111\u1ED9 s\u1EA3n xu\u1EA5t \u0111\u01A1n b\xE1nh",
    en: "BAKERA \u2014 Production stage update for your order",
    "zh-CN": "BAKERA \u2014 \u8BA2\u5355\u751F\u4EA7\u8FDB\u5EA6\u66F4\u65B0",
    ja: "BAKERA \u2014 \u3054\u6CE8\u6587\u306E\u88FD\u9020\u9032\u6357\u30A2\u30C3\u30D7\u30C7\u30FC\u30C8",
    ko: "BAKERA \u2014 \uC8FC\uBB38 \uC81C\uC791 \uC9C4\uD589 \uC0C1\uD669 \uC548\uB0B4",
    es: "BAKERA \u2014 Actualizaci\xF3n de producci\xF3n de tu pedido"
  },
  delivery_update: {
    vi: "BAKERA \u2014 \u0110\u01A1n b\xE1nh c\u1EE7a b\u1EA1n \u0111ang \u0111\u01B0\u1EE3c giao l\u1EA1nh",
    en: "BAKERA \u2014 Your order is out for cold-chain delivery",
    "zh-CN": "BAKERA \u2014 \u60A8\u7684\u70D8\u7119\u8BA2\u5355\u6B63\u5728\u51B7\u94FE\u914D\u9001\u4E2D",
    ja: "BAKERA \u2014 \u51B7\u8535\u914D\u9001\u3067\u51FA\u8377\u3055\u308C\u307E\u3057\u305F",
    ko: "BAKERA \u2014 \uC8FC\uBB38\uD558\uC2E0 \uC81C\uD488\uC774 \uB0C9\uC7A5 \uBC30\uC1A1 \uC911\uC785\uB2C8\uB2E4",
    es: "BAKERA \u2014 Tu pedido est\xE1 en camino con entrega refrigerada"
  },
  employee_invitation: {
    vi: "BAKERA \u2014 L\u1EDDi m\u1EDDi tham gia kh\xF4ng gian l\xE0m vi\u1EC7c ti\u1EC7m b\xE1nh",
    en: "BAKERA \u2014 Invitation to join a bakery workspace",
    "zh-CN": "BAKERA \u2014 \u9080\u8BF7\u52A0\u5165\u70D8\u7119\u4F01\u4E1A\u5DE5\u4F5C\u7A7A\u95F4",
    ja: "BAKERA \u2014 \u30D9\u30FC\u30AB\u30EA\u30FC\u30EF\u30FC\u30AF\u30B9\u30DA\u30FC\u30B9\u3078\u306E\u62DB\u5F85",
    ko: "BAKERA \u2014 \uBCA0\uC774\uCEE4\uB9AC \uC6CC\uD06C\uC2A4\uD398\uC774\uC2A4 \uCD08\uB300",
    es: "BAKERA \u2014 Invitaci\xF3n para unirte al espacio de trabajo de panader\xEDa"
  },
  refund_notification: {
    vi: "BAKERA \u2014 Th\xF4ng b\xE1o x\u1EED l\xFD ho\xE0n ti\u1EC1n \u0111\u01A1n h\xE0ng",
    en: "BAKERA \u2014 Order refund status update",
    "zh-CN": "BAKERA \u2014 \u8BA2\u5355\u9000\u6B3E\u5904\u7406\u901A\u77E5",
    ja: "BAKERA \u2014 \u8FD4\u91D1\u51E6\u7406\u306E\u3054\u6848\u5185",
    ko: "BAKERA \u2014 \uC8FC\uBB38 \uD658\uBD88 \uCC98\uB9AC \uC548\uB0B4",
    es: "BAKERA \u2014 Actualizaci\xF3n del reembolso de tu pedido"
  }
};
function renderEmailSubject(template, locale = "vi") {
  return TEMPLATE_SUBJECTS[template][locale] || TEMPLATE_SUBJECTS[template].vi;
}
function getEmailProviderStatus() {
  const configured = Boolean(process.env["RESEND_API_KEY"] && process.env["EMAIL_FROM"]);
  const liveAllowed = configured && process.env["NODE_ENV"] === "production" && process.env["DEMO_MODE"] !== "true" && process.env["ALLOW_LIVE_EMAILS"] === "true";
  return {
    provider: "resend",
    configured,
    liveAllowed,
    mode: liveAllowed ? "live_resend" : "demo_sandbox",
    historyCount: notificationHistory.length
  };
}
function getNotificationHistory() {
  return notificationHistory.slice(0, 50);
}
async function sendTransactionalEmail(params) {
  const locale = params.locale || "vi";
  const subject = renderEmailSubject(params.template, locale);
  const status = getEmailProviderStatus();
  if (!status.liveAllowed) {
    const rec = {
      id: `NTF-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      template: params.template,
      locale,
      to: params.to,
      subject,
      status: "blocked_demo_mode",
      provider: "demo_sandbox",
      attempts: 1,
      createdAt: (/* @__PURE__ */ new Date()).toISOString()
    };
    notificationHistory.unshift(rec);
    return rec;
  }
  let attempts = 0;
  let lastError = "";
  while (attempts < 2) {
    attempts += 1;
    try {
      const resp = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${process.env["RESEND_API_KEY"]}`,
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          from: process.env["EMAIL_FROM"],
          to: [params.to],
          subject,
          text: `${subject}

${params.summaryLine}

BAKERA \u2014 A New Era of Baking`
        })
      });
      if (resp.ok) {
        const rec = {
          id: `NTF-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          template: params.template,
          locale,
          to: params.to,
          subject,
          status: "sent_live",
          provider: "resend",
          attempts,
          createdAt: (/* @__PURE__ */ new Date()).toISOString()
        };
        notificationHistory.unshift(rec);
        return rec;
      }
      lastError = `HTTP ${resp.status}`;
    } catch (err) {
      lastError = err instanceof Error ? err.message : "Network error";
    }
  }
  const failedRec = {
    id: `NTF-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    template: params.template,
    locale,
    to: params.to,
    subject,
    status: "failed",
    provider: "resend",
    attempts,
    createdAt: (/* @__PURE__ */ new Date()).toISOString(),
    error: lastError
  };
  notificationHistory.unshift(failedRec);
  return failedRec;
}

// src/domain/taxonomy.ts
var MARKETPLACE_CATEGORIES = [
  { id: "all", labelVi: "T\u1EA5t c\u1EA3 danh m\u1EE5c", labelEn: "All Categories", family: "All", description: "To\xE0n b\u1ED9 s\u1EA3n ph\u1EA9m b\xE1nh t\u01B0\u01A1i, nguy\xEAn li\u1EC7u, thi\u1EBFt b\u1ECB v\xE0 OEM." },
  { id: "Celebration Cakes", labelVi: "B\xE1nh kem & Ti\u1EC7c", labelEn: "Celebration Cakes", family: "Cakes", description: "B\xE1nh sinh nh\u1EADt, b\xE1nh c\u01B0\u1EDBi, b\xE1nh s\u1EF1 ki\u1EC7n thi\u1EBFt k\u1EBF theo y\xEAu c\u1EA7u." },
  { id: "Croissants", labelVi: "Croissant & Viennoiserie", labelEn: "Croissants & Viennoiserie", family: "Viennoiserie", description: "Croissant b\u01A1 Ph\xE1p, pain au chocolat, kouign-amann ng\xE0n l\u1EDBp." },
  { id: "Sourdough", labelVi: "B\xE1nh m\xEC Sourdough", labelEn: "Sourdough Bread", family: "Artisan Bread", description: "B\xE1nh m\xEC men t\u1EF1 nhi\xEAn \u1EE7 l\u1EA1nh 24\u201348 gi\u1EDD v\u1ECF gi\xF2n ru\u1ED9t dai." },
  { id: "Mousse Cakes", labelVi: "Mousse & Entremet", labelEn: "Mousse & Entremet", family: "Patisserie", description: "B\xE1nh l\u1EA1nh nhi\u1EC1u t\u1EA7ng, tr\xE1ng g\u01B0\u01A1ng b\xF3ng ki\u1EC3u Ph\xE1p." },
  { id: "Tarts", labelVi: "Tart & Quiche", labelEn: "Tarts & Quiche", family: "Patisserie", description: "Tart tr\xE1i c\xE2y t\u01B0\u01A1i, lemon curd, tart tr\u1EE9ng v\xE0 quiche m\u1EB7n." },
  { id: "Baguettes", labelVi: "Baguette & B\xE1nh m\xEC gi\xF2n", labelEn: "Baguettes", family: "Artisan Bread", description: "Baguette truy\u1EC1n th\u1ED1ng Ph\xE1p, b\xE1nh m\xEC v\u1ECF gi\xF2n n\u01B0\u1EDBng l\xF2 \u0111\xE1." },
  { id: "Vietnamese Bakery", labelVi: "B\xE1nh Vi\u1EC7t truy\u1EC1n th\u1ED1ng", labelEn: "Vietnamese Bakery", family: "Heritage", description: "B\xE1nh trung thu, b\xE1nh p\xEDa, b\xE1nh m\xEC Vi\u1EC7t, b\xE1nh chu\u1ED1i n\u01B0\u1EDBng." },
  { id: "Cookies", labelVi: "Cookies & Biscotti", labelEn: "Cookies & Biscotti", family: "Dry Bakery", description: "B\xE1nh quy b\u01A1, socola chip, biscotti nguy\xEAn c\xE1m v\xE0 sabl\xE9." },
  { id: "Savory Bakery", labelVi: "B\xE1nh m\u1EB7n & Pizza", labelEn: "Savory Bakery", family: "Savory", description: "B\xE1nh m\xEC ph\xF4 mai, focaccia, brioche m\u1EB7n v\xE0 \u0111\u1EBF pizza t\u01B0\u01A1i." },
  { id: "Healthy & Vegan", labelVi: "Healthy, Keto & Vegan", labelEn: "Healthy & Vegan", family: "Specialty Diet", description: "\xCDt \u0111\u01B0\u1EDDng, kh\xF4ng gluten, thu\u1EA7n chay, gi\xE0u ch\u1EA5t x\u01A1." },
  { id: "Gift Boxes", labelVi: "H\u1ED9p qu\xE0 doanh nghi\u1EC7p", labelEn: "Gift Boxes", family: "Corporate Gifting", description: "Set qu\xE0 T\u1EBFt, Trung thu, h\u1ED9i ngh\u1ECB in logo doanh nghi\u1EC7p." },
  { id: "Seasonal Specials", labelVi: "B\u1ED9 s\u01B0u t\u1EADp theo m\xF9a", labelEn: "Seasonal Specials", family: "Seasonal", description: "B\xE1nh Gi\xE1ng sinh, Trung thu, Valentine, T\u1EBFt Nguy\xEAn \u0110\xE1n." },
  { id: "Frozen Bakery Products", labelVi: "B\xE1nh \u0111\xF4ng l\u1EA1nh OEM", labelEn: "Frozen Bakery OEM", family: "OEM / ODM", description: "B\u1ED9t ng\xE0n l\u1EDBp c\u1EA5p \u0111\xF4ng, b\xE1nh n\u01B0\u1EDBng d\u1EDF par-baked cho qu\xE1n caf\xE9." },
  { id: "Flour", labelVi: "B\u1ED9t m\xEC & H\u1EA1t ng\u0169 c\u1ED1c", labelEn: "Flour & Grains", family: "Ingredients", description: "B\u1ED9t T55, T65, b\u1ED9t nguy\xEAn c\xE1m, b\u1ED9t h\u1EA1nh nh\xE2n v\xE0 y\u1EBFn m\u1EA1ch." },
  { id: "Dairy & Chocolate", labelVi: "B\u01A1 s\u1EEFa & Socola", labelEn: "Dairy & Chocolate", family: "Ingredients", description: "B\u01A1 l\u1EA1t AOP, whipping cream, ph\xF4 mai mascarpone, couverture." },
  { id: "Packaging", labelVi: "Bao b\xEC & H\u1ED9p b\xE1nh", labelEn: "Packaging", family: "Supplies", description: "H\u1ED9p kraft, ruy b\u0103ng, khay b\xE1nh gi\u1EA5y th\u1EF1c ph\u1EA9m v\xE0 t\xFAi gi\u1EEF nhi\u1EC7t." },
  { id: "Bakery Equipment", labelVi: "M\xE1y m\xF3c & D\u1EE5ng c\u1EE5", labelEn: "Bakery Equipment", family: "Equipment", description: "L\xF2 n\u01B0\u1EDBng s\xE0n, m\xE1y nh\u1ED3i b\u1ED9t, t\u1EE7 \u1EE7, khu\xF4n inox v\xE0 nhi\u1EC7t k\u1EBF." },
  { id: "Coffee Pairing", labelVi: "B\xE1nh gh\xE9p c\xE0 ph\xEA", labelEn: "Coffee Pairing", family: "HoReCa", description: "D\xF2ng b\xE1nh chuy\xEAn ph\u1EE5c v\u1EE5 chu\u1ED7i qu\xE1n c\xE0 ph\xEA v\xE0 kh\xE1ch s\u1EA1n." }
];
var FAMILY_SEEDS = [
  {
    family: "Artisan Bread & Sourdough",
    marketplaceCategory: "Sourdough",
    isB2B: false,
    prefix: "BRD",
    subCategories: ["Country Loaf", "Seeded Loaf", "Rye Bread", "Ciabatta", "Focaccia"],
    adjectives: [
      ["Truy\u1EC1n th\u1ED1ng", "Classic"],
      ["Nguy\xEAn c\xE1m", "Whole Wheat"],
      ["\xD3c ch\xF3 & M\u1EADt ong", "Walnut Honey"],
      ["\xD4 liu & H\u01B0\u01A1ng th\u1EA3o", "Olive Rosemary"],
      ["Vi\u1EC7t qu\u1EA5t kh\xF4", "Cranberry"],
      ["H\u1EA1t b\xED & H\u1EA1t lanh", "Pumpkin Flax"],
      ["M\xE8 \u0111en rang", "Black Sesame"],
      ["Than tre Nh\u1EADt", "Charcoal"]
    ]
  },
  {
    family: "French Baguette & Crusty Rolls",
    marketplaceCategory: "Baguettes",
    isB2B: false,
    prefix: "BAG",
    subCategories: ["Baguette", "Batard", "Boule", "Epi", "Kaiser Roll"],
    adjectives: [
      ["T65 C\u1ED5 \u0111i\u1EC3n", "Classic T65"],
      ["\u1EE6 l\u1EA1nh 36h", "36h Cold Proof"],
      ["B\u01A1 t\u1ECFi n\u01B0\u1EDBng", "Garlic Butter"],
      ["L\xFAa m\u1EA1ch \u0111en", "Dark Rye"],
      ["\u0110a h\u1EA1t dinh d\u01B0\u1EE1ng", "Multigrain"],
      ["Ph\xF4 mai Emmental", "Emmental"],
      ["N\u01B0\u1EDBc tro Ph\xE1p", "Stone-Baked"],
      ["M\xE8 tr\u1EAFng gi\xF2n", "Sesame Crust"]
    ]
  },
  {
    family: "Viennoiserie & Laminated Pastry",
    marketplaceCategory: "Croissants",
    isB2B: false,
    prefix: "VNO",
    subCategories: ["Croissant", "Pain au Chocolat", "Kouign-Amann", "Danish", "Cruffin"],
    adjectives: [
      ["B\u01A1 Ph\xE1p AOP", "French AOP Butter"],
      ["H\u1EA1nh nh\xE2n rang", "Toasted Almond"],
      ["Matcha Uji", "Uji Matcha"],
      ["Tr\u1EE9ng mu\u1ED1i tan ch\u1EA3y", "Salted Egg"],
      ["H\u1EA1t d\u1EBB c\u01B0\u1EDDi", "Pistachio"],
      ["Ph\xFAc b\u1ED3n t\u1EED", "Raspberry"],
      ["Socola \u0111en 70%", "70% Dark Choc"],
      ["Caramel mu\u1ED1i bi\u1EC3n", "Salted Caramel"]
    ]
  },
  {
    family: "Celebration & Tiered Cakes",
    marketplaceCategory: "Celebration Cakes",
    isB2B: false,
    prefix: "CAK",
    subCategories: ["Birthday Cake", "Wedding Cake", "Anniversary Cake", "Bento Cake", "Chiffon Cake"],
    adjectives: [
      ["Kem t\u01B0\u01A1i hoa qu\u1EA3", "Fresh Fruit Cream"],
      ["Red Velvet", "Red Velvet"],
      ["Tr\xE0 B\xE1 T\u01B0\u1EDBc", "Earl Grey"],
      ["D\xE2u \u0110\xE0 L\u1EA1t", "Dalat Strawberry"],
      ["Vani Madagascar", "Madagascar Vanilla"],
      ["Socola Valrhona", "Valrhona Choc"],
      ["Hoa \u0103n \u0111\u01B0\u1EE3c", "Botanical Floral"],
      ["T\u1ED1i gi\u1EA3n H\xE0n Qu\u1ED1c", "Korean Minimalist"]
    ]
  },
  {
    family: "French Patisserie, Mousse & Entremet",
    marketplaceCategory: "Mousse Cakes",
    isB2B: false,
    prefix: "PAT",
    subCategories: ["Entremet", "Mousse", "Opera", "Mille-Feuille", "Eclair"],
    adjectives: [
      ["Chanh d\xE2y & Xo\xE0i", "Passion Mango"],
      ["Ba l\u1EDBp Socola", "Triple Chocolate"],
      ["Tiramisu Espresso", "Tiramisu Espresso"],
      ["B\u01B0\u1EDFi h\u1ED3ng & Hoa h\u1ED3ng", "Grapefruit Rose"],
      ["H\u1EA1t ph\u1EC9 Praline", "Hazelnut Praline"],
      ["Vi\u1EC7t qu\u1EA5t & Yuzu", "Blueberry Yuzu"],
      ["D\u1EEBa non & L\xE1 d\u1EE9a", "Coconut Pandan"],
      ["Caramel t\xE1o n\u01B0\u1EDBng", "Caramel Apple"]
    ]
  },
  {
    family: "Tarts, Pies & Quiche",
    marketplaceCategory: "Tarts",
    isB2B: false,
    prefix: "TRT",
    subCategories: ["Fruit Tart", "Lemon Tart", "Egg Tart", "Galette", "Quiche"],
    adjectives: [
      ["Chanh v\xE0ng meringue", "Lemon Meringue"],
      ["D\xE2u t\xE2y & Kem custard", "Strawberry Custard"],
      ["Tr\u1EE9ng B\u1ED3 \u0110\xE0o Nha", "Portuguese Egg"],
      ["T\xE1o qu\u1EBF c\u1ED5 \u0111i\u1EC3n", "Cinnamon Apple"],
      ["N\u1EA5m truffle & Ph\xF4 mai", "Truffle Mushroom"],
      ["C\u1EA3i b\xF3 x\xF4i & Th\u1ECBt x\xF4ng kh\xF3i", "Spinach Bacon"],
      ["Socola ganache mu\u1ED1i", "Salted Ganache"],
      ["\u0110\xE0o v\xE0ng & H\u1EA1nh nh\xE2n", "Peach Almond"]
    ]
  },
  {
    family: "Vietnamese Heritage Bakery",
    marketplaceCategory: "Vietnamese Bakery",
    isB2B: false,
    prefix: "VNB",
    subCategories: ["B\xE1nh m\xEC Vi\u1EC7t", "B\xE1nh trung thu", "B\xE1nh p\xEDa", "B\xE1nh b\xF2 & B\xE1nh chu\u1ED1i", "B\xF4ng lan tr\u1EE9ng mu\u1ED1i"],
    adjectives: [
      ["\u0110\u1EB7c s\u1EA3n S\xE0i G\xF2n", "Saigon Classic"],
      ["S\u1EA7u ri\xEAng Ri6", "Ri6 Durian"],
      ["\u0110\u1EADu xanh l\xE1 d\u1EE9a", "Mung Bean Pandan"],
      ["Th\u1EADp c\u1EA9m jambon", "Assorted Savory"],
      ["Ph\xF4 mai ch\u1EA3y", "Molten Cheese"],
      ["D\u1EEBa non n\u01B0\u1EDBng", "Young Coconut"],
      ["Tr\xE0 xanh \xEDt ng\u1ECDt", "Low-Sugar Matcha"],
      ["M\xE8 \u0111en truy\u1EC1n th\u1ED1ng", "Black Sesame"]
    ]
  },
  {
    family: "Cookies, Biscotti & Tea Cakes",
    marketplaceCategory: "Cookies",
    isB2B: false,
    prefix: "CKI",
    subCategories: ["Soft Cookie", "Biscotti", "Sabl\xE9", "Madeleine", "Financier"],
    adjectives: [
      ["Socola mu\u1ED1i bi\u1EC3n", "Sea Salt Choc"],
      ["Y\u1EBFn m\u1EA1ch nho kh\xF4", "Oatmeal Raisin"],
      ["B\u01A1 n\xE2u h\u1EA1nh nh\xE2n", "Brown Butter Almond"],
      ["Matcha socola tr\u1EAFng", "Matcha White Choc"],
      ["C\xE0 ph\xEA rang m\u1ED9c", "Espresso Roast"],
      ["Chanh v\xE0ng h\u1EA1t anh t\xFAc", "Lemon Poppy"],
      ["Macca & Vi\u1EC7t qu\u1EA5t", "Macadamia Berry"],
      ["G\u1EEBng m\u1EADt ong", "Ginger Honey"]
    ]
  },
  {
    family: "Savory Bakery & Flatbreads",
    marketplaceCategory: "Savory Bakery",
    isB2B: false,
    prefix: "SAV",
    subCategories: ["Savory Bun", "Pizza Base", "Sausage Roll", "Cheese Bread", "Pretzel"],
    adjectives: [
      ["Ph\xF4 mai t\u1ECFi kem", "Garlic Cream Cheese"],
      ["X\xFAc x\xEDch \u0110\u1EE9c", "Bratwurst"],
      ["Ch\xE0 b\xF4ng cay", "Spicy Pork Floss"],
      ["S\u1ED1t pesto h\xFAng qu\u1EBF", "Basil Pesto"],
      ["Th\u1ECBt ngu\u1ED9i & B\u01A1", "Ham & Butter"],
      ["\xD4 liu \u0111en & H\xFAng t\xE2y", "Olive Thyme"],
      ["Ti\xEAu \u0111en & Parmesan", "Black Pepper Parm"],
      ["G\xE0 n\u01B0\u1EDBng m\u1EADt ong", "Honey Chicken"]
    ]
  },
  {
    family: "Healthy, Keto & Vegan Bakery",
    marketplaceCategory: "Healthy & Vegan",
    isB2B: false,
    prefix: "HLT",
    subCategories: ["Keto Bread", "Vegan Cake", "Gluten-Free Muffin", "Protein Cookie", "Low-GI Loaf"],
    adjectives: [
      ["Kh\xF4ng \u0111\u01B0\u1EDDng tinh luy\u1EC7n", "No Refined Sugar"],
      ["H\u1EA1t h\u1EA1nh nh\xE2n nguy\xEAn ch\u1EA5t", "Almond Flour"],
      ["Y\u1EBFn m\u1EA1ch h\u1EEFu c\u01A1", "Organic Oat"],
      ["Cacao nguy\xEAn b\u1EA3n", "Raw Cacao"],
      ["Chu\u1ED1i ch\xEDn & H\u1EA1t chia", "Banana Chia"],
      ["B\xED \u0111\u1ECF & Qu\u1EBF", "Pumpkin Spice"],
      ["S\u1EEFa h\u1EA1t \xF3c ch\xF3", "Walnut Milk"],
      ["Protein th\u1EF1c v\u1EADt", "Plant Protein"]
    ]
  },
  {
    family: "Corporate Gift Boxes & Seasonal",
    marketplaceCategory: "Gift Boxes",
    isB2B: true,
    prefix: "GFT",
    subCategories: ["Corporate Box", "Mid-Autumn Set", "Tet Hamper", "VIP Tasting Box", "Conference Tea Break"],
    adjectives: [
      ["Phi\xEAn b\u1EA3n V\xE0ng Kem", "Champagne Gold"],
      ["H\u1ED9p g\u1ED7 th\xF4ng th\u1EE7 c\xF4ng", "Craft Pine Box"],
      ["In logo doanh nghi\u1EC7p", "Custom Branded"],
      ["Tuy\u1EC3n ch\u1ECDn 6 v\u1ECB", "6-Piece Curated"],
      ["Tuy\u1EC3n ch\u1ECDn 12 v\u1ECB", "12-Piece Luxury"],
      ["K\xE8m tr\xE0 \xF4 long cao c\u1EA5p", "With Oolong Tea"],
      ["Bao b\xEC t\xE1i ch\u1EBF FSC", "Eco FSC Pack"],
      ["S\u1EF1 ki\u1EC7n khai tr\u01B0\u01A1ng", "Grand Opening"]
    ]
  },
  {
    family: "OEM Frozen Dough & HoReCa Pairing",
    marketplaceCategory: "Frozen Bakery Products",
    isB2B: true,
    prefix: "OEM",
    subCategories: ["Frozen Croissant Dough", "Par-Baked Bread", "Slab Cake", "Pre-Cut Pastry", "Coffee Pairing"],
    adjectives: [
      ["C\u1EA5p \u0111\xF4ng nhanh IQF", "IQF Frozen"],
      ["S\u1EB5n \u1EE7 ti\u1EC7n l\u1EE3i", "Ready-to-Proof"],
      ["N\u01B0\u1EDBng nhanh 12 ph\xFAt", "12-Min Bake"],
      ["Th\xF9ng s\u1EC9 60 chi\u1EBFc", "Case of 60"],
      ["Th\xF9ng s\u1EC9 120 chi\u1EBFc", "Case of 120"],
      ["C\xF4ng th\u1EE9c \u0111\u1ED9c quy\u1EC1n", "Private Label"],
      ["Chu\u1EA9n kh\xE1ch s\u1EA1n 5 sao", "5-Star Hotel Grade"],
      ["B\u1EA3o qu\u1EA3n -18\xB0C", "Cold Chain -18C"]
    ]
  },
  {
    family: "Ingredients, Packaging & Equipment",
    marketplaceCategory: "Flour",
    isB2B: true,
    prefix: "SUP",
    subCategories: ["Artisan Flour", "AOP Dairy & Choc", "Bakery Packaging", "Deck & Convection Oven", "Mixers & Proofers"],
    adjectives: [
      ["Bao 25kg c\xF4ng nghi\u1EC7p", "25kg Pro Sack"],
      ["Bao 5kg ph\xF2ng lab", "5kg Artisan Pack"],
      ["Th\xF9ng ti\xEAu chu\u1EA9n B2B", "B2B Master Case"],
      ["Inox 304 chu\u1EA9n HACCP", "HACCP Steel 304"],
      ["Ch\u1EE9ng nh\u1EADn ISO 22000", "ISO 22000 Certified"],
      ["Ngu\u1ED3n g\u1ED1c Ph\xE1p", "French Origin"],
      ["Ngu\u1ED3n g\u1ED1c B\u1EC9", "Belgian Origin"],
      ["Ngu\u1ED3n g\u1ED1c \u0110\xE0 L\u1EA1t", "Dalat Local"]
    ]
  }
];
var PRODUCT_TAXONOMY = FAMILY_SEEDS.flatMap((seed) => {
  const out = [];
  let idx = 1;
  for (const sub of seed.subCategories) {
    for (const [adjVi, adjEn] of seed.adjectives) {
      let mappedCategory = seed.marketplaceCategory;
      if (seed.prefix === "SUP") {
        if (sub.includes("Dairy")) mappedCategory = "Dairy & Chocolate";
        else if (sub.includes("Packaging")) mappedCategory = "Packaging";
        else if (sub.includes("Oven") || sub.includes("Mixers")) mappedCategory = "Bakery Equipment";
        else mappedCategory = "Flour";
      } else if (seed.prefix === "OEM" && sub === "Coffee Pairing") {
        mappedCategory = "Coffee Pairing";
      } else if (seed.prefix === "GFT" && (sub.includes("Mid-Autumn") || sub.includes("Tet"))) {
        mappedCategory = "Seasonal Specials";
      }
      out.push({
        code: `${seed.prefix}-${String(idx).padStart(3, "0")}`,
        family: seed.family,
        subCategory: sub,
        nameVi: `${sub} \u2014 ${adjVi}`,
        nameEn: `${adjEn} ${sub}`,
        marketplaceCategory: mappedCategory,
        isB2B: seed.isB2B
      });
      idx++;
    }
  }
  return out;
});
var SERVICE_TYPE_SEEDS = [
  { type: "Thi\u1EBFt k\u1EBF b\xE1nh theo y\xEAu c\u1EA7u", group: "consumer", prefix: "SV-CK", basePrice: 35e4, unit: "l\u1EA7n thi\u1EBFt k\u1EBF", leadHours: 24, variants: [["Ph\u1ED1i c\u1EA3nh 3D c\xE1 nh\xE2n", "3D Personal Cake"], ["B\xE1nh c\u01B0\u1EDBi nhi\u1EC1u t\u1EA7ng", "Tiered Wedding Cake"], ["B\xE1nh t\u1EA1o h\xECnh doanh nghi\u1EC7p", "Corporate Brand Cake"], ["T\u01B0 v\u1EA5n h\u01B0\u01A1ng v\u1ECB & d\u1ECB \u1EE9ng", "Flavor & Allergen Consult"]] },
  { type: "Ti\u1EC7c tr\xE0 & Tea Break", group: "events", prefix: "SV-TB", basePrice: 12e5, unit: "g\xF3i 20 kh\xE1ch", leadHours: 24, variants: [["Tea Break h\u1ED9i ngh\u1ECB", "Conference Tea Break"], ["Ti\u1EC7c sinh nh\u1EADt t\u1EA1i gia", "Home Birthday Spread"], ["Ti\u1EC7c c\u01B0\u1EDBi ngo\xE0i tr\u1EDDi", "Outdoor Wedding Dessert"], ["Khai tr\u01B0\u01A1ng c\u1EEDa h\xE0ng", "Grand Opening Table"]] },
  { type: "Qu\xE0 t\u1EB7ng doanh nghi\u1EC7p", group: "b2b", prefix: "SV-GF", basePrice: 25e5, unit: "l\xF4 20 h\u1ED9p", leadHours: 72, variants: [["In logo ruy b\u0103ng & h\u1ED9p", "Branded Box & Ribbon"], ["Thi\u1EC7p ch\xFAc c\xE1 nh\xE2n h\xF3a", "Custom Greeting Card"], ["Giao \u0111a \u0111i\u1EC3m to\xE0n qu\u1ED1c", "Multi-Address Dispatch"], ["Thi\u1EBFt k\u1EBF b\u1ED9 qu\xE0 \u0111\u1ED9c quy\u1EC1n", "Bespoke Gift Series"]] },
  { type: "Cung \u1EE9ng s\u1EC9 HoReCa", group: "b2b", prefix: "SV-HR", basePrice: 5e6, unit: "h\u1EE3p \u0111\u1ED3ng/th\xE1ng", leadHours: 48, variants: [["Qu\xE1n c\xE0 ph\xEA \u0111\u1EB7c s\u1EA3n", "Specialty Caf\xE9 Supply"], ["Kh\xE1ch s\u1EA1n & Resort", "Hotel Breakfast Program"], ["Nh\xE0 h\xE0ng fine dining", "Fine Dining Bread"], ["H\xE0ng kh\xF4ng & Lounge", "Lounge Catering"]] },
  { type: "OEM / ODM Gia c\xF4ng b\xE1nh", group: "b2b", prefix: "SV-OM", basePrice: 15e6, unit: "\u0111\u1EE3t s\u1EA3n xu\u1EA5t", leadHours: 168, variants: [["Ph\xE1t tri\u1EC3n c\xF4ng th\u1EE9c R&D", "R&D Formula Creation"], ["Gia c\xF4ng b\u1ED9t \u0111\xF4ng l\u1EA1nh", "Frozen Dough OEM"], ["S\u1EA3n xu\u1EA5t nh\xE3n h\xE0ng ri\xEAng", "Private Label Run"], ["Ki\u1EC3m \u0111\u1ECBnh bao b\xEC & h\u1EA1n d\xF9ng", "Shelf-Life Validation"]] },
  { type: "B\u1EA3o tr\xEC l\xF2 n\u01B0\u1EDBng", group: "technical", prefix: "SV-OV", basePrice: 85e4, unit: "l\u1EA7n b\u1EA3o tr\xEC", leadHours: 12, variants: [["Hi\u1EC7u chu\u1EA9n nhi\u1EC7t \u0111\u1ED9 l\xF2 s\xE0n", "Deck Oven Calibration"], ["V\u1EC7 sinh h\u1EC7 th\u1ED1ng h\u01A1i n\u01B0\u1EDBc", "Steam Generator Service"], ["Thay \u0111i\u1EC7n tr\u1EDF kh\u1EA9n c\u1EA5p", "Heating Element Repair"], ["Ki\u1EC3m \u0111\u1ECBnh an to\xE0n \u0111i\u1EC7n", "Electrical Safety Check"]] },
  { type: "B\u1EA3o tr\xEC m\xE1y nh\u1ED3i & t\u1EE7 \u1EE7", group: "technical", prefix: "SV-EQ", basePrice: 65e4, unit: "l\u1EA7n d\u1ECBch v\u1EE5", leadHours: 12, variants: [["B\u1EA3o d\u01B0\u1EE1ng m\xE1y nh\u1ED3i b\u1ED9t", "Spiral Mixer Service"], ["C\xE2n ch\u1EC9nh m\xE1y c\xE1n b\u01A1", "Sheeter Calibration"], ["Ki\u1EC3m tra c\u1EA3m bi\u1EBFn \u0111\u1ED9 \u1EA9m", "Proofer Humidity Tune"], ["Thay gio\u0103ng t\u1EE7 l\u1EA1nh s\xE2u", "Freezer Seal Replace"]] },
  { type: "T\u01B0 v\u1EA5n m\u1EDF ti\u1EC7m b\xE1nh", group: "b2b", prefix: "SV-CN", basePrice: 8e6, unit: "g\xF3i t\u01B0 v\u1EA5n", leadHours: 96, variants: [["Kh\u1EA3o s\xE1t m\u1EB7t b\u1EB1ng & l\u01B0u l\u01B0\u1EE3ng", "Site Feasibility"], ["Thi\u1EBFt k\u1EBF layout b\u1EBFp m\u1ED9t chi\u1EC1u", "Kitchen Flow Layout"], ["X\xE2y d\u1EF1ng th\u1EF1c \u0111\u01A1n & COGS", "Menu & Margin Setup"], ["Ch\u1ECDn combo thi\u1EBFt b\u1ECB kh\u1EDFi nghi\u1EC7p", "Starter Equipment Plan"]] },
  { type: "An to\xE0n th\u1EF1c ph\u1EA9m & QC", group: "technical", prefix: "SV-QC", basePrice: 35e5, unit: "h\u1ED3 s\u01A1", leadHours: 72, variants: [["T\u01B0 v\u1EA5n h\u1ED3 s\u01A1 VSATTP", "Food Safety Dossier"], ["Ki\u1EC3m nghi\u1EC7m vi sinh m\u1EABu b\xE1nh", "Microbial Lab Test"], ["\u0110\xE0o t\u1EA1o HACCP & FEFO", "HACCP Staff Training"], ["Thi\u1EBFt l\u1EADp truy xu\u1EA5t QR Passport", "Food Passport Setup"]] },
  { type: "V\u1EADn chuy\u1EC3n l\u1EA1nh b\xE1nh", group: "logistics", prefix: "SV-LG", basePrice: 95e3, unit: "chuy\u1EBFn", leadHours: 2, variants: [["Giao xe l\u1EA1nh b\xE1nh c\u01B0\u1EDBi", "Chilled Wedding Van"], ["Giao nhanh n\u1ED9i th\xE0nh 2h", "2h City Express"], ["V\u1EADn chuy\u1EC3n \u0111\xF4ng l\u1EA1nh li\xEAn t\u1EC9nh", "Intercity Cold Chain"], ["\u0110\xF3ng th\xF9ng x\u1ED1p b\u1EA3o \xF4n", "Insulated Pack Add-on"]] },
  { type: "Kh\xF3a h\u1ECDc & Workshop", group: "education", prefix: "SV-AC", basePrice: 75e4, unit: "h\u1ECDc vi\xEAn", leadHours: 24, variants: [["Croissant ng\xE0n l\u1EDBp c\u0103n b\u1EA3n", "Croissant Fundamentals"], ["Sourdough men t\u1EF1 nhi\xEAn", "Wild Yeast Sourdough"], ["Trang tr\xED b\xE1nh kem ngh\u1EC7 thu\u1EADt", "Modern Cake Decorating"], ["T\xEDnh gi\xE1 v\u1ED1n & qu\u1EA3n tr\u1ECB ti\u1EC7m", "Bakery P&L Workshop"]] },
  { type: "Ch\u1EE5p \u1EA3nh & Branding b\xE1nh", group: "b2b", prefix: "SV-MK", basePrice: 4e6, unit: "g\xF3i ch\u1EE5p", leadHours: 72, variants: [["Food photography menu", "Menu Photo Shoot"], ["Quay video k\xE9o l\u1EDBp b\u01A1", "Artisan Reel Production"], ["Thi\u1EBFt k\u1EBF tem nh\xE3n & h\u1ED9p", "Label & Box Design"], ["N\u1ED9i dung ra m\u1EAFt b\u1ED9 s\u01B0u t\u1EADp", "Seasonal Launch Kit"]] },
  { type: "Cung \u1EE9ng nh\xE2n s\u1EF1 b\u1EBFp", group: "education", prefix: "SV-HR2", basePrice: 15e5, unit: "v\u1ECB tr\xED", leadHours: 48, variants: [["Tuy\u1EC3n b\u1EBFp tr\u01B0\u1EDFng Pastry", "Pastry Chef Placement"], ["Th\u1EE3 b\xE1nh ca \u0111\xEAm th\u1EDDi v\u1EE5", "Night Shift Baker"], ["Thu ng\xE2n v\u1EADn h\xE0nh POS", "POS Cashier Training"], ["Chuy\xEAn gia R&D ng\u1EAFn h\u1EA1n", "Visiting R&D Advisor"]] },
  { type: "Setup ph\u1EA7n m\u1EC1m & POS", group: "technical", prefix: "SV-IT", basePrice: 2e6, unit: "chi nh\xE1nh", leadHours: 24, variants: [["Nh\u1EADp menu & c\xF4ng th\u1EE9c BOM", "BOM Catalog Import"], ["\u0110\xE0o t\u1EA1o ca POS & FEFO", "POS Shift Onboarding"], ["K\u1EBFt n\u1ED1i thanh to\xE1n VietQR", "VietQR Reconciliation"], ["Thi\u1EBFt l\u1EADp b\xE1o c\xE1o chi nh\xE1nh", "Multi-Branch BI Setup"]] },
  { type: "Nh\u01B0\u1EE3ng quy\u1EC1n & Audit", group: "b2b", prefix: "SV-FR", basePrice: 12e6, unit: "\u0111\u1EE3t ki\u1EC3m \u0111\u1ECBnh", leadHours: 120, variants: [["X\xE2y d\u1EF1ng s\u1ED5 tay v\u1EADn h\xE0nh", "Franchise SOP Manual"], ["Audit ch\u1EA5t l\u01B0\u1EE3ng \u0111\u1ECBnh k\u1EF3", "Store Quality Audit"], ["\u0110\u1ED3ng b\u1ED9 ngu\u1ED3n nguy\xEAn li\u1EC7u", "Approved Vendor Sync"], ["\u0110\xE1nh gi\xE1 hi\u1EC7u su\u1EA5t \u0111\u1EA1i l\xFD", "Franchisee KPI Review"]] },
  { type: "Ch\u0103m s\xF3c kh\xE1ch h\xE0ng & Club", group: "consumer", prefix: "SV-CL", basePrice: 45e4, unit: "th\xE1ng", leadHours: 12, variants: [["G\xF3i b\xE1nh m\xEC s\xE1ng \u0111\u1ECBnh k\u1EF3", "Morning Bread Sub"], ["H\u1ED9p b\xE1nh cu\u1ED1i tu\u1EA7n gia \u0111\xECnh", "Weekend Family Box"], ["Th\u1EBB qu\xE0 t\u1EB7ng \u0111i\u1EC7n t\u1EED", "Digital Gift Voucher"], ["Qu\u1EA3n l\xFD d\u1ECB \u1EE9ng c\xE1 nh\xE2n", "Dietary Profile Care"]] },
  { type: "Thu mua & \u0110\u1EA5u th\u1EA7u nguy\xEAn li\u1EC7u", group: "b2b", prefix: "SV-PR", basePrice: 3e6, unit: "phi\xEAn RFQ", leadHours: 48, variants: [["\u0110\u1EA5u th\u1EA7u b\u1ED9t m\xEC qu\xFD", "Quarterly Flour Tender"], ["So s\xE1nh b\xE1o gi\xE1 b\u01A1 s\u1EEFa", "Dairy Quote Compare"], ["T\xECm ngu\u1ED3n h\u1EA1t h\u1EEFu c\u01A1", "Organic Nut Sourcing"], ["\u0110\u1EB7t chung gi\u1EA3m gi\xE1 MOQ", "Group Buying Pool"]] },
  { type: "Gi\u1EA3i c\u1EE9u & T\xE1i ch\u1EBF th\u1EF1c ph\u1EA9m", group: "logistics", prefix: "SV-EC", basePrice: 5e5, unit: "g\xF3i k\u1EBFt n\u1ED1i", leadHours: 6, variants: [["K\xEDch ho\u1EA1t k\xEAnh Fresh Rescue", "Fresh Rescue Launch"], ["K\u1EBFt n\u1ED1i b\u1EBFp t\u1EEB thi\u1EC7n \u0111\u1ECBa ph\u01B0\u01A1ng", "Charity Donation Link"], ["Thu gom d\u1EA7u & bao b\xEC s\u1EA1ch", "Eco Packaging Return"], ["B\xE1o c\xE1o gi\u1EA3m l\xE3ng ph\xED ESG", "ESG Waste Dashboard"]] },
  { type: "H\u1ED3 s\u01A1 dinh d\u01B0\u1EE1ng & Nh\xE3n m\xE1c", group: "technical", prefix: "SV-NT", basePrice: 18e5, unit: "SKU", leadHours: 48, variants: [["Ph\xE2n t\xEDch n\u0103ng l\u01B0\u1EE3ng & macro", "Macro Nutrition Calc"], ["C\u1EA3nh b\xE1o ch\xE9o d\u1ECB \u1EE9ng", "Allergen Matrix"], ["In tem m\xE3 QR truy xu\u1EA5t", "QR Label Print"], ["D\u1ECBch nh\xE3n \u0111a ng\xF4n ng\u1EEF", "6-Language Labeling"]] },
  { type: "Trang tr\xED & Cho thu\xEA ph\u1EE5 ki\u1EC7n", group: "events", prefix: "SV-DC", basePrice: 6e5, unit: "b\u1ED9", leadHours: 12, variants: [["Ch\xE2n \u0111\u1EBF b\xE1nh c\u01B0\u1EDBi pha l\xEA", "Crystal Cake Stand"], ["T\u1EE7 k\xEDnh gi\u1EEF l\u1EA1nh mini", "Mini Display Chiller"], ["Khay g\u1ED7 ph\u1EE5c v\u1EE5 ti\u1EC7c", "Artisan Wooden Trays"], ["D\u1EE5ng c\u1EE5 c\u1EAFt b\xE1nh ti\u1EC7c", "Ceremony Knife Set"]] },
  { type: "Th\u1EED nghi\u1EC7m menu m\u1EDBi", group: "consumer", prefix: "SV-TS", basePrice: 39e4, unit: "h\u1ED9p th\u1EED", leadHours: 24, variants: [["H\u1ED9p th\u1EED b\xE1nh c\u01B0\u1EDBi 6 v\u1ECB", "Wedding Tasting Box"], ["H\u1ED9p th\u1EED b\xE1nh trung thu", "Mooncake Tasting Box"], ["Kh\u1EA3o s\xE1t v\u1ECB gi\xE1c kh\xE1ch h\xE0ng", "Sensory Panel Test"], ["Phi\xEAn th\u1EED b\xE1nh tr\u1EF1c ti\u1EBFp", "Private Tasting Session"]] },
  { type: "T\u01B0 v\u1EA5n t\xE0i ch\xEDnh & vay v\u1ED1n", group: "b2b", prefix: "SV-FN", basePrice: 45e5, unit: "h\u1ED3 s\u01A1", leadHours: 96, variants: [["L\u1EADp k\u1EBF ho\u1EA1ch d\xF2ng ti\u1EC1n ti\u1EC7m", "Cashflow Forecast"], ["Ph\xE2n t\xEDch \u0111i\u1EC3m h\xF2a v\u1ED1n", "Break-Even Modeling"], ["\u0110\u1ECBnh gi\xE1 m\u1EDF r\u1ED9ng chu\u1ED7i", "Chain Expansion Model"], ["Ki\u1EC3m to\xE1n hao h\u1EE5t nguy\xEAn li\u1EC7u", "Yield Leakage Audit"]] },
  { type: "D\u1ECBch v\u1EE5 kho l\u1EA1nh thu\xEA ngo\xE0i", group: "logistics", prefix: "SV-CS", basePrice: 28e5, unit: "pallet/th\xE1ng", leadHours: 24, variants: [["Kho m\xE1t 2\u20136\xB0C cho kem b\u01A1", "Chilled 2-6C Bay"], ["Kho \u0111\xF4ng s\xE2u -18\xB0C", "Deep Freeze -18C"], ["Qu\u1EA3n l\xFD l\xF4 theo h\u1EA1n FEFO", "FEFO Lot Tracking"], ["Chia l\u1EBB \u0111\u01A1n theo chi nh\xE1nh", "Pick & Pack Dispatch"]] },
  { type: "Gia c\xF4ng bao b\xEC thi\u1EBFt k\u1EBF", group: "b2b", prefix: "SV-PK", basePrice: 32e5, unit: "500 h\u1ED9p", leadHours: 120, variants: [["H\u1ED9p b\xE1nh kem \xE9p kim v\xE0ng", "Gold Foil Cake Box"], ["T\xFAi gi\u1EA5y kraft c\xF3 quai", "Kraft Carry Bag"], ["Gi\u1EA5y n\u1EBFn in h\u1ECDa ti\u1EBFt ri\xEAng", "Branded Parchment"], ["Tem ni\xEAm phong ch\u1ED1ng m\u1EDF", "Tamper-Evident Seal"]] },
  { type: "S\u1EF1 ki\u1EC7n & Cu\u1ED9c thi ngh\u1EC1 b\xE1nh", group: "education", prefix: "SV-CP", basePrice: 12e5, unit: "su\u1EA5t \u0111\u0103ng k\xFD", leadHours: 48, variants: [["Thi l\xE0m b\xE1nh h\u1ECDc sinh ngh\u1EC1", "Student Baker Cup"], ["Giao l\u01B0u th\u1EE3 b\xE1nh to\xE0n qu\u1ED1c", "National Artisan Meetup"], ["Tr\u01B0ng b\xE0y b\xE1nh c\u01B0\u1EDBi m\xF9a v\u1EE5", "Bridal Cake Expo"], ["Talkshow xu h\u01B0\u1EDBng Bakery 2026", "Industry Trend Forum"]] },
  { type: "D\u1ECBch v\u1EE5 in \u1EA3nh \u0103n \u0111\u01B0\u1EE3c", group: "consumer", prefix: "SV-PRN", basePrice: 18e4, unit: "t\u1EDD A4", leadHours: 4, variants: [["In gi\u1EA5y \u0111\u01B0\u1EDDng cao c\u1EA5p", "Edible Sugar Sheet"], ["In gi\u1EA5y g\u1EA1o wafer m\u1ECFng", "Wafer Paper Print"], ["Ch\u1EC9nh m\xE0u logo th\u01B0\u01A1ng hi\u1EC7u", "Brand Color Match"], ["C\u1EAFt khu\xF4n tr\xF2n theo size", "Custom Die-Cut"]] },
  { type: "Ki\u1EC3m \u0111\u1ECBnh n\u0103ng l\u01B0\u1EE3ng & ESG", group: "technical", prefix: "SV-ES", basePrice: 29e5, unit: "x\u01B0\u1EDFng", leadHours: 72, variants: [["\u0110o ti\xEAu th\u1EE5 \u0111i\u1EC7n l\xF2 n\u01B0\u1EDBng", "Oven Energy Audit"], ["T\u1ED1i \u01B0u l\u1ECBch n\u01B0\u1EDBng gi\u1EA3m \u0111\u1EC9nh", "Off-Peak Bake Plan"], ["Chuy\u1EC3n \u0111\u1ED5i bao b\xEC xanh", "Plastic Reduction Plan"], ["Ch\u1EE9ng nh\u1EADn ti\u1EC7m b\xE1nh b\u1EC1n v\u1EEFng", "Green Bakery Badge"]] }
];
var SERVICE_DEFINITIONS = SERVICE_TYPE_SEEDS.flatMap(
  (s) => s.variants.map(([nameVi, nameEn], i) => ({
    code: `${s.prefix}-${i + 1}`,
    type: s.type,
    categoryGroup: s.group,
    nameVi,
    nameEn,
    startingPriceVnd: s.basePrice + i * Math.round(s.basePrice * 0.25),
    unit: s.unit,
    leadTimeHours: s.leadHours,
    summary: `D\u1ECBch v\u1EE5 "${nameVi}" thu\u1ED9c nh\xF3m ${s.type} do \u0111\u1ED1i t\xE1c x\xE1c th\u1EF1c BAKERA cung c\u1EA5p v\u1EDBi SLA r\xF5 r\xE0ng.`
  }))
);
var VIETNAM_PROVINCES_34 = [
  { code: "VN-HN", nameVi: "H\xE0 N\u1ED9i", nameEn: "Hanoi", region: "Mi\u1EC1n B\u1EAFc", type: "Th\xE0nh ph\u1ED1 TW", lat: 21.0278, lng: 105.8342, isMajorHub: true },
  { code: "VN-HP", nameVi: "H\u1EA3i Ph\xF2ng", nameEn: "Hai Phong", region: "Mi\u1EC1n B\u1EAFc", type: "Th\xE0nh ph\u1ED1 TW", lat: 20.8449, lng: 106.6881, isMajorHub: true },
  { code: "VN-QN", nameVi: "Qu\u1EA3ng Ninh", nameEn: "Quang Ninh", region: "Mi\u1EC1n B\u1EAFc", type: "T\u1EC9nh", lat: 20.9599, lng: 107.0425, isMajorHub: false },
  { code: "VN-BN", nameVi: "B\u1EAFc Ninh", nameEn: "Bac Ninh", region: "Mi\u1EC1n B\u1EAFc", type: "T\u1EC9nh", lat: 21.1861, lng: 106.0763, isMajorHub: false },
  { code: "VN-HY", nameVi: "H\u01B0ng Y\xEAn", nameEn: "Hung Yen", region: "Mi\u1EC1n B\u1EAFc", type: "T\u1EC9nh", lat: 20.6464, lng: 106.0511, isMajorHub: false },
  { code: "VN-NB", nameVi: "Ninh B\xECnh", nameEn: "Ninh Binh", region: "Mi\u1EC1n B\u1EAFc", type: "T\u1EC9nh", lat: 20.2506, lng: 105.9745, isMajorHub: false },
  { code: "VN-PT", nameVi: "Ph\xFA Th\u1ECD", nameEn: "Phu Tho", region: "Mi\u1EC1n B\u1EAFc", type: "T\u1EC9nh", lat: 21.3228, lng: 105.402, isMajorHub: false },
  { code: "VN-TN", nameVi: "Th\xE1i Nguy\xEAn", nameEn: "Thai Nguyen", region: "Mi\u1EC1n B\u1EAFc", type: "T\u1EC9nh", lat: 21.5942, lng: 105.8482, isMajorHub: false },
  { code: "VN-LS", nameVi: "L\u1EA1ng S\u01A1n", nameEn: "Lang Son", region: "Mi\u1EC1n B\u1EAFc", type: "T\u1EC9nh", lat: 21.8537, lng: 106.7615, isMajorHub: false },
  { code: "VN-CB", nameVi: "Cao B\u1EB1ng", nameEn: "Cao Bang", region: "Mi\u1EC1n B\u1EAFc", type: "T\u1EC9nh", lat: 22.6657, lng: 106.2579, isMajorHub: false },
  { code: "VN-TQ", nameVi: "Tuy\xEAn Quang", nameEn: "Tuyen Quang", region: "Mi\u1EC1n B\u1EAFc", type: "T\u1EC9nh", lat: 21.8236, lng: 105.2142, isMajorHub: false },
  { code: "VN-LC", nameVi: "L\xE0o Cai", nameEn: "Lao Cai", region: "Mi\u1EC1n B\u1EAFc", type: "T\u1EC9nh", lat: 22.4856, lng: 103.9707, isMajorHub: false },
  { code: "VN-SL", nameVi: "S\u01A1n La", nameEn: "Son La", region: "Mi\u1EC1n B\u1EAFc", type: "T\u1EC9nh", lat: 21.3256, lng: 103.9188, isMajorHub: false },
  { code: "VN-DB", nameVi: "\u0110i\u1EC7n Bi\xEAn", nameEn: "Dien Bien", region: "Mi\u1EC1n B\u1EAFc", type: "T\u1EC9nh", lat: 21.386, lng: 103.023, isMajorHub: false },
  { code: "VN-LCH", nameVi: "Lai Ch\xE2u", nameEn: "Lai Chau", region: "Mi\u1EC1n B\u1EAFc", type: "T\u1EC9nh", lat: 22.3964, lng: 103.4582, isMajorHub: false },
  { code: "VN-TH", nameVi: "Thanh H\xF3a", nameEn: "Thanh Hoa", region: "Mi\u1EC1n Trung", type: "T\u1EC9nh", lat: 19.8067, lng: 105.7852, isMajorHub: false },
  { code: "VN-NA", nameVi: "Ngh\u1EC7 An", nameEn: "Nghe An", region: "Mi\u1EC1n Trung", type: "T\u1EC9nh", lat: 18.6796, lng: 105.6813, isMajorHub: false },
  { code: "VN-HT", nameVi: "H\xE0 T\u0129nh", nameEn: "Ha Tinh", region: "Mi\u1EC1n Trung", type: "T\u1EC9nh", lat: 18.3559, lng: 105.8877, isMajorHub: false },
  { code: "VN-QT", nameVi: "Qu\u1EA3ng Tr\u1ECB", nameEn: "Quang Tri", region: "Mi\u1EC1n Trung", type: "T\u1EC9nh", lat: 16.7403, lng: 107.1855, isMajorHub: false },
  { code: "VN-HU", nameVi: "Hu\u1EBF", nameEn: "Hue", region: "Mi\u1EC1n Trung", type: "Th\xE0nh ph\u1ED1 TW", lat: 16.4637, lng: 107.5909, isMajorHub: true },
  { code: "VN-DN", nameVi: "\u0110\xE0 N\u1EB5ng", nameEn: "Da Nang", region: "Mi\u1EC1n Trung", type: "Th\xE0nh ph\u1ED1 TW", lat: 16.0544, lng: 108.2022, isMajorHub: true },
  { code: "VN-QNG", nameVi: "Qu\u1EA3ng Ng\xE3i", nameEn: "Quang Ngai", region: "Mi\u1EC1n Trung", type: "T\u1EC9nh", lat: 15.1214, lng: 108.8044, isMajorHub: false },
  { code: "VN-GL", nameVi: "Gia Lai", nameEn: "Gia Lai", region: "Mi\u1EC1n Trung", type: "T\u1EC9nh", lat: 13.9833, lng: 108, isMajorHub: false },
  { code: "VN-DL", nameVi: "\u0110\u1EAFk L\u1EAFk", nameEn: "Dak Lak", region: "Mi\u1EC1n Trung", type: "T\u1EC9nh", lat: 12.6667, lng: 108.05, isMajorHub: false },
  { code: "VN-KH", nameVi: "Kh\xE1nh H\xF2a", nameEn: "Khanh Hoa", region: "Mi\u1EC1n Trung", type: "T\u1EC9nh", lat: 12.2388, lng: 109.1967, isMajorHub: true },
  { code: "VN-LD", nameVi: "L\xE2m \u0110\u1ED3ng", nameEn: "Lam Dong", region: "Mi\u1EC1n Trung", type: "T\u1EC9nh", lat: 11.9404, lng: 108.4583, isMajorHub: true },
  { code: "VN-HCM", nameVi: "TP. H\u1ED3 Ch\xED Minh", nameEn: "Ho Chi Minh City", region: "Mi\u1EC1n Nam", type: "Th\xE0nh ph\u1ED1 TW", lat: 10.7769, lng: 106.7009, isMajorHub: true },
  { code: "VN-DNI", nameVi: "\u0110\u1ED3ng Nai", nameEn: "Dong Nai", region: "Mi\u1EC1n Nam", type: "T\u1EC9nh", lat: 10.9574, lng: 106.8427, isMajorHub: false },
  { code: "VN-TNI", nameVi: "T\xE2y Ninh", nameEn: "Tay Ninh", region: "Mi\u1EC1n Nam", type: "T\u1EC9nh", lat: 11.3352, lng: 106.1099, isMajorHub: false },
  { code: "VN-DT", nameVi: "\u0110\u1ED3ng Th\xE1p", nameEn: "Dong Thap", region: "Mi\u1EC1n Nam", type: "T\u1EC9nh", lat: 10.4938, lng: 105.6882, isMajorHub: false },
  { code: "VN-VL", nameVi: "V\u0129nh Long", nameEn: "Vinh Long", region: "Mi\u1EC1n Nam", type: "T\u1EC9nh", lat: 10.2537, lng: 105.9722, isMajorHub: false },
  { code: "VN-AG", nameVi: "An Giang", nameEn: "An Giang", region: "Mi\u1EC1n Nam", type: "T\u1EC9nh", lat: 10.5216, lng: 105.1259, isMajorHub: false },
  { code: "VN-CT", nameVi: "C\u1EA7n Th\u01A1", nameEn: "Can Tho", region: "Mi\u1EC1n Nam", type: "Th\xE0nh ph\u1ED1 TW", lat: 10.0452, lng: 105.7469, isMajorHub: true },
  { code: "VN-CM", nameVi: "C\xE0 Mau", nameEn: "Ca Mau", region: "Mi\u1EC1n Nam", type: "T\u1EC9nh", lat: 9.1768, lng: 105.1524, isMajorHub: false }
];

// src/domain/demoCatalog.ts
function normalizeSearchText(input) {
  return (input || "").toLowerCase().replace(/đ/g, "d").normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9\s]+/g, " ").replace(/\s+/g, " ").trim();
}
var IMAGE_BY_CATEGORY = {
  "Celebration Cakes": ["/src/assets/images/product_celebration_cake_1798177944958.jpg", "/src/assets/images/product_mousse_pastry_1798177947044.jpg"],
  "Croissants": ["/src/assets/images/product_croissant_viennoiserie_1798177943713.jpg", "/brand/bakera-thumbnail.jpg"],
  "Sourdough": ["/src/assets/images/product_sourdough_artisan_1798177945194.jpg", "/src/assets/images/hero_artisan_bakery_1798177944529.jpg"],
  "Mousse Cakes": ["/src/assets/images/product_mousse_pastry_1798177947044.jpg", "/src/assets/images/product_celebration_cake_1798177944958.jpg"],
  "Tarts": ["/src/assets/images/product_mousse_pastry_1798177947044.jpg", "/src/assets/images/product_croissant_viennoiserie_1798177943713.jpg"],
  "Baguettes": ["/src/assets/images/product_sourdough_artisan_1798177945194.jpg", "/src/assets/images/bakery_workshop_kitchen_1798177946578.jpg"],
  "Vietnamese Bakery": ["/src/assets/images/hero_artisan_bakery_1798177944529.jpg", "/src/assets/images/product_sourdough_artisan_1798177945194.jpg"],
  "Cookies": ["/src/assets/images/product_croissant_viennoiserie_1798177943713.jpg", "/src/assets/images/hero_artisan_bakery_1798177944529.jpg"],
  "Savory Bakery": ["/src/assets/images/product_sourdough_artisan_1798177945194.jpg", "/src/assets/images/product_croissant_viennoiserie_1798177943713.jpg"],
  "Healthy & Vegan": ["/src/assets/images/product_sourdough_artisan_1798177945194.jpg", "/src/assets/images/product_mousse_pastry_1798177947044.jpg"],
  "Gift Boxes": ["/brand/bakera-thumbnail.jpg", "/src/assets/images/product_celebration_cake_1798177944958.jpg"],
  "Seasonal Specials": ["/src/assets/images/product_celebration_cake_1798177944958.jpg", "/brand/bakera-thumbnail.jpg"],
  "Frozen Bakery Products": ["/src/assets/images/bakery_workshop_kitchen_1798177946578.jpg", "/src/assets/images/product_croissant_viennoiserie_1798177943713.jpg"],
  "Flour": ["/src/assets/images/bakery_workshop_kitchen_1798177946578.jpg", "/src/assets/images/product_sourdough_artisan_1798177945194.jpg"],
  "Dairy & Chocolate": ["/src/assets/images/product_mousse_pastry_1798177947044.jpg", "/src/assets/images/bakery_workshop_kitchen_1798177946578.jpg"],
  "Packaging": ["/brand/bakera-logo-cream.jpg", "/brand/bakera-thumbnail.jpg"],
  "Bakery Equipment": ["/src/assets/images/bakery_workshop_kitchen_1798177946578.jpg", "/src/assets/images/hero_artisan_bakery_1798177944529.jpg"],
  "Coffee Pairing": ["/src/assets/images/product_croissant_viennoiserie_1798177943713.jpg", "/src/assets/images/hero_artisan_bakery_1798177944529.jpg"]
};
var DEMO_PARTNERS = [
  { id: 901, name: "Maison Dor\xE9e Artisan (Demo)", slug: "maison-doree-demo", district: "Qu\u1EADn 1" },
  { id: 902, name: "L\xF2 Men T\u1EF1 Nhi\xEAn Saigon (Demo)", slug: "lo-men-tu-nhien-demo", district: "Th\u1EA3o \u0110i\u1EC1n" },
  { id: 903, name: "Ti\u1EC7m B\xE1nh M\xF9a Thu H\xE0 N\u1ED9i (Demo)", slug: "tiem-banh-mua-thu-demo", district: "T\xE2y H\u1ED3" },
  { id: 904, name: "\u0110\xE0 L\u1EA1t Patisserie Studio (Demo)", slug: "da-lat-patisserie-demo", district: "Ph\u01B0\u1EDDng 1" },
  { id: 905, name: "BAKERA Supply & OEM Hub (Demo)", slug: "bakera-oem-hub-demo", district: "B\xECnh Th\u1EA1nh" },
  { id: 906, name: "B\u1EBFp B\xE1nh H\u1EA1nh Ph\xFAc \u0110\xE0 N\u1EB5ng (Demo)", slug: "bep-banh-hanh-phuc-demo", district: "H\u1EA3i Ch\xE2u" }
];
var FLAVOR_MODIFIERS = [
  ["B\u01A1 Ph\xE1p AOP", "French AOP Butter", 0],
  ["Vani Madagascar", "Madagascar Vanilla", 15e3],
  ["Matcha Uji Nh\u1EADt", "Uji Matcha", 25e3],
  ["Socola \u0111en 70%", "Dark Chocolate 70%", 2e4],
  ["H\u1EA1t d\u1EBB c\u01B0\u1EDDi Rang", "Roasted Pistachio", 35e3],
  ["D\xE2u t\xE2y \u0110\xE0 L\u1EA1t", "Dalat Strawberry", 18e3],
  ["Caramel Mu\u1ED1i Bi\u1EC3n", "Salted Caramel", 12e3],
  ["Chanh d\xE2y & Xo\xE0i", "Passionfruit Mango", 16e3],
  ["H\u1EA1nh nh\xE2n N\u01B0\u1EDBng", "Toasted Almond", 22e3],
  ["Nguy\xEAn c\xE1m M\u1EADt ong", "Wholewheat Honey", 1e4]
];
var PRICE_BASE_BY_CAT = {
  "Celebration Cakes": { price: 48e4, unit: "\u1ED5", moq: 2, allergens: ["Gluten", "Dairy", "Eggs"] },
  "Croissants": { price: 58e3, unit: "chi\u1EBFc", moq: 12, allergens: ["Gluten", "Dairy", "Eggs"] },
  "Sourdough": { price: 115e3, unit: "\u1ED5 750g", moq: 6, allergens: ["Gluten"] },
  "Mousse Cakes": { price: 145e3, unit: "ph\u1EA7n", moq: 8, allergens: ["Gluten", "Dairy", "Eggs"] },
  "Tarts": { price: 95e3, unit: "chi\u1EBFc", moq: 10, allergens: ["Gluten", "Dairy", "Eggs"] },
  "Baguettes": { price: 42e3, unit: "\u1ED5", moq: 15, allergens: ["Gluten"] },
  "Vietnamese Bakery": { price: 68e3, unit: "h\u1ED9p", moq: 10, allergens: ["Gluten", "Eggs"] },
  "Cookies": { price: 85e3, unit: "h\u1ED9p 180g", moq: 12, allergens: ["Gluten", "Dairy", "Nuts"] },
  "Savory Bakery": { price: 52e3, unit: "chi\u1EBFc", moq: 15, allergens: ["Gluten", "Dairy"] },
  "Healthy & Vegan": { price: 125e3, unit: "\u1ED5 500g", moq: 8, allergens: ["Nuts"] },
  "Gift Boxes": { price: 42e4, unit: "h\u1ED9p qu\xE0", moq: 10, allergens: ["Gluten", "Dairy", "Nuts"] },
  "Seasonal Specials": { price: 36e4, unit: "h\u1ED9p", moq: 8, allergens: ["Gluten", "Eggs"] },
  "Frozen Bakery Products": { price: 68e4, unit: "th\xF9ng 30 chi\u1EBFc", moq: 3, allergens: ["Gluten", "Dairy"] },
  "Flour": { price: 54e4, unit: "bao 25kg", moq: 3, allergens: ["Gluten"] },
  "Dairy & Chocolate": { price: 39e4, unit: "g\xF3i 1kg", moq: 4, allergens: ["Dairy", "Soy"] },
  "Packaging": { price: 24e4, unit: "l\u1ED1c 50 h\u1ED9p", moq: 5, allergens: [] },
  "Bakery Equipment": { price: 295e4, unit: "b\u1ED9", moq: 1, allergens: [] },
  "Coffee Pairing": { price: 62e3, unit: "chi\u1EBFc", moq: 20, allergens: ["Gluten", "Dairy"] }
};
var REAL_CATEGORIES = MARKETPLACE_CATEGORIES.filter((c) => c.id !== "all");
var MAJOR_CITIES = VIETNAM_PROVINCES_34.filter((p) => p.isMajorHub).map((p) => p.nameVi);
var cachedCatalog = null;
function getDemoFallbackCatalog() {
  if (cachedCatalog) return cachedCatalog;
  const items = [];
  let seq = 1;
  for (const cat of REAL_CATEGORIES) {
    const imgs = IMAGE_BY_CATEGORY[cat.id] || ["/brand/bakera-thumbnail.jpg"];
    const baseCfg = PRICE_BASE_BY_CAT[cat.id] || { price: 95e3, unit: "chi\u1EBFc", moq: 6, allergens: ["Gluten"] };
    for (let i = 0; i < 30; i++) {
      const mod = FLAVOR_MODIFIERS[i % FLAVOR_MODIFIERS.length];
      const partner = DEMO_PARTNERS[(seq + i) % DEMO_PARTNERS.length];
      const city = MAJOR_CITIES[(seq + i) % MAJOR_CITIES.length];
      const tierStep = Math.floor(i / 10);
      const unitPrice = baseCfg.price + mod[2] + tierStep * Math.round(baseCfg.price * 0.14);
      const isRescue = !["Flour", "Dairy & Chocolate", "Packaging", "Bakery Equipment", "Frozen Bakery Products"].includes(cat.id) && i % 4 === 0;
      const tierLabelVi = tierStep === 0 ? "Ti\xEAu chu\u1EA9n" : tierStep === 1 ? "Signature" : "Reserve";
      const tierLabelEn = tierStep === 0 ? "Classic" : tierStep === 1 ? "Signature" : "Reserve";
      items.push({
        id: 1e4 + seq,
        organizationId: partner.id,
        slug: `demo-${cat.id.toLowerCase().replace(/[^a-z0-9]+/g, "-")}-${String(i + 1).padStart(2, "0")}`,
        sku: `BKD-${String(seq).padStart(4, "0")}`,
        name: `${cat.labelVi} \u2014 ${mod[0]} (${tierLabelVi})`,
        nameEn: `${cat.labelEn} \u2014 ${mod[1]} (${tierLabelEn})`,
        category: cat.id,
        subCategory: tierLabelEn,
        description: `[D\u1EEF li\u1EC7u Beta Demo] ${cat.description} Phi\xEAn b\u1EA3n ${mod[0]} tuy\u1EC3n ch\u1ECDn d\xE0nh cho b\u1EA3n xem tr\u01B0\u1EDBc kh\xF4ng k\u1EBFt n\u1ED1i DB.`,
        priceVnd: unitPrice,
        wholesalePriceVnd: Math.round(unitPrice * 0.78),
        moq: baseCfg.moq,
        unit: baseCfg.unit,
        servings: cat.id === "Celebration Cakes" ? 8 + tierStep * 4 : cat.id === "Gift Boxes" ? 6 + tierStep * 3 : 1,
        stockQty: 12 + seq * 7 % 45,
        imageUrl: imgs[i % imgs.length],
        rating: Number((4.5 + (seq + i) % 5 * 0.1).toFixed(1)),
        isFeatured: i < 2,
        isActive: true,
        isRescueEligible: isRescue,
        rescuePriceVnd: isRescue ? Math.round(unitPrice * 0.55) : null,
        rescuePickupWindow: isRescue ? "18:30 \u2013 20:30 h\xF4m nay" : null,
        allergens: baseCfg.allergens,
        dietary: cat.id === "Healthy & Vegan" ? ["\xCDt \u0111\u01B0\u1EDDng", "Healthy"] : ["N\u01B0\u1EDBng t\u01B0\u01A1i trong ng\xE0y"],
        variants: [
          { label: "Ti\xEAu chu\u1EA9n", priceDeltaVnd: 0 },
          { label: "H\u1ED9p qu\xE0 V\xE0ng Kem", priceDeltaVnd: 35e3 }
        ],
        bakeryName: partner.name,
        bakerySlug: partner.slug,
        bakeryCity: city,
        bakeryDistrict: partner.district,
        sameDayEligible: true,
        isDemoFallback: true
      });
      seq++;
    }
  }
  cachedCatalog = items;
  return items;
}

// src/db/seedScale.ts
import "dotenv/config";
import { eq as eq2 } from "drizzle-orm";
var STAGE_CONFIGS = {
  A: { stage: "A", bakeries: 60, suppliers: 30, branches: 100, products: 600 },
  B: { stage: "B", bakeries: 250, suppliers: 120, branches: 450, products: 5e3 }
};
var CITIES = [
  { city: "TP. H\u1ED3 Ch\xED Minh", lat: 10.7769, lng: 106.7009 },
  { city: "H\xE0 N\u1ED9i", lat: 21.0278, lng: 105.8342 },
  { city: "\u0110\xE0 N\u1EB5ng", lat: 16.0544, lng: 108.2022 },
  { city: "C\u1EA7n Th\u01A1", lat: 10.0452, lng: 105.7469 },
  { city: "\u0110\xE0 L\u1EA1t", lat: 11.9404, lng: 108.4583 },
  { city: "H\u1EA3i Ph\xF2ng", lat: 20.8449, lng: 106.6881 }
];
var CATEGORIES = ["bread", "pastry", "cake", "wholesale"];
var PRODUCT_IMAGES = [
  "/src/assets/images/hero_artisan_bakery_1798177944529.jpg",
  "/src/assets/images/product_croissant_viennoiserie_1798177943713.jpg",
  "/src/assets/images/product_celebration_cake_1798177944958.jpg",
  "/src/assets/images/product_sourdough_artisan_1798177945194.jpg",
  "/src/assets/images/product_mousse_pastry_1798177947044.jpg",
  "/src/assets/images/bakery_workshop_kitchen_1798177946578.jpg"
];
function deterministicOffset(seed) {
  const x = Math.sin(seed * 9301 + 49297) * 233280;
  return (x - Math.floor(x) - 0.5) * 0.08;
}
async function runScaleSeed(stage) {
  if (process.env.NODE_ENV === "production") {
    throw new Error("REFUSED: Synthetic demo seed cannot run when NODE_ENV=production.");
  }
  const cfg = STAGE_CONFIGS[stage];
  let insertedOrganizations = 0;
  let insertedBranches = 0;
  let insertedProducts = 0;
  const orgIds = [];
  const totalOrgs = cfg.bakeries + cfg.suppliers;
  for (let i = 1; i <= totalOrgs; i++) {
    const isSupplier = i > cfg.bakeries;
    const slug = `demo-stage-${stage.toLowerCase()}-${isSupplier ? "supplier" : "bakery"}-${String(i).padStart(4, "0")}`;
    const existing = await db.select().from(organizations).where(eq2(organizations.slug, slug)).limit(1);
    if (existing.length > 0) {
      orgIds.push(existing[0].id);
      continue;
    }
    const loc = CITIES[i % CITIES.length];
    const [created] = await db.insert(organizations).values({
      slug,
      name: isSupplier ? `[DEMO] Nh\xE0 cung c\u1EA5p B2B #${i - cfg.bakeries}` : `[DEMO] Ti\u1EC7m b\xE1nh th\u1EE7 c\xF4ng #${i}`,
      businessType: isSupplier ? "supplier" : i % 10 === 0 ? "factory" : "bakery",
      city: loc.city,
      district: `Qu\u1EADn ${i % 12 + 1}`,
      address: `S\u1ED1 ${10 + i % 190} \u0110\u01B0\u1EDDng M\u1EABu, ${loc.city}`,
      lat: Number((loc.lat + deterministicOffset(i)).toFixed(6)),
      lng: Number((loc.lng + deterministicOffset(i + 999)).toFixed(6)),
      rating: Number((4.4 + i % 6 * 0.1).toFixed(1)),
      verified: i % 3 !== 0,
      coverImage: PRODUCT_IMAGES[i % PRODUCT_IMAGES.length],
      description: `D\u1EEF li\u1EC7u m\xF4 ph\u1ECFng t\u1ED5ng h\u1EE3p Stage ${stage} (kh\xF4ng ph\u1EA3i d\u1EEF li\u1EC7u s\u1EA3n xu\u1EA5t th\u1EADt).`
    }).returning();
    orgIds.push(created.id);
    insertedOrganizations++;
  }
  for (let b = 1; b <= cfg.branches; b++) {
    const orgId = orgIds[(b - 1) % orgIds.length];
    const branchName = `[DEMO ${stage}] Chi nh\xE1nh #${b}`;
    const loc = CITIES[b % CITIES.length];
    const existing = await db.select().from(branches).where(eq2(branches.name, branchName)).limit(1);
    if (existing.length > 0) continue;
    await db.insert(branches).values({
      organizationId: orgId,
      name: branchName,
      code: `DEMO-${stage}-BR-${String(b).padStart(4, "0")}`,
      city: loc.city,
      district: `Qu\u1EADn ${b % 12 + 1}`,
      address: `${b} \u0110\u01B0\u1EDDng Chi Nh\xE1nh Demo, ${loc.city}`,
      lat: Number((loc.lat + deterministicOffset(b + 5e3)).toFixed(6)),
      lng: Number((loc.lng + deterministicOffset(b + 8e3)).toFixed(6)),
      openingHours: "06:30 - 21:30",
      isActive: true
    });
    insertedBranches++;
  }
  for (let p = 1; p <= cfg.products; p++) {
    const slug = `demo-${stage.toLowerCase()}-sku-${String(p).padStart(5, "0")}`;
    const existing = await db.select().from(products).where(eq2(products.slug, slug)).limit(1);
    if (existing.length > 0) continue;
    const orgId = orgIds[(p - 1) % Math.min(cfg.bakeries, orgIds.length)];
    const cat = CATEGORIES[p % CATEGORIES.length];
    const unitPrice = 35e3 + p % 15 * 15e3;
    await db.insert(products).values({
      organizationId: orgId,
      sku: `DEMO-${stage}-${String(p).padStart(5, "0")}`,
      slug,
      name: `[DEMO] S\u1EA3n ph\u1EA9m b\xE1nh m\u1EABu #${p}`,
      nameEn: `[DEMO] Artisan Bakery SKU #${p}`,
      category: cat,
      priceVnd: unitPrice,
      wholesalePriceVnd: Math.round(unitPrice * 0.78),
      moq: cat === "wholesale" ? 20 : 1,
      costVnd: Math.round(unitPrice * 0.42),
      stockQty: 15 + p % 40,
      imageUrl: PRODUCT_IMAGES[p % PRODUCT_IMAGES.length],
      description: `S\u1EA3n ph\u1EA9m m\xF4 ph\u1ECFng Stage ${stage} ph\u1EE5c v\u1EE5 ki\u1EC3m th\u1EED t\u1EA3i v\xE0 t\xECm ki\u1EBFm.`,
      allergensJson: JSON.stringify(["Gluten", "Dairy"])
    });
    insertedProducts++;
  }
  return { stage, insertedOrganizations, insertedBranches, insertedProducts };
}
if (import.meta.url === `file://${process.argv[1]}`) {
  const stageArg = process.argv.find((a) => a.startsWith("--stage="))?.split("=")[1];
  const confirmed = process.argv.includes("--confirm-demo");
  if (!confirmed || stageArg !== "A" && stageArg !== "B") {
    console.error("Usage: npx tsx src/db/seedScale.ts --stage=A|B --confirm-demo");
    process.exit(1);
  }
  runScaleSeed(stageArg).then((res) => {
    console.log("BAKERA deterministic scale seed complete:", res);
    process.exit(0);
  }).catch((err) => {
    console.error(err);
    process.exit(1);
  });
}

// src/server/app.ts
var activeSeedTask = null;
function isBetaFallbackAllowed() {
  if (process.env["ALLOW_BETA_DEMO_FALLBACK"] === "true") return true;
  if (process.env["COMMERCIAL_PRODUCTION"] === "true") return false;
  return getDatabaseConfigSummary().host === "unconfigured";
}
function applyMarketplaceFilters(sourceList, query) {
  const category = typeof query.category === "string" ? query.category.trim() : "";
  const subCategory = typeof query.subCategory === "string" ? query.subCategory.trim() : "";
  const city = typeof query.city === "string" ? query.city.trim() : "";
  const search = typeof query.search === "string" ? query.search.trim() : "";
  const rescue = query.rescue === "true";
  const featured = query.featured === "true";
  const wholesale = query.wholesale === "true";
  const minPrice = query.minPrice !== void 0 && query.minPrice !== "" ? Number(query.minPrice) : null;
  const maxPrice = query.maxPrice !== void 0 && query.maxPrice !== "" ? Number(query.maxPrice) : null;
  const sort = typeof query.sort === "string" ? query.sort : "featured";
  const rawPage = Number(query.page);
  const rawLimit = Number(query.limit);
  const page = Number.isFinite(rawPage) && rawPage >= 1 ? Math.floor(rawPage) : 1;
  const limit = Number.isFinite(rawLimit) && rawLimit >= 1 ? Math.min(100, Math.floor(rawLimit)) : 24;
  let list = [...sourceList];
  if (category && category !== "all") {
    const catNorm = normalizeSearchText(category);
    list = list.filter(
      (p) => normalizeSearchText(p.category) === catNorm || normalizeSearchText(p.subCategory) === catNorm
    );
  }
  if (subCategory && subCategory !== "all") {
    const subNorm = normalizeSearchText(subCategory);
    list = list.filter((p) => normalizeSearchText(p.subCategory).includes(subNorm));
  }
  if (city && city !== "all") {
    const cityNorm = normalizeSearchText(city);
    list = list.filter((p) => normalizeSearchText(p.bakeryCity) === cityNorm);
  }
  if (search) {
    const q = normalizeSearchText(search);
    list = list.filter(
      (p) => normalizeSearchText(p.name).includes(q) || normalizeSearchText(p.nameEn).includes(q) || normalizeSearchText(p.category).includes(q) || normalizeSearchText(p.subCategory).includes(q) || normalizeSearchText(p.bakeryName).includes(q) || normalizeSearchText(p.description).includes(q)
    );
  }
  if (rescue) list = list.filter((p) => p.isRescueEligible && p.stockQty > 0 && p.rescuePriceVnd);
  if (featured) list = list.filter((p) => p.isFeatured);
  if (wholesale) list = list.filter((p) => p.moq >= 2);
  if (minPrice !== null && Number.isFinite(minPrice) && minPrice >= 0) {
    list = list.filter((p) => (rescue && p.rescuePriceVnd ? p.rescuePriceVnd : wholesale ? p.wholesalePriceVnd : p.priceVnd) >= minPrice);
  }
  if (maxPrice !== null && Number.isFinite(maxPrice) && maxPrice > 0) {
    list = list.filter((p) => (rescue && p.rescuePriceVnd ? p.rescuePriceVnd : wholesale ? p.wholesalePriceVnd : p.priceVnd) <= maxPrice);
  }
  switch (sort) {
    case "price_asc":
      list.sort((a, b) => a.priceVnd - b.priceVnd);
      break;
    case "price_desc":
      list.sort((a, b) => b.priceVnd - a.priceVnd);
      break;
    case "rating":
      list.sort((a, b) => b.rating - a.rating || Number(b.isFeatured) - Number(a.isFeatured));
      break;
    case "newest":
      list.sort((a, b) => b.id - a.id);
      break;
    case "featured":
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
var idempotencyStore = /* @__PURE__ */ new Map();
function checkIdempotency(key) {
  if (!key) return null;
  const hit = idempotencyStore.get(key);
  if (!hit) return null;
  if (Date.now() - hit.createdAt > 15 * 60 * 1e3) {
    idempotencyStore.delete(key);
    return null;
  }
  return hit;
}
function saveIdempotency(key, statusCode, body) {
  if (!key) return;
  if (idempotencyStore.size > 500) {
    const oldest = idempotencyStore.keys().next().value;
    if (oldest) idempotencyStore.delete(oldest);
  }
  idempotencyStore.set(key, { statusCode, body, createdAt: Date.now() });
}
function sanitizeOrgForPublic(org) {
  if (org.hideExactAddress) {
    return {
      ...org,
      address: `Khu v\u1EF1c ${org.district}, ${org.city} (B\u1EA3o m\u1EADt \u0111\u1ECBa ch\u1EC9 Home Baker)`
    };
  }
  return org;
}
async function withSeed(fn) {
  await ensureSeeded();
  return fn();
}
function createApp() {
  const app = express();
  app.use(express.json({ limit: "2mb" }));
  app.use((_req, res, next) => {
    res.setHeader("X-Content-Type-Options", "nosniff");
    res.setHeader("Referrer-Policy", "strict-origin-when-cross-origin");
    res.setHeader("Permissions-Policy", "camera=(), microphone=()");
    next();
  });
  app.get("/api/health", (_req, res) => {
    const dbSummary = getDatabaseConfigSummary();
    res.json({
      status: "ok",
      version: "1.1.0",
      service: "BAKERA Global Bakery Industry Ecosystem",
      demoMode: isDemoModeEnabled(),
      firebaseVerifier: "node-crypto-rs256",
      betaDemoFallbackAllowed: isBetaFallbackAllowed(),
      languages: SUPPORTED_LOCALES,
      intelligenceEnginesCount: SIXTEEN_INTELLIGENCE_ENGINES.length,
      taxonomyCount: PRODUCT_TAXONOMY.length,
      servicesCount: SERVICE_DEFINITIONS.length,
      provincesCount: VIETNAM_PROVINCES_34.length,
      databaseMode: dbSummary.mode,
      databaseConfigured: dbSummary.host !== "unconfigured",
      serverless: dbSummary.serverless,
      payos: getPayosConfigStatus().mode,
      email: getEmailProviderStatus().mode,
      timestamp: (/* @__PURE__ */ new Date()).toISOString()
    });
  });
  app.get("/api/me", requireAuth, async (req, res) => {
    try {
      await ensureSeeded();
      if (req.isDemoSession && !req.dbUserId) {
        res.json({
          user: {
            id: 0,
            uid: "demo-sandbox",
            email: "demo@bakera.vn",
            fullName: "BAKERA Demo Sandbox",
            loyaltyPoints: 1250,
            membershipTier: "Artisan",
            activeRole: req.activeRole || "consumer",
            activeOrgId: req.activeOrgId || 1,
            preferredLang: "vi"
          },
          memberships: req.memberships || [],
          demoMode: true,
          roles: BAKERA_ROLES
        });
        return;
      }
      const [user] = await db.select().from(users).where(eq3(users.id, req.dbUserId)).limit(1);
      res.json({
        user: {
          ...user,
          activeRole: req.activeRole,
          activeOrgId: req.activeOrgId
        },
        memberships: req.memberships || [],
        demoMode: isDemoModeEnabled(),
        roles: BAKERA_ROLES
      });
    } catch (error) {
      console.error("GET /api/me failed:", error);
      res.status(500).json({ error: "Unable to load user profile." });
    }
  });
  const UpdatePreferencesSchema = z.object({
    fullName: z.string().min(2).max(120).optional(),
    phone: z.string().max(25).optional(),
    preferredLang: z.enum(["vi", "en", "zh-CN", "ja", "ko", "es"]).optional(),
    activeRole: z.string().min(2).max(40).optional(),
    activeOrgId: z.number().int().positive().nullable().optional()
  });
  app.patch("/api/me/preferences", requireAuth, async (req, res) => {
    try {
      const parsed = UpdatePreferencesSchema.safeParse(req.body);
      if (!parsed.success) {
        res.status(400).json({ error: "Invalid preference payload.", details: parsed.error.flatten() });
        return;
      }
      const data = parsed.data;
      const isAdmin = isPlatformAdminRole(req.activeRole);
      const memberships = req.memberships || [];
      if (data.activeRole !== void 0) {
        if (!isValidRoleId(data.activeRole)) {
          res.status(400).json({ error: "Unsupported role identifier." });
          return;
        }
        if (!canAssignOwnRole(data.activeRole, memberships, isAdmin)) {
          res.status(403).json({
            error: `Forbidden: You cannot assign role "${data.activeRole}" without server-verified organization membership.`,
            code: "ROLE_ESCALATION_BLOCKED"
          });
          return;
        }
      }
      if (data.activeOrgId !== void 0 && data.activeOrgId !== null) {
        if (!isAdmin && !memberships.some((m) => m.organizationId === data.activeOrgId)) {
          res.status(403).json({
            error: "Forbidden: You are not a verified member of the requested organization.",
            code: "CROSS_TENANT_DENIED"
          });
          return;
        }
      }
      if (!req.dbUserId) {
        res.json({
          user: {
            uid: "demo-sandbox",
            activeRole: data.activeRole || req.activeRole,
            preferredLang: data.preferredLang || "vi"
          }
        });
        return;
      }
      const [updated] = await db.update(users).set({
        ...data.fullName ? { fullName: data.fullName } : {},
        ...data.phone !== void 0 ? { phone: data.phone } : {},
        ...data.preferredLang ? { preferredLang: data.preferredLang } : {},
        ...data.activeRole ? { activeRole: data.activeRole } : {},
        ...data.activeOrgId !== void 0 ? { activeOrgId: data.activeOrgId } : {},
        updatedAt: /* @__PURE__ */ new Date()
      }).where(eq3(users.id, req.dbUserId)).returning();
      res.json({ user: updated });
    } catch (error) {
      console.error("PATCH /api/me/preferences failed:", error);
      res.status(500).json({ error: "Unable to save preferences." });
    }
  });
  const RegisterOrgSchema = z.object({
    name: z.string().min(3).max(120),
    businessType: z.enum(["bakery", "home_baker", "factory", "supplier", "equipment_vendor", "franchise", "academy"]).default("bakery"),
    city: z.string().min(2).max(60),
    district: z.string().min(2).max(60),
    address: z.string().min(4).max(200),
    hideExactAddress: z.boolean().default(false),
    description: z.string().min(10).max(800).default("\u0110\u1ED1i t\xE1c BAKERA \u0111ang ho\u1EA1t \u0111\u1ED9ng.")
  });
  app.post("/api/organizations/register", requireAuth, async (req, res) => {
    try {
      await ensureSeeded();
      const parsed = RegisterOrgSchema.safeParse(req.body);
      if (!parsed.success) {
        res.status(400).json({ error: "Invalid organization registration data.", details: parsed.error.flatten() });
        return;
      }
      if (!req.dbUserId) {
        res.status(403).json({ error: "Sign in with a real account to register an organization." });
        return;
      }
      const d = parsed.data;
      const slug = `${d.name.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "")}-${Date.now().toString().slice(-4)}`;
      const created = await db.transaction(async (tx) => {
        const [org] = await tx.insert(organizations).values({
          slug,
          name: d.name,
          businessType: d.businessType,
          city: d.city,
          district: d.district,
          address: d.address,
          hideExactAddress: d.businessType === "home_baker" ? true : d.hideExactAddress,
          lat: 10.7769,
          lng: 106.7009,
          verified: false,
          subscriptionPlan: d.businessType === "home_baker" ? "home_baker" : "starter_bakery",
          coverImage: "/src/assets/images/hero_artisan_bakery_1798177944529.jpg",
          description: d.description
        }).returning();
        const assignedRole = d.businessType === "home_baker" ? "home_baker" : d.businessType === "supplier" ? "supplier" : d.businessType === "equipment_vendor" ? "equipment_vendor" : "bakery_owner";
        await tx.insert(organizationMembers).values({
          organizationId: org.id,
          userId: req.dbUserId,
          role: assignedRole,
          branchName: "Flagship",
          status: "active"
        });
        await tx.insert(branches).values({
          organizationId: org.id,
          name: `${d.name} \u2014 Chi nh\xE1nh ch\xEDnh`,
          code: `BR-${org.id}-01`,
          city: d.city,
          district: d.district,
          address: d.address,
          lat: 10.7769,
          lng: 106.7009
        });
        await tx.update(users).set({ activeRole: assignedRole, activeOrgId: org.id, updatedAt: /* @__PURE__ */ new Date() }).where(eq3(users.id, req.dbUserId));
        await tx.insert(auditLogs).values({
          organizationId: org.id,
          actorUid: req.user?.uid || "user",
          actorEmail: req.user?.email || "member@bakera.vn",
          actorRole: assignedRole,
          action: "ORGANIZATION_REGISTERED",
          resourceType: "organization",
          resourceId: String(org.id),
          detailsJson: JSON.stringify({ name: org.name, businessType: org.businessType })
        });
        return { org, assignedRole };
      });
      res.status(201).json({ organization: created.org, assignedRole: created.assignedRole });
    } catch (error) {
      console.error("POST /api/organizations/register failed:", error);
      res.status(500).json({ error: "Failed to register organization." });
    }
  });
  app.post("/api/account/delete-request", requireAuth, async (req, res) => {
    try {
      await ensureSeeded();
      await db.insert(auditLogs).values({
        organizationId: req.activeOrgId ?? null,
        actorUid: req.user?.uid ?? "member",
        actorEmail: req.user?.email ?? "member@bakera.vn",
        actorRole: req.activeRole ?? "consumer",
        action: "ACCOUNT_DELETION_REQUESTED",
        resourceType: "user",
        resourceId: String(req.dbUserId ?? req.user?.uid ?? "unknown"),
        detailsJson: JSON.stringify({ reason: String(req.body?.reason || "User requested account deletion") })
      });
      res.json({
        status: "deletion_request_logged",
        message: "Y\xEAu c\u1EA7u x\xF3a t\xE0i kho\u1EA3n \u0111\xE3 \u0111\u01B0\u1EE3c ghi nh\u1EADn v\xE0o nh\u1EADt k\xFD ki\u1EC3m to\xE1n v\xE0 s\u1EBD x\u1EED l\xFD theo quy \u0111\u1ECBnh b\u1EA3o v\u1EC7 d\u1EEF li\u1EC7u."
      });
    } catch (error) {
      console.error("POST /api/account/delete-request failed:", error);
      res.status(500).json({ error: "Unable to submit account deletion request." });
    }
  });
  app.get("/api/organizations", async (req, res) => {
    try {
      const type = typeof req.query.type === "string" ? req.query.type : "";
      const city = typeof req.query.city === "string" ? req.query.city : "";
      const search = typeof req.query.search === "string" ? req.query.search.trim().toLowerCase() : "";
      const lat = req.query.lat ? Number(req.query.lat) : null;
      const lng = req.query.lng ? Number(req.query.lng) : null;
      const maxDistanceKm = req.query.maxDistanceKm ? Number(req.query.maxDistanceKm) : null;
      const rows = await withSeed(() => db.select().from(organizations).orderBy(desc(organizations.rating)));
      let filtered = rows.map(sanitizeOrgForPublic);
      if (type && type !== "all") filtered = filtered.filter((o) => o.businessType === type);
      if (city && city !== "all") filtered = filtered.filter((o) => o.city === city);
      if (search) {
        filtered = filtered.filter(
          (o) => o.name.toLowerCase().includes(search) || o.city.toLowerCase().includes(search) || o.district.toLowerCase().includes(search) || o.description.toLowerCase().includes(search)
        );
      }
      let enriched = filtered.map((o) => ({
        ...o,
        certifications: JSON.parse(o.certificationsJson || "[]"),
        capabilities: JSON.parse(o.capabilitiesJson || "[]"),
        distanceKm: lat !== null && lng !== null ? haversineDistanceKm(lat, lng, o.lat, o.lng) : null
      }));
      if (maxDistanceKm !== null && Number.isFinite(maxDistanceKm) && lat !== null && lng !== null) {
        enriched = enriched.filter((o) => (o.distanceKm ?? 999) <= maxDistanceKm);
      }
      if (lat !== null && lng !== null) {
        enriched.sort((a, b) => (a.distanceKm ?? 999) - (b.distanceKm ?? 999));
      }
      res.json({ organizations: enriched, total: enriched.length });
    } catch (error) {
      console.error("GET /api/organizations failed:", error);
      res.status(500).json({ error: "Failed to load organizations." });
    }
  });
  app.get("/api/organizations/:slug", async (req, res) => {
    try {
      const slug = req.params.slug;
      const [org] = await withSeed(
        () => db.select().from(organizations).where(eq3(organizations.slug, slug)).limit(1)
      );
      if (!org) {
        res.status(404).json({ error: "Bakery organization not found." });
        return;
      }
      const orgBranches = await db.select().from(branches).where(eq3(branches.organizationId, org.id));
      const orgProducts = await db.select().from(products).where(eq3(products.organizationId, org.id));
      res.json({
        organization: {
          ...sanitizeOrgForPublic(org),
          certifications: JSON.parse(org.certificationsJson || "[]"),
          capabilities: JSON.parse(org.capabilitiesJson || "[]")
        },
        branches: orgBranches,
        products: orgProducts
      });
    } catch (error) {
      console.error("GET /api/organizations/:slug failed:", error);
      res.status(500).json({ error: "Failed to load bakery profile." });
    }
  });
  app.get("/api/products", async (req, res) => {
    const dbSummary = getDatabaseConfigSummary();
    const fallbackAllowed = isBetaFallbackAllowed();
    if (dbSummary.host === "unconfigured") {
      if (fallbackAllowed) {
        const result = applyMarketplaceFilters(getDemoFallbackCatalog(), req.query);
        res.json({
          products: result.paged,
          total: result.total,
          page: result.page,
          limit: result.limit,
          totalPages: result.totalPages,
          source: "demo_fallback",
          isDemoFallback: true,
          checkoutDisabled: true,
          notice: "\u0110ang hi\u1EC3n th\u1ECB danh m\u1EE5c Beta Demo ch\u1EC9 \u0111\u1ECDc (ch\u01B0a c\u1EA5u h\xECnh DATABASE_URL tr\xEAn m\xF4i tr\u01B0\u1EDDng n\xE0y). Thanh to\xE1n t\u1EA1m t\u1EAFt \u0111\u1EC3 b\u1EA3o to\xE0n d\u1EEF li\u1EC7u th\u01B0\u01A1ng m\u1EA1i.",
          categories: MARKETPLACE_CATEGORIES
        });
        return;
      }
      res.status(503).json({
        error: "C\u01A1 s\u1EDF d\u1EEF li\u1EC7u PostgreSQL ch\u01B0a \u0111\u01B0\u1EE3c c\u1EA5u h\xECnh tr\xEAn m\xE1y ch\u1EE7.",
        code: "DATABASE_NOT_CONFIGURED",
        products: [],
        total: 0
      });
      return;
    }
    try {
      const [allProducts, allOrgs, activeRecalls] = await withSeed(
        () => Promise.all([
          db.select().from(products).orderBy(desc(products.isFeatured), desc(products.rating)),
          db.select().from(organizations),
          db.select().from(foodPassports).where(eq3(foodPassports.recallStatus, "active_recall"))
        ])
      );
      const recalledNames = new Set(activeRecalls.map((fp) => fp.productName.toLowerCase()));
      const orgById = new Map(allOrgs.map((o) => [o.id, sanitizeOrgForPublic(o)]));
      const list = allProducts.filter((p) => p.isActive && !recalledNames.has(p.name.toLowerCase())).map((p) => {
        const org = orgById.get(p.organizationId);
        return {
          ...p,
          allergens: JSON.parse(p.allergensJson || "[]"),
          dietary: JSON.parse(p.dietaryJson || "[]"),
          variants: JSON.parse(p.variantsJson || "[]"),
          bakeryName: org?.name ?? "BAKERA Partner",
          bakerySlug: org?.slug ?? "",
          bakeryCity: org?.city ?? "TP. H\u1ED3 Ch\xED Minh",
          bakeryDistrict: org?.district ?? "",
          sameDayEligible: org?.sameDayEligible ?? false,
          isDemoFallback: false
        };
      });
      const result = applyMarketplaceFilters(list, req.query);
      res.json({
        products: result.paged,
        total: result.total,
        page: result.page,
        limit: result.limit,
        totalPages: result.totalPages,
        source: "postgresql",
        isDemoFallback: false,
        checkoutDisabled: false,
        categories: MARKETPLACE_CATEGORIES
      });
    } catch (error) {
      console.error("GET /api/products failed:", error);
      if (process.env["ALLOW_BETA_DEMO_FALLBACK"] === "true") {
        const result = applyMarketplaceFilters(getDemoFallbackCatalog(), req.query);
        res.json({
          products: result.paged,
          total: result.total,
          page: result.page,
          limit: result.limit,
          totalPages: result.totalPages,
          source: "demo_fallback",
          isDemoFallback: true,
          checkoutDisabled: true,
          notice: "K\u1EBFt n\u1ED1i PostgreSQL t\u1EA1m th\u1EDDi gi\xE1n \u0111o\u1EA1n \u2014 \u0111ang hi\u1EC3n th\u1ECB danh m\u1EE5c Beta Demo ch\u1EC9 \u0111\u1ECDc. Thanh to\xE1n t\u1EA1m kh\xF3a.",
          categories: MARKETPLACE_CATEGORIES
        });
        return;
      }
      res.status(503).json({
        error: "Kh\xF4ng th\u1EC3 k\u1EBFt n\u1ED1i c\u01A1 s\u1EDF d\u1EEF li\u1EC7u s\u1EA3n ph\u1EA9m. Vui l\xF2ng th\u1EED l\u1EA1i sau \xEDt ph\xFAt.",
        code: "DATABASE_UNAVAILABLE",
        products: [],
        total: 0
      });
    }
  });
  app.get("/api/products/:slug", async (req, res) => {
    const slug = req.params.slug;
    const dbSummary = getDatabaseConfigSummary();
    if (dbSummary.host === "unconfigured") {
      if (isBetaFallbackAllowed()) {
        const demoItem = getDemoFallbackCatalog().find((p) => p.slug === slug);
        if (!demoItem) {
          res.status(404).json({ error: "Product not found." });
          return;
        }
        res.json({
          product: demoItem,
          organization: {
            id: demoItem.organizationId,
            slug: demoItem.bakerySlug,
            name: demoItem.bakeryName,
            city: demoItem.bakeryCity,
            district: demoItem.bakeryDistrict,
            verified: false,
            description: "\u0110\u1ED1i t\xE1c m\xF4 ph\u1ECFng trong ch\u1EBF \u0111\u1ED9 Beta Demo ch\u1EC9 \u0111\u1ECDc."
          },
          isDemoFallback: true,
          checkoutDisabled: true
        });
        return;
      }
      res.status(503).json({ error: "Database is not configured.", code: "DATABASE_NOT_CONFIGURED" });
      return;
    }
    try {
      const [product] = await withSeed(
        () => db.select().from(products).where(eq3(products.slug, slug)).limit(1)
      );
      if (!product) {
        res.status(404).json({ error: "Product not found." });
        return;
      }
      const [org] = await db.select().from(organizations).where(eq3(organizations.id, product.organizationId)).limit(1);
      res.json({
        product: {
          ...product,
          allergens: JSON.parse(product.allergensJson || "[]"),
          dietary: JSON.parse(product.dietaryJson || "[]"),
          variants: JSON.parse(product.variantsJson || "[]")
        },
        organization: org ? sanitizeOrgForPublic(org) : null,
        isDemoFallback: false,
        checkoutDisabled: false
      });
    } catch (error) {
      console.error("GET /api/products/:slug failed:", error);
      res.status(503).json({ error: "Failed to load product detail.", code: "DATABASE_UNAVAILABLE" });
    }
  });
  app.get("/api/public/taxonomy", (req, res) => {
    const family = typeof req.query.family === "string" ? req.query.family.trim() : "";
    const search = typeof req.query.search === "string" ? normalizeSearchText(req.query.search) : "";
    let items = PRODUCT_TAXONOMY;
    if (family && family !== "all") {
      items = items.filter((r) => r.family === family);
    }
    if (search) {
      items = items.filter(
        (r) => normalizeSearchText(r.nameVi).includes(search) || normalizeSearchText(r.nameEn).includes(search) || normalizeSearchText(r.subCategory).includes(search) || normalizeSearchText(r.code).includes(search)
      );
    }
    const families = Array.from(new Set(PRODUCT_TAXONOMY.map((t) => t.family)));
    res.json({
      categories: MARKETPLACE_CATEGORIES,
      families,
      taxonomy: items,
      total: items.length
    });
  });
  app.get("/api/public/services", (req, res) => {
    const group = typeof req.query.group === "string" ? req.query.group.trim() : "";
    const search = typeof req.query.search === "string" ? normalizeSearchText(req.query.search) : "";
    let items = SERVICE_DEFINITIONS;
    if (group && group !== "all") {
      items = items.filter((s) => s.categoryGroup === group);
    }
    if (search) {
      items = items.filter(
        (s) => normalizeSearchText(s.nameVi).includes(search) || normalizeSearchText(s.nameEn).includes(search) || normalizeSearchText(s.type).includes(search)
      );
    }
    res.json({ services: items, total: items.length });
  });
  app.get("/api/public/provinces", (req, res) => {
    const region = typeof req.query.region === "string" ? req.query.region.trim() : "";
    const items = region && region !== "all" ? VIETNAM_PROVINCES_34.filter((p) => p.region === region) : VIETNAM_PROVINCES_34;
    res.json({ provinces: items, total: items.length });
  });
  app.get("/api/public/demo-catalog", (req, res) => {
    const result = applyMarketplaceFilters(getDemoFallbackCatalog(), req.query);
    res.json({
      products: result.paged,
      total: result.total,
      page: result.page,
      limit: result.limit,
      totalPages: result.totalPages,
      source: "demo_fallback",
      isDemoFallback: true,
      checkoutDisabled: true,
      categories: MARKETPLACE_CATEGORIES
    });
  });
  app.get("/api/public/recipes", async (_req, res) => {
    try {
      const rows = await withSeed(() => db.select().from(recipes).where(eq3(recipes.status, "approved")).orderBy(desc(recipes.createdAt)));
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
          allergens: JSON.parse(r.allergensJson || "[]"),
          ingredients: JSON.parse(r.ingredientsJson || "[]").map(
            ({ name, quantity, unit, isFlour }) => ({ name, quantity, unit, isFlour })
          )
        }))
      });
    } catch (error) {
      console.error("GET /api/public/recipes failed:", error);
      res.status(500).json({ error: "Failed to load public recipe library." });
    }
  });
  app.get("/api/cake-designs", optionalAuth, async (req, res) => {
    try {
      const rows = await withSeed(() => db.select().from(cakeDesigns).orderBy(desc(cakeDesigns.createdAt)).limit(30));
      res.json({ designs: rows });
    } catch (error) {
      console.error("GET /api/cake-designs failed:", error);
      res.status(500).json({ error: "Failed to load saved cake designs." });
    }
  });
  const CreateCakeDesignSchema = z.object({
    title: z.string().min(2).max(160),
    shape: z.enum(["round", "square", "heart", "hexagon"]),
    sizeCm: z.number().int().min(14).max(36),
    tiers: z.number().int().min(1).max(4),
    sponge: z.string().min(2).max(60),
    filling: z.string().min(2).max(60),
    frosting: z.string().min(2).max(60),
    decoration: z.string().min(2).max(60),
    colorHex: z.string().regex(/^#[0-9A-Fa-f]{6}$/),
    accentHex: z.string().regex(/^#[0-9A-Fa-f]{6}$/),
    inscription: z.string().max(80).default(""),
    budgetVnd: z.number().int().min(2e5).max(5e7),
    eventDate: z.string().min(8).max(20),
    dietaryNotes: z.string().max(200).default(""),
    allergenNotes: z.string().max(200).default(""),
    fulfillmentType: z.enum(["delivery", "pickup"]).default("delivery"),
    aiConceptNote: z.string().max(2e3).default("")
  });
  app.post("/api/cake-designs", optionalAuth, async (req, res) => {
    try {
      await ensureSeeded();
      const parsed = CreateCakeDesignSchema.safeParse(req.body);
      if (!parsed.success) {
        res.status(400).json({ error: "Invalid cake design parameters.", details: parsed.error.flatten() });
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
        fulfillmentType: d.fulfillmentType
      });
      const [created] = await db.insert(cakeDesigns).values({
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
        aiConceptNote: d.aiConceptNote
      }).returning();
      res.status(201).json({ design: created, estimate });
    } catch (error) {
      console.error("POST /api/cake-designs failed:", error);
      res.status(500).json({ error: "Failed to save cake design." });
    }
  });
  app.post("/api/ai/cake-concept", async (req, res) => {
    try {
      const body = req.body ?? {};
      const result = await generateCakeConceptWithGemini({
        shape: String(body.shape || "round"),
        sizeCm: Number(body.sizeCm || 20),
        tiers: Number(body.tiers || 2),
        sponge: String(body.sponge || "vanilla_bean"),
        filling: String(body.filling || "salted_caramel_fig"),
        frosting: String(body.frosting || "swiss_meringue"),
        decoration: String(body.decoration || "botanical_gold"),
        dietaryNotes: String(body.dietaryNotes || ""),
        inscription: String(body.inscription || ""),
        locale: String(body.locale || "vi")
      });
      res.json(result);
    } catch (error) {
      console.error("POST /api/ai/cake-concept failed:", error);
      res.status(502).json({ error: "Unable to generate AI cake concept right now." });
    }
  });
  app.get("/api/cake-requests", optionalAuth, async (req, res) => {
    try {
      const allowedOrgs = getAllowedOrganizationIds(req);
      const isBusinessViewer = req.activeRole && !["guest", "consumer", "student"].includes(req.activeRole);
      const [reqs, quotes] = await withSeed(
        () => Promise.all([
          db.select().from(cakeRequests).orderBy(desc(cakeRequests.createdAt)),
          db.select().from(cakeQuotations).orderBy(cakeQuotations.quotedPriceVnd)
        ])
      );
      const mapped = reqs.map((r) => {
        const reqQuotes = quotes.filter((q) => {
          if (q.requestId !== r.id) return false;
          if (allowedOrgs === "all") return true;
          if (isBusinessViewer) {
            return allowedOrgs.includes(q.organizationId);
          }
          return true;
        });
        return {
          ...r,
          specifications: JSON.parse(r.specificationsJson || "{}"),
          quotations: reqQuotes
        };
      });
      res.json({ requests: mapped });
    } catch (error) {
      console.error("GET /api/cake-requests failed:", error);
      res.status(500).json({ error: "Failed to load cake requests." });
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
    budgetMinVnd: z.number().int().min(2e5),
    budgetMaxVnd: z.number().int().min(2e5),
    designId: z.number().int().optional(),
    specifications: z.record(z.string(), z.unknown()).optional()
  });
  app.post("/api/cake-requests", optionalAuth, async (req, res) => {
    try {
      await ensureSeeded();
      const parsed = CreateCakeRequestSchema.safeParse(req.body);
      if (!parsed.success) {
        res.status(400).json({ error: "Invalid cake request fields.", details: parsed.error.flatten() });
        return;
      }
      const d = parsed.data;
      const [created] = await db.insert(cakeRequests).values({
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
        status: "open"
      }).returning();
      const eligible = await db.select().from(organizations).where(or(eq3(organizations.businessType, "bakery"), eq3(organizations.businessType, "home_baker")));
      const matchedBakeries = eligible.filter((o) => o.city === d.city || o.verified).slice(0, 4).map(sanitizeOrgForPublic);
      res.status(201).json({ request: created, matchedBakeries });
    } catch (error) {
      console.error("POST /api/cake-requests failed:", error);
      res.status(500).json({ error: "Failed to create cake request." });
    }
  });
  app.post(
    "/api/cake-requests/:id/quotations",
    requireAuth,
    requirePermission("b2b:quote"),
    requireOrganizationMembership(),
    async (req, res) => {
      try {
        await ensureSeeded();
        const requestId = Number(req.params.id);
        const body = z.object({
          organizationId: z.number().int().positive().optional(),
          quotedPriceVnd: z.number().int().min(1e5),
          depositPercent: z.number().int().min(10).max(100).default(40),
          leadTimeHours: z.number().int().min(4).max(240).default(36),
          notes: z.string().min(4).max(800),
          validUntil: z.string().min(8).max(20)
        }).safeParse(req.body);
        if (!body.success) {
          res.status(400).json({ error: "Invalid quotation fields." });
          return;
        }
        const resolvedOrgId = body.data.organizationId || req.activeOrgId || req.memberships?.[0]?.organizationId;
        if (!resolvedOrgId || !canAccessOrganizationResource(req, resolvedOrgId)) {
          res.status(403).json({ error: "Forbidden: Cannot submit quotation on behalf of another organization." });
          return;
        }
        const [org] = await db.select().from(organizations).where(eq3(organizations.id, resolvedOrgId)).limit(1);
        if (!org) {
          res.status(404).json({ error: "Bakery organization not found." });
          return;
        }
        const [quote] = await db.transaction(async (tx) => {
          const inserted = await tx.insert(cakeQuotations).values({
            requestId,
            organizationId: org.id,
            bakeryName: org.name,
            quotedPriceVnd: body.data.quotedPriceVnd,
            depositPercent: body.data.depositPercent,
            leadTimeHours: body.data.leadTimeHours,
            notes: body.data.notes,
            validUntil: body.data.validUntil,
            status: "pending"
          }).returning();
          await tx.update(cakeRequests).set({ status: "quoted" }).where(eq3(cakeRequests.id, requestId));
          await tx.insert(auditLogs).values({
            organizationId: org.id,
            actorUid: req.user?.uid ?? "member",
            actorEmail: req.user?.email ?? "bakery@bakera.vn",
            actorRole: req.activeRole ?? "bakery_owner",
            action: "CAKE_QUOTATION_SUBMITTED",
            resourceType: "cake_request",
            resourceId: String(requestId),
            detailsJson: JSON.stringify({ quotedPriceVnd: body.data.quotedPriceVnd })
          });
          return inserted;
        });
        await sendTransactionalEmail({
          to: req.user?.email || "customer@bakera.vn",
          template: "cake_quotation",
          locale: "vi",
          summaryLine: `${org.name} \u0111\xE3 g\u1EEDi b\xE1o gi\xE1 ${body.data.quotedPriceVnd.toLocaleString("vi-VN")} VND cho y\xEAu c\u1EA7u #${requestId}.`
        });
        res.status(201).json({ quotation: quote });
      } catch (error) {
        console.error("POST /api/cake-requests/:id/quotations failed:", error);
        res.status(500).json({ error: "Failed to submit quotation." });
      }
    }
  );
  app.post("/api/cake-requests/:id/accept-quote", requireAuth, async (req, res) => {
    try {
      await ensureSeeded();
      const requestId = Number(req.params.id);
      const quoteId = Number(req.body?.quoteId);
      if (!quoteId) {
        res.status(400).json({ error: "Missing quoteId." });
        return;
      }
      const [cakeReq] = await db.select().from(cakeRequests).where(eq3(cakeRequests.id, requestId)).limit(1);
      const [quote] = await db.select().from(cakeQuotations).where(eq3(cakeQuotations.id, quoteId)).limit(1);
      if (!cakeReq || !quote || quote.requestId !== requestId) {
        res.status(404).json({ error: "Cake request or quotation not found." });
        return;
      }
      const isOwner = cakeReq.userId === null || cakeReq.userId === req.dbUserId;
      if (!isOwner && !hasPermission(req.activeRole, "orders:manage")) {
        res.status(403).json({ error: "Forbidden: Only the requesting customer or authorized manager may accept this quotation." });
        return;
      }
      if (cakeReq.status === "deposit_paid" && cakeReq.selectedQuoteId) {
        res.status(409).json({ error: "A quotation has already been accepted for this cake request." });
        return;
      }
      const depositVnd = Math.round(quote.quotedPriceVnd * quote.depositPercent / 100);
      const orderNumber = `BK-CAKE-${Date.now().toString().slice(-5)}`;
      const createdOrder = await db.transaction(async (tx) => {
        await tx.update(cakeQuotations).set({ status: "accepted" }).where(eq3(cakeQuotations.id, quoteId));
        await tx.update(cakeRequests).set({ status: "deposit_paid", selectedQuoteId: quoteId }).where(eq3(cakeRequests.id, requestId));
        const [order] = await tx.insert(orders).values({
          orderNumber,
          organizationId: quote.organizationId,
          userId: req.dbUserId ?? null,
          customerName: cakeReq.customerName,
          customerPhone: cakeReq.customerPhone,
          channel: "custom_cake",
          status: "confirmed",
          paymentStatus: "deposit_paid",
          paymentMethod: "qr_payos_demo",
          subtotalVnd: quote.quotedPriceVnd,
          deliveryFeeVnd: 45e3,
          taxVnd: Math.round(quote.quotedPriceVnd * 0.08),
          totalVnd: quote.quotedPriceVnd + 45e3 + Math.round(quote.quotedPriceVnd * 0.08),
          depositVnd,
          paidVnd: depositVnd,
          fulfillmentType: "delivery",
          deliveryAddress: `${cakeReq.district}, ${cakeReq.city}`,
          scheduledAt: cakeReq.eventDate,
          notes: `Ch\u1EA5p nh\u1EADn b\xE1o gi\xE1 #${quote.id}: ${cakeReq.title}`,
          isDemoPayment: true
        }).returning();
        await tx.insert(manufacturingOrders).values({
          organizationId: quote.organizationId,
          moNumber: `MO-${Date.now().toString().slice(-5)}`,
          orderId: order.id,
          productName: cakeReq.title,
          productionType: "custom_cake",
          plannedQty: 1,
          stage: "material_preparation",
          assignedEquipment: "B\xE0n l\u1EA1nh trang tr\xED #01",
          assignedBaker: "Pastry Chef Ph\u1EE5 Tr\xE1ch",
          scheduledStart: cakeReq.eventDate,
          scheduledEnd: cakeReq.eventDate,
          estimatedMinutes: quote.leadTimeHours * 15,
          notes: quote.notes
        });
        await tx.insert(auditLogs).values({
          organizationId: quote.organizationId,
          actorUid: req.user?.uid ?? "customer",
          actorEmail: req.user?.email ?? "customer@bakera.vn",
          actorRole: req.activeRole ?? "consumer",
          action: "QUOTATION_ACCEPTED",
          resourceType: "order",
          resourceId: orderNumber,
          detailsJson: JSON.stringify({ requestId, quoteId, depositVnd })
        });
        return order;
      });
      res.json({ order: createdOrder, status: "deposit_paid" });
    } catch (error) {
      console.error("POST /api/cake-requests/:id/accept-quote failed:", error);
      res.status(500).json({ error: "Failed to accept quotation." });
    }
  });
  app.get("/api/orders", requireAuth, async (req, res) => {
    try {
      const channel = typeof req.query.channel === "string" ? req.query.channel : "";
      const allowedOrgs = getAllowedOrganizationIds(req);
      const isBusinessRole = hasPermission(req.activeRole, "orders:manage") || hasPermission(req.activeRole, "pos:operate");
      const [allOrders, allItems, allEvents] = await withSeed(
        () => Promise.all([
          db.select().from(orders).orderBy(desc(orders.createdAt)).limit(200),
          db.select().from(orderItems),
          db.select().from(orderEvents).orderBy(desc(orderEvents.createdAt))
        ])
      );
      let scoped = allOrders;
      if (allowedOrgs !== "all") {
        if (isBusinessRole) {
          scoped = scoped.filter((o) => allowedOrgs.includes(o.organizationId));
        } else if (req.dbUserId) {
          scoped = scoped.filter((o) => o.userId === req.dbUserId);
        } else {
          scoped = [];
        }
      }
      const filtered = channel && channel !== "all" ? scoped.filter((o) => o.channel === channel) : scoped;
      const enriched = filtered.map((o) => ({
        ...o,
        items: allItems.filter((i) => i.orderId === o.id),
        events: allEvents.filter((e) => e.orderId === o.id)
      }));
      res.json({ orders: enriched });
    } catch (error) {
      console.error("GET /api/orders failed:", error);
      res.status(500).json({ error: "Failed to fetch orders." });
    }
  });
  const CreateOrderSchema = z.object({
    organizationId: z.number().int().positive().default(1),
    customerName: z.string().min(1).max(120),
    customerPhone: z.string().min(4).max(25),
    channel: z.enum(["marketplace", "pos", "custom_cake", "wholesale", "rescue"]).default("marketplace"),
    paymentMethod: z.enum(["cash", "qr_payos_demo", "card", "bank_transfer", "split"]).default("qr_payos_demo"),
    fulfillmentType: z.enum(["delivery", "pickup", "counter"]).default("delivery"),
    deliveryAddress: z.string().max(300).default(""),
    scheduledAt: z.string().max(60).default(""),
    notes: z.string().max(500).default(""),
    discountVnd: z.number().int().min(0).default(0),
    items: z.array(
      z.object({
        productId: z.number().int().optional(),
        productName: z.string().min(1),
        variantSummary: z.string().default("Standard"),
        quantity: z.number().int().min(1).max(1e3),
        unitPriceVnd: z.number().int().min(0)
      })
    ).min(1)
  });
  app.post("/api/orders", optionalAuth, async (req, res) => {
    try {
      const idempotencyKey = typeof req.headers["idempotency-key"] === "string" ? req.headers["idempotency-key"] : void 0;
      const cached = checkIdempotency(idempotencyKey);
      if (cached) {
        res.status(cached.statusCode).json(cached.body);
        return;
      }
      await ensureSeeded();
      const parsed = CreateOrderSchema.safeParse(req.body);
      if (!parsed.success) {
        res.status(400).json({ error: "Invalid order payload.", details: parsed.error.flatten() });
        return;
      }
      const d = parsed.data;
      const isPos = d.channel === "pos";
      if (isPos) {
        if (!req.user && !req.isDemoSession) {
          res.status(401).json({ error: "Unauthorized: POS transactions require staff authentication." });
          return;
        }
        if (!hasPermission(req.activeRole, "pos:operate")) {
          res.status(403).json({ error: "Forbidden: pos:operate permission is required." });
          return;
        }
        if (!canAccessOrganizationResource(req, d.organizationId)) {
          res.status(403).json({ error: "Forbidden: Cross-tenant POS sale denied." });
          return;
        }
      }
      const result = await db.transaction(async (tx) => {
        const verifiedItems = [];
        for (const item of d.items) {
          if (item.productId) {
            const [prod] = await tx.select().from(products).where(eq3(products.id, item.productId)).limit(1);
            if (!prod || !prod.isActive) {
              throw { status: 404, message: `S\u1EA3n ph\u1EA9m #${item.productId} kh\xF4ng t\u1ED3n t\u1EA1i ho\u1EB7c \u0111\xE3 ng\u1EEBng b\xE1n.` };
            }
            const updatedRows = await tx.update(products).set({ stockQty: sql2`${products.stockQty} - ${item.quantity}` }).where(and(eq3(products.id, item.productId), sql2`${products.stockQty} >= ${item.quantity}`)).returning({ id: products.id });
            if (updatedRows.length === 0) {
              throw {
                status: 409,
                message: `Kh\xF4ng \u0111\u1EE7 t\u1ED3n kho cho "${prod.name}" (C\xF2n ${prod.stockQty}, y\xEAu c\u1EA7u ${item.quantity}).`
              };
            }
            const authoritativePrice = d.channel === "rescue" && prod.isRescueEligible && prod.rescuePriceVnd ? prod.rescuePriceVnd : d.channel === "wholesale" && item.quantity >= prod.moq ? prod.wholesalePriceVnd : prod.priceVnd;
            verifiedItems.push({
              productId: prod.id,
              productName: prod.name,
              variantSummary: item.variantSummary,
              quantity: item.quantity,
              unitPriceVnd: authoritativePrice
            });
          } else {
            verifiedItems.push({
              productId: null,
              productName: item.productName,
              variantSummary: item.variantSummary,
              quantity: item.quantity,
              unitPriceVnd: item.unitPriceVnd
            });
          }
        }
        const subtotalVnd = verifiedItems.reduce((sum, i) => sum + i.quantity * i.unitPriceVnd, 0);
        const deliveryFeeVnd = d.fulfillmentType === "delivery" ? estimateDeliveryFeeVnd(4.5, d.channel === "custom_cake", true) : 0;
        const safeDiscount = Math.min(subtotalVnd, d.discountVnd);
        const discounted = Math.max(0, subtotalVnd - safeDiscount);
        const taxVnd = Math.round(discounted * 0.08);
        const totalVnd = discounted + deliveryFeeVnd + taxVnd;
        const orderNumber = `BK-${isPos ? "POS" : "ORD"}-${Date.now().toString().slice(-6)}`;
        const [createdOrder] = await tx.insert(orders).values({
          orderNumber,
          organizationId: d.organizationId,
          userId: req.dbUserId ?? null,
          customerName: d.customerName,
          customerPhone: d.customerPhone,
          channel: d.channel,
          status: isPos ? "completed" : "confirmed",
          paymentStatus: "paid",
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
          scheduledAt: d.scheduledAt || (/* @__PURE__ */ new Date()).toISOString().slice(0, 16).replace("T", " "),
          notes: d.notes,
          isDemoPayment: true
        }).returning();
        for (const item of verifiedItems) {
          await tx.insert(orderItems).values({
            orderId: createdOrder.id,
            productId: item.productId,
            productName: item.productName,
            variantSummary: item.variantSummary,
            quantity: item.quantity,
            unitPriceVnd: item.unitPriceVnd,
            lineTotalVnd: item.quantity * item.unitPriceVnd
          });
        }
        await tx.insert(orderEvents).values({
          orderId: createdOrder.id,
          fromStatus: "draft",
          toStatus: createdOrder.status,
          actorUid: req.user?.uid ?? "guest",
          actorRole: req.activeRole ?? (isPos ? "cashier" : "consumer"),
          note: isPos ? "Thanh to\xE1n t\u1EA1i qu\u1EA7y POS" : "Kh\u1EDFi t\u1EA1o \u0111\u01A1n h\xE0ng th\xE0nh c\xF4ng (Demo Payment)"
        });
        if (isPos) {
          const [openShift] = await tx.select().from(posShifts).where(and(eq3(posShifts.status, "open"), eq3(posShifts.organizationId, d.organizationId))).orderBy(desc(posShifts.openedAt)).limit(1);
          if (openShift) {
            await tx.update(posShifts).set({
              totalSalesVnd: openShift.totalSalesVnd + totalVnd,
              expectedCashVnd: d.paymentMethod === "cash" ? openShift.expectedCashVnd + totalVnd : openShift.expectedCashVnd,
              orderCount: openShift.orderCount + 1
            }).where(eq3(posShifts.id, openShift.id));
          }
        }
        await tx.insert(auditLogs).values({
          organizationId: d.organizationId,
          actorUid: req.user?.uid ?? "guest",
          actorEmail: req.user?.email ?? "guest@bakera.vn",
          actorRole: req.activeRole ?? "guest",
          action: "ORDER_CREATED",
          resourceType: "order",
          resourceId: orderNumber,
          detailsJson: JSON.stringify({ channel: d.channel, totalVnd })
        });
        return createdOrder;
      });
      const responseBody = { order: result };
      saveIdempotency(idempotencyKey, 201, responseBody);
      res.status(201).json(responseBody);
    } catch (error) {
      if (error && typeof error === "object" && "status" in error && "message" in error) {
        const e = error;
        res.status(e.status).json({ error: e.message });
        return;
      }
      console.error("POST /api/orders failed:", error);
      res.status(500).json({ error: "Failed to create order." });
    }
  });
  app.patch(
    "/api/orders/:id/transition",
    requireAuth,
    requirePermission("orders:manage"),
    requireOrganizationMembership(),
    async (req, res) => {
      try {
        await ensureSeeded();
        const orderId = Number(req.params.id);
        const nextStatus = String(req.body?.status || "");
        const note = String(req.body?.note || "");
        const actorRole = req.activeRole || "consumer";
        if ((nextStatus === "refund_pending" || nextStatus === "refunded") && !hasPermission(actorRole, "pos:refund") && !hasPermission(actorRole, "finance:export")) {
          res.status(403).json({ error: "Forbidden: Refund authorization requires pos:refund or finance:export." });
          return;
        }
        const [existing] = await db.select().from(orders).where(eq3(orders.id, orderId)).limit(1);
        if (!existing) {
          res.status(404).json({ error: "Order not found." });
          return;
        }
        if (!canAccessOrganizationResource(req, existing.organizationId)) {
          res.status(403).json({ error: "Forbidden: Cross-tenant order modification denied." });
          return;
        }
        if (!canTransitionOrder(existing.status, nextStatus)) {
          res.status(400).json({
            error: `Invalid state transition from "${existing.status}" to "${nextStatus}".`
          });
          return;
        }
        const updated = await db.transaction(async (tx) => {
          const [row] = await tx.update(orders).set({
            status: nextStatus,
            paymentStatus: nextStatus === "refunded" ? "refunded" : existing.paymentStatus,
            updatedAt: /* @__PURE__ */ new Date()
          }).where(eq3(orders.id, orderId)).returning();
          await tx.insert(orderEvents).values({
            orderId,
            fromStatus: existing.status,
            toStatus: nextStatus,
            actorUid: req.user?.uid ?? "staff",
            actorRole,
            note: note || `Chuy\u1EC3n tr\u1EA1ng th\xE1i sang ${nextStatus}`
          });
          await tx.insert(auditLogs).values({
            organizationId: existing.organizationId,
            actorUid: req.user?.uid ?? "staff",
            actorEmail: req.user?.email ?? "ops@bakera.vn",
            actorRole,
            action: "ORDER_STATUS_TRANSITION",
            resourceType: "order",
            resourceId: existing.orderNumber,
            detailsJson: JSON.stringify({ from: existing.status, to: nextStatus })
          });
          return row;
        });
        res.json({ order: updated });
      } catch (error) {
        console.error("PATCH /api/orders/:id/transition failed:", error);
        res.status(500).json({ error: "Failed to update order status." });
      }
    }
  );
  app.get(
    "/api/pos/shifts",
    requireAuth,
    requirePermission("pos:operate"),
    requireOrganizationMembership(),
    async (req, res) => {
      try {
        const allowedOrgs = getAllowedOrganizationIds(req);
        const rows = await withSeed(
          () => allowedOrgs === "all" ? db.select().from(posShifts).orderBy(desc(posShifts.openedAt)).limit(30) : allowedOrgs.length > 0 ? db.select().from(posShifts).where(inArray(posShifts.organizationId, allowedOrgs)).orderBy(desc(posShifts.openedAt)).limit(30) : Promise.resolve([])
        );
        res.json({ shifts: rows });
      } catch (error) {
        console.error("GET /api/pos/shifts failed:", error);
        res.status(500).json({ error: "Failed to load POS shifts." });
      }
    }
  );
  app.post(
    "/api/pos/shifts/open",
    requireAuth,
    requirePermission("pos:operate"),
    requireOrganizationMembership(),
    requireBranchAccess(),
    async (req, res) => {
      try {
        await ensureSeeded();
        const orgId = req.activeOrgId || req.memberships?.[0]?.organizationId || 1;
        if (!canAccessOrganizationResource(req, orgId)) {
          res.status(403).json({ error: "Forbidden: Cross-tenant shift creation denied." });
          return;
        }
        const cashierName = String(req.body?.cashierName || req.user?.name || "Thu ng\xE2n Ca M\u1EDBi");
        const branchName = String(req.body?.branchName || "Atelier L\xFD T\u1EF1 Tr\u1ECDng (Flagship)");
        const openingCashVnd = Math.max(0, Number(req.body?.openingCashVnd || 2e6));
        const [shift] = await db.insert(posShifts).values({
          organizationId: orgId,
          branchName,
          cashierName,
          openingCashVnd,
          expectedCashVnd: openingCashVnd,
          status: "open"
        }).returning();
        res.status(201).json({ shift });
      } catch (error) {
        console.error("POST /api/pos/shifts/open failed:", error);
        res.status(500).json({ error: "Failed to open POS shift." });
      }
    }
  );
  app.post(
    "/api/pos/shifts/:id/close",
    requireAuth,
    requirePermission("pos:operate"),
    requireOrganizationMembership(),
    async (req, res) => {
      try {
        await ensureSeeded();
        const id = Number(req.params.id);
        const [existing] = await db.select().from(posShifts).where(eq3(posShifts.id, id)).limit(1);
        if (!existing) {
          res.status(404).json({ error: "POS shift not found." });
          return;
        }
        if (!canAccessOrganizationResource(req, existing.organizationId)) {
          res.status(403).json({ error: "Forbidden: Cross-tenant shift closure denied." });
          return;
        }
        const actualCashVnd = Math.max(0, Number(req.body?.actualCashVnd || 0));
        const [shift] = await db.update(posShifts).set({ actualCashVnd, status: "closed", closedAt: /* @__PURE__ */ new Date() }).where(eq3(posShifts.id, id)).returning();
        res.json({ shift });
      } catch (error) {
        console.error("POST /api/pos/shifts/:id/close failed:", error);
        res.status(500).json({ error: "Failed to close POS shift." });
      }
    }
  );
  app.get(
    "/api/recipes",
    requireAuth,
    requirePermission("recipes:view"),
    requireOrganizationMembership(),
    async (req, res) => {
      try {
        const allowedOrgs = getAllowedOrganizationIds(req);
        const rows = await withSeed(
          () => allowedOrgs === "all" ? db.select().from(recipes).orderBy(desc(recipes.createdAt)) : allowedOrgs.length > 0 ? db.select().from(recipes).where(inArray(recipes.organizationId, allowedOrgs)).orderBy(desc(recipes.createdAt)) : Promise.resolve([])
        );
        res.json({
          recipes: rows.map((r) => ({
            ...r,
            ingredients: JSON.parse(r.ingredientsJson || "[]"),
            allergens: JSON.parse(r.allergensJson || "[]")
          }))
        });
      } catch (error) {
        console.error("GET /api/recipes failed:", error);
        res.status(500).json({ error: "Failed to load recipes." });
      }
    }
  );
  app.post(
    "/api/recipes",
    requireAuth,
    requirePermission("recipes:edit"),
    requireOrganizationMembership(),
    async (req, res) => {
      try {
        await ensureSeeded();
        const orgId = req.activeOrgId || req.memberships?.[0]?.organizationId || 1;
        if (!canAccessOrganizationResource(req, orgId)) {
          res.status(403).json({ error: "Forbidden: Cross-tenant recipe write denied." });
          return;
        }
        const body = req.body ?? {};
        const ingredients = Array.isArray(body.ingredients) ? body.ingredients : [];
        const cost = calculateRecipeCost({
          yieldQty: Number(body.yieldQty || 12),
          ingredients,
          laborMinutes: Number(body.laborMinutes || 60),
          laborRatePerHourVnd: Number(body.laborRatePerHourVnd || 9e4),
          energyCostVnd: Number(body.energyCostVnd || 35e3),
          packagingCostVnd: Number(body.packagingCostVnd || 3e4),
          overheadPercent: Number(body.overheadPercent || 12),
          expectedWastePercent: Number(body.expectedWastePercent || 4),
          targetMarginPercent: Number(body.targetMarginPercent || 62)
        });
        const code = String(body.code || `RCP-${Date.now().toString().slice(-5)}`);
        const [created] = await db.insert(recipes).values({
          organizationId: orgId,
          code,
          name: String(body.name || "C\xF4ng th\u1EE9c b\xE1nh m\u1EDBi"),
          category: String(body.category || "Artisan"),
          version: 1,
          yieldQty: Number(body.yieldQty || 12),
          yieldUnit: String(body.yieldUnit || "c\xE1i"),
          laborMinutes: Number(body.laborMinutes || 60),
          laborRatePerHourVnd: Number(body.laborRatePerHourVnd || 9e4),
          energyCostVnd: Number(body.energyCostVnd || 35e3),
          packagingCostVnd: Number(body.packagingCostVnd || 3e4),
          overheadPercent: Number(body.overheadPercent || 12),
          expectedWastePercent: Number(body.expectedWastePercent || 4),
          targetMarginPercent: Number(body.targetMarginPercent || 62),
          allergensJson: JSON.stringify(body.allergens ?? ["Gluten", "Dairy"]),
          storageRequirements: String(body.storageRequirements || "B\u1EA3o qu\u1EA3n m\xE1t"),
          instructions: String(body.instructions || ""),
          ingredientsJson: JSON.stringify(ingredients),
          computedTotalCostVnd: cost.totalBatchCostVnd,
          computedUnitCostVnd: cost.unitCostVnd,
          status: "approved"
        }).returning();
        res.status(201).json({ recipe: created, costBreakdown: cost });
      } catch (error) {
        console.error("POST /api/recipes failed:", error);
        res.status(500).json({ error: "Failed to save recipe." });
      }
    }
  );
  app.get(
    "/api/inventory",
    requireAuth,
    requirePermission("inventory:view"),
    requireOrganizationMembership(),
    async (req, res) => {
      try {
        const allowedOrgs = getAllowedOrganizationIds(req);
        const [lots, movements] = await withSeed(
          () => Promise.all([
            allowedOrgs === "all" ? db.select().from(inventoryLots).orderBy(inventoryLots.expiresAt) : allowedOrgs.length > 0 ? db.select().from(inventoryLots).where(inArray(inventoryLots.organizationId, allowedOrgs)).orderBy(inventoryLots.expiresAt) : Promise.resolve([]),
            allowedOrgs === "all" ? db.select().from(stockMovements).orderBy(desc(stockMovements.createdAt)).limit(40) : allowedOrgs.length > 0 ? db.select().from(stockMovements).where(inArray(stockMovements.organizationId, allowedOrgs)).orderBy(desc(stockMovements.createdAt)).limit(40) : Promise.resolve([])
          ])
        );
        res.json({ lots, movements });
      } catch (error) {
        console.error("GET /api/inventory failed:", error);
        res.status(500).json({ error: "Failed to fetch inventory." });
      }
    }
  );
  app.post(
    "/api/inventory/adjust",
    requireAuth,
    requirePermission("inventory:adjust"),
    requireOrganizationMembership(),
    async (req, res) => {
      try {
        await ensureSeeded();
        const lotId = Number(req.body?.lotId);
        const quantityDelta = Number(req.body?.quantityDelta);
        const movementType = String(req.body?.movementType || "adjustment");
        const reason = String(req.body?.reason || "").trim();
        if (!lotId || !Number.isFinite(quantityDelta) || quantityDelta === 0 || !reason) {
          res.status(400).json({ error: "lotId, non-zero quantityDelta, and reason are required." });
          return;
        }
        const result = await db.transaction(async (tx) => {
          const [lot] = await tx.select().from(inventoryLots).where(eq3(inventoryLots.id, lotId)).limit(1);
          if (!lot) throw { status: 404, message: "Inventory lot not found." };
          if (!canAccessOrganizationResource(req, lot.organizationId)) {
            throw { status: 403, message: "Forbidden: Cross-tenant inventory adjustment denied." };
          }
          const nextQty = Number((lot.qtyOnHand + quantityDelta).toFixed(3));
          if (nextQty < lot.qtyReserved) {
            throw {
              status: 409,
              message: `Kh\xF4ng cho ph\xE9p t\u1ED3n kho kh\u1EA3 d\u1EE5ng \xE2m (T\u1ED3n hi\u1EC7n t\u1EA1i: ${lot.qtyOnHand}, \u0111\xE3 gi\u1EEF ch\u1ED7: ${lot.qtyReserved}).`
            };
          }
          const [updatedLot] = await tx.update(inventoryLots).set({ qtyOnHand: nextQty }).where(eq3(inventoryLots.id, lotId)).returning();
          const [movement] = await tx.insert(stockMovements).values({
            organizationId: lot.organizationId,
            lotId: lot.id,
            movementType,
            quantityDelta,
            reason,
            referenceCode: `ADJ-${Date.now().toString().slice(-5)}`,
            actorEmail: req.user?.email ?? "warehouse@bakera.vn"
          }).returning();
          await tx.insert(auditLogs).values({
            organizationId: lot.organizationId,
            actorUid: req.user?.uid ?? "staff",
            actorEmail: req.user?.email ?? "warehouse@bakera.vn",
            actorRole: req.activeRole ?? "warehouse_staff",
            action: "INVENTORY_ADJUSTED",
            resourceType: "inventory_lot",
            resourceId: lot.batchCode,
            detailsJson: JSON.stringify({ quantityDelta, nextQty, reason })
          });
          return { lot: updatedLot, movement };
        });
        res.json(result);
      } catch (error) {
        if (error && typeof error === "object" && "status" in error && "message" in error) {
          const e = error;
          res.status(e.status).json({ error: e.message });
          return;
        }
        console.error("POST /api/inventory/adjust failed:", error);
        res.status(500).json({ error: "Failed to adjust inventory." });
      }
    }
  );
  app.get(
    "/api/manufacturing",
    requireAuth,
    requirePermission("production:view"),
    requireOrganizationMembership(),
    async (req, res) => {
      try {
        const allowedOrgs = getAllowedOrganizationIds(req);
        const [mos, assets] = await withSeed(
          () => Promise.all([
            allowedOrgs === "all" ? db.select().from(manufacturingOrders).orderBy(desc(manufacturingOrders.createdAt)) : allowedOrgs.length > 0 ? db.select().from(manufacturingOrders).where(inArray(manufacturingOrders.organizationId, allowedOrgs)).orderBy(desc(manufacturingOrders.createdAt)) : Promise.resolve([]),
            allowedOrgs === "all" ? db.select().from(equipmentAssets) : allowedOrgs.length > 0 ? db.select().from(equipmentAssets).where(inArray(equipmentAssets.organizationId, allowedOrgs)) : Promise.resolve([])
          ])
        );
        res.json({ manufacturingOrders: mos, equipment: assets, stages: PRODUCTION_STAGES });
      } catch (error) {
        console.error("GET /api/manufacturing failed:", error);
        res.status(500).json({ error: "Failed to load manufacturing orders." });
      }
    }
  );
  app.patch(
    "/api/manufacturing/:id/stage",
    requireAuth,
    requirePermission("production:schedule"),
    requireOrganizationMembership(),
    async (req, res) => {
      try {
        await ensureSeeded();
        const id = Number(req.params.id);
        const stage = String(req.body?.stage || "");
        const actualQty = req.body?.actualQty !== void 0 ? Number(req.body.actualQty) : void 0;
        const wasteQty = req.body?.wasteQty !== void 0 ? Number(req.body.wasteQty) : void 0;
        if (!PRODUCTION_STAGES.includes(stage)) {
          res.status(400).json({ error: "Invalid production stage." });
          return;
        }
        const [existing] = await db.select().from(manufacturingOrders).where(eq3(manufacturingOrders.id, id)).limit(1);
        if (!existing) {
          res.status(404).json({ error: "Manufacturing order not found." });
          return;
        }
        if (!canAccessOrganizationResource(req, existing.organizationId)) {
          res.status(403).json({ error: "Forbidden: Cross-tenant production update denied." });
          return;
        }
        const [updated] = await db.update(manufacturingOrders).set({
          stage,
          ...actualQty !== void 0 ? { actualQty: Math.max(0, actualQty) } : {},
          ...wasteQty !== void 0 ? { wasteQty: Math.max(0, wasteQty) } : {},
          ...stage === "dispatch" ? { qualityStatus: "passed" } : {}
        }).where(eq3(manufacturingOrders.id, id)).returning();
        res.json({ manufacturingOrder: updated });
      } catch (error) {
        console.error("PATCH /api/manufacturing/:id/stage failed:", error);
        res.status(500).json({ error: "Failed to update production stage." });
      }
    }
  );
  app.post(
    "/api/workspace/products",
    requireAuth,
    requirePermission("orders:manage"),
    requireOrganizationMembership(),
    async (req, res) => {
      try {
        await ensureSeeded();
        const parsed = z.object({
          name: z.string().min(2).max(160),
          nameEn: z.string().min(2).max(160).optional(),
          category: z.string().min(2).max(60),
          priceVnd: z.number().int().min(1e3),
          wholesalePriceVnd: z.number().int().min(1e3).optional(),
          costVnd: z.number().int().min(500).optional(),
          stockQty: z.number().int().min(0).default(20),
          moq: z.number().int().min(1).default(1),
          description: z.string().max(800).default("S\u1EA3n ph\u1EA9m m\u1EDBi t\u1EEB x\u01B0\u1EDFng b\xE1nh BAKERA.")
        }).safeParse(req.body);
        if (!parsed.success) {
          res.status(400).json({ error: "Invalid product fields.", details: parsed.error.flatten() });
          return;
        }
        const orgId = req.activeOrgId || req.memberships?.[0]?.organizationId || 1;
        const d = parsed.data;
        const slug = `${d.name.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, "-")}-${Date.now().toString().slice(-4)}`;
        const [created] = await db.insert(products).values({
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
          imageUrl: "/src/assets/images/product_croissant_viennoiserie_1798177943713.jpg"
        }).returning();
        res.status(201).json({ product: created });
      } catch (error) {
        console.error("POST /api/workspace/products failed:", error);
        res.status(500).json({ error: "Failed to create product." });
      }
    }
  );
  app.post(
    "/api/workspace/branches",
    requireAuth,
    requirePermission("orders:manage"),
    requireOrganizationMembership(),
    async (req, res) => {
      try {
        await ensureSeeded();
        const parsed = z.object({
          name: z.string().min(2).max(120),
          city: z.string().min(2).max(60),
          district: z.string().min(2).max(60),
          address: z.string().min(4).max(200),
          openingHours: z.string().default("07:00 - 21:00")
        }).safeParse(req.body);
        if (!parsed.success) {
          res.status(400).json({ error: "Invalid branch details." });
          return;
        }
        const orgId = req.activeOrgId || req.memberships?.[0]?.organizationId || 1;
        const [created] = await db.insert(branches).values({
          organizationId: orgId,
          name: parsed.data.name,
          code: `BR-${orgId}-${Date.now().toString().slice(-3)}`,
          city: parsed.data.city,
          district: parsed.data.district,
          address: parsed.data.address,
          lat: 10.7769,
          lng: 106.7009,
          openingHours: parsed.data.openingHours
        }).returning();
        res.status(201).json({ branch: created });
      } catch (error) {
        console.error("POST /api/workspace/branches failed:", error);
        res.status(500).json({ error: "Failed to create branch." });
      }
    }
  );
  app.post(
    "/api/workspace/invitations",
    requireAuth,
    requirePermission("crm:manage"),
    requireOrganizationMembership(),
    async (req, res) => {
      try {
        const parsed = z.object({
          email: z.string().email(),
          role: z.string().min(2).max(40),
          branchName: z.string().default("Flagship"),
          locale: z.enum(["vi", "en", "zh-CN", "ja", "ko", "es"]).default("vi")
        }).safeParse(req.body);
        if (!parsed.success || !isValidRoleId(parsed.data.role)) {
          res.status(400).json({ error: "Valid email and role are required." });
          return;
        }
        if (isPlatformAdminRole(parsed.data.role) && !isPlatformAdminRole(req.activeRole)) {
          res.status(403).json({ error: "Forbidden: Only platform administrators can invite admin roles." });
          return;
        }
        const notification = await sendTransactionalEmail({
          to: parsed.data.email,
          template: "employee_invitation",
          locale: parsed.data.locale,
          summaryLine: `B\u1EA1n \u0111\u01B0\u1EE3c m\u1EDDi tham gia chi nh\xE1nh ${parsed.data.branchName} v\u1EDBi vai tr\xF2 ${parsed.data.role}.`
        });
        await db.insert(auditLogs).values({
          organizationId: req.activeOrgId ?? 1,
          actorUid: req.user?.uid ?? "owner",
          actorEmail: req.user?.email ?? "owner@bakera.vn",
          actorRole: req.activeRole ?? "bakery_owner",
          action: "EMPLOYEE_INVITED",
          resourceType: "invitation",
          resourceId: parsed.data.email,
          detailsJson: JSON.stringify({ role: parsed.data.role, branchName: parsed.data.branchName, deliveryStatus: notification.status })
        });
        res.status(201).json({ invitation: parsed.data, notification });
      } catch (error) {
        console.error("POST /api/workspace/invitations failed:", error);
        res.status(500).json({ error: "Failed to send employee invitation." });
      }
    }
  );
  app.get("/api/food-passports", requireAuth, requirePermission("quality:inspect"), requireOrganizationMembership(), async (req, res) => {
    try {
      const allowedOrgs = getAllowedOrganizationIds(req);
      const rows = await withSeed(
        () => allowedOrgs === "all" ? db.select().from(foodPassports).orderBy(desc(foodPassports.createdAt)) : allowedOrgs.length > 0 ? db.select().from(foodPassports).where(inArray(foodPassports.organizationId, allowedOrgs)).orderBy(desc(foodPassports.createdAt)) : Promise.resolve([])
      );
      res.json({
        passports: rows.map((p) => ({
          ...p,
          ingredientLots: JSON.parse(p.ingredientLotsJson || "[]"),
          allergens: JSON.parse(p.allergensJson || "[]"),
          nutritionEstimate: JSON.parse(p.nutritionEstimateJson || "{}")
        }))
      });
    } catch (error) {
      console.error("GET /api/food-passports failed:", error);
      res.status(500).json({ error: "Failed to load food passports." });
    }
  });
  app.get("/api/food-passports/:code", async (req, res) => {
    try {
      const [passport] = await withSeed(
        () => db.select().from(foodPassports).where(eq3(foodPassports.passportCode, req.params.code)).limit(1)
      );
      if (!passport) {
        res.status(404).json({ error: "Food Passport not found." });
        return;
      }
      const [org] = await db.select().from(organizations).where(eq3(organizations.id, passport.organizationId)).limit(1);
      const rawLots = JSON.parse(passport.ingredientLotsJson || "[]");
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
          bakeryName: org?.name ?? "BAKERA Verified Producer",
          bakeryCity: org?.city ?? "",
          ingredientLots: rawLots.map(({ ingredient, origin, lot }) => ({ ingredient, origin, lot })),
          allergens: JSON.parse(passport.allergensJson || "[]"),
          nutritionEstimate: JSON.parse(passport.nutritionEstimateJson || "{}")
        }
      });
    } catch (error) {
      console.error("GET /api/food-passports/:code failed:", error);
      res.status(500).json({ error: "Failed to fetch food passport." });
    }
  });
  app.post(
    "/api/food-passports/:id/recall",
    requireAuth,
    requirePermission("quality:recall"),
    requireOrganizationMembership(),
    async (req, res) => {
      try {
        await ensureSeeded();
        const id = Number(req.params.id);
        const reason = String(req.body?.reason || "").trim();
        const action = req.body?.action === "close" ? "closed" : "active_recall";
        if (action === "active_recall" && !reason) {
          res.status(400).json({ error: "Recall reason is required." });
          return;
        }
        const [existing] = await db.select().from(foodPassports).where(eq3(foodPassports.id, id)).limit(1);
        if (!existing) {
          res.status(404).json({ error: "Food passport not found." });
          return;
        }
        if (!canAccessOrganizationResource(req, existing.organizationId)) {
          res.status(403).json({ error: "Forbidden: Cross-tenant recall action denied." });
          return;
        }
        const [updated] = await db.transaction(async (tx) => {
          const rows = await tx.update(foodPassports).set({
            recallStatus: action,
            recallReason: action === "active_recall" ? reason : reason || "\u0110\xE3 ho\xE0n t\u1EA5t thu h\u1ED3i v\xE0 kh\u1EAFc ph\u1EE5c"
          }).where(eq3(foodPassports.id, id)).returning();
          await tx.insert(auditLogs).values({
            organizationId: existing.organizationId,
            actorUid: req.user?.uid ?? "qc-lead",
            actorEmail: req.user?.email ?? "qc@bakera.vn",
            actorRole: req.activeRole ?? "quality_controller",
            action: action === "active_recall" ? "PRODUCT_RECALL_TRIGGERED" : "PRODUCT_RECALL_CLOSED",
            resourceType: "food_passport",
            resourceId: existing.passportCode,
            detailsJson: JSON.stringify({ reason })
          });
          return rows;
        });
        res.json({ passport: updated });
      } catch (error) {
        console.error("POST /api/food-passports/:id/recall failed:", error);
        res.status(500).json({ error: "Failed to update recall status." });
      }
    }
  );
  app.post("/api/payments/payos/create-link", requireAuth, async (req, res) => {
    try {
      const orderId = Number(req.body?.orderId);
      if (!orderId) {
        res.status(400).json({ error: "orderId is required." });
        return;
      }
      const [order] = await db.select().from(orders).where(eq3(orders.id, orderId)).limit(1);
      if (!order) {
        res.status(404).json({ error: "Order not found." });
        return;
      }
      const appUrl = process.env["APP_URL"] || "http://localhost:3000";
      const amountVnd = order.paymentStatus === "deposit_paid" ? Math.max(0, order.totalVnd - order.paidVnd) : order.totalVnd;
      const link = await createPayosPaymentLink({
        orderCode: order.id,
        orderNumber: order.orderNumber,
        amountVnd,
        description: `BAKERA ${order.orderNumber}`,
        returnUrl: `${appUrl}/account`,
        cancelUrl: `${appUrl}/account`,
        buyerName: order.customerName,
        buyerEmail: req.user?.email
      });
      res.json({ payment: link, providerStatus: getPayosConfigStatus() });
    } catch (error) {
      console.error("POST /api/payments/payos/create-link failed:", error);
      res.status(502).json({ error: "Unable to create PayOS payment link." });
    }
  });
  app.post("/api/payments/payos/webhook", async (req, res) => {
    try {
      const payload = req.body ?? {};
      const data = payload.data && typeof payload.data === "object" ? payload.data : null;
      const signature = typeof payload.signature === "string" ? payload.signature : "";
      if (!data || !verifyPayosWebhookSignature(data, signature)) {
        res.status(401).json({ error: "Invalid PayOS webhook signature." });
        return;
      }
      const orderCode = Number(data.orderCode);
      const paidAmount = Number(data.amount || 0);
      const [existing] = await db.select().from(orders).where(eq3(orders.id, orderCode)).limit(1);
      if (!existing) {
        res.status(404).json({ error: "Referenced order not found." });
        return;
      }
      if (existing.paymentStatus === "paid" && !existing.isDemoPayment) {
        res.json({ status: "idempotent_already_paid", orderNumber: existing.orderNumber });
        return;
      }
      await db.transaction(async (tx) => {
        const nextPaid = existing.paidVnd + paidAmount;
        await tx.update(orders).set({
          paidVnd: nextPaid,
          paymentStatus: nextPaid >= existing.totalVnd ? "paid" : "deposit_paid",
          isDemoPayment: false,
          updatedAt: /* @__PURE__ */ new Date()
        }).where(eq3(orders.id, existing.id));
        await tx.insert(auditLogs).values({
          organizationId: existing.organizationId,
          actorUid: "payos-webhook",
          actorEmail: "webhook@payos.vn",
          actorRole: "system",
          action: "PAYOS_WEBHOOK_RECONCILED",
          resourceType: "order",
          resourceId: existing.orderNumber,
          detailsJson: JSON.stringify({ paidAmount, orderCode })
        });
      });
      res.json({ status: "reconciled", orderNumber: existing.orderNumber });
    } catch (error) {
      console.error("POST /api/payments/payos/webhook failed:", error);
      res.status(500).json({ error: "Webhook processing failed." });
    }
  });
  app.get("/api/courses", async (_req, res) => {
    try {
      const rows = await withSeed(() => db.select().from(courses).orderBy(desc(courses.enrolledCount)));
      res.json({ courses: rows.map((c) => ({ ...c, syllabus: JSON.parse(c.syllabusJson || "[]") })) });
    } catch (error) {
      console.error("GET /api/courses failed:", error);
      res.status(500).json({ error: "Failed to fetch academy courses." });
    }
  });
  app.get("/api/community", async (_req, res) => {
    try {
      const rows = await withSeed(() => db.select().from(communityPosts).orderBy(desc(communityPosts.createdAt)));
      res.json({ posts: rows });
    } catch (error) {
      console.error("GET /api/community failed:", error);
      res.status(500).json({ error: "Failed to load community feed." });
    }
  });
  app.post("/api/community", requireAuth, async (req, res) => {
    try {
      await ensureSeeded();
      const parsed = z.object({
        authorName: z.string().min(2).max(100),
        authorRole: z.string().min(2).max(60).default("Baker"),
        bakeryName: z.string().min(2).max(100).default("BAKERA Community"),
        category: z.enum(["showcase", "recipe", "event", "competition", "job"]).default("showcase"),
        title: z.string().min(4).max(180),
        body: z.string().min(10).max(2e3)
      }).safeParse(req.body);
      if (!parsed.success) {
        res.status(400).json({ error: "Please complete title and post body." });
        return;
      }
      const [post] = await db.insert(communityPosts).values(parsed.data).returning();
      res.status(201).json({ post });
    } catch (error) {
      console.error("POST /api/community failed:", error);
      res.status(500).json({ error: "Failed to publish community post." });
    }
  });
  app.get(
    "/api/analytics/overview",
    requireAuth,
    requirePermission("finance:view"),
    requireOrganizationMembership(),
    async (req, res) => {
      try {
        const allowedOrgs = getAllowedOrganizationIds(req);
        const [allOrders, allRecipes, allLots, allMos, allOrgs, allProducts, allEquipment, logs, allBranches] = await withSeed(
          () => Promise.all([
            allowedOrgs === "all" ? db.select().from(orders) : allowedOrgs.length ? db.select().from(orders).where(inArray(orders.organizationId, allowedOrgs)) : Promise.resolve([]),
            allowedOrgs === "all" ? db.select().from(recipes) : allowedOrgs.length ? db.select().from(recipes).where(inArray(recipes.organizationId, allowedOrgs)) : Promise.resolve([]),
            allowedOrgs === "all" ? db.select().from(inventoryLots) : allowedOrgs.length ? db.select().from(inventoryLots).where(inArray(inventoryLots.organizationId, allowedOrgs)) : Promise.resolve([]),
            allowedOrgs === "all" ? db.select().from(manufacturingOrders) : allowedOrgs.length ? db.select().from(manufacturingOrders).where(inArray(manufacturingOrders.organizationId, allowedOrgs)) : Promise.resolve([]),
            db.select().from(organizations),
            allowedOrgs === "all" ? db.select().from(products) : allowedOrgs.length ? db.select().from(products).where(inArray(products.organizationId, allowedOrgs)) : Promise.resolve([]),
            allowedOrgs === "all" ? db.select().from(equipmentAssets) : allowedOrgs.length ? db.select().from(equipmentAssets).where(inArray(equipmentAssets.organizationId, allowedOrgs)) : Promise.resolve([]),
            db.select().from(auditLogs).orderBy(desc(auditLogs.createdAt)).limit(30),
            allowedOrgs === "all" ? db.select().from(branches) : allowedOrgs.length ? db.select().from(branches).where(inArray(branches.organizationId, allowedOrgs)) : Promise.resolve([])
          ])
        );
        const gmvVnd = allOrders.reduce((s, o) => s + o.totalVnd, 0);
        const collectedVnd = allOrders.reduce((s, o) => s + o.paidVnd, 0);
        const receivableVnd = Math.max(0, gmvVnd - collectedVnd);
        const avgOrderValueVnd = allOrders.length > 0 ? Math.round(gmvVnd / allOrders.length) : 0;
        const completedCount = allOrders.filter((o) => o.status === "completed").length;
        const pendingOrders = allOrders.filter((o) => !["completed", "cancelled", "refunded"].includes(o.status)).length;
        const todayIso = (/* @__PURE__ */ new Date()).toISOString().slice(0, 10);
        const soonIso = new Date(Date.now() + 14 * 864e5).toISOString().slice(0, 10);
        const lowStockLots = allLots.filter((l) => l.qtyOnHand - l.qtyReserved <= l.reorderPoint);
        const expiringSoonLots = allLots.filter((l) => l.expiresAt >= todayIso && l.expiresAt <= soonIso);
        const inventoryValuationVnd = Math.round(allLots.reduce((s, l) => s + l.qtyOnHand * l.unitCostVnd, 0));
        const avgGrossMarginPct = allRecipes.length > 0 ? Number((allRecipes.reduce((s, r) => s + r.targetMarginPercent, 0) / allRecipes.length).toFixed(1)) : 62;
        const plannedUnits = allMos.reduce((s, m) => s + m.plannedQty, 0);
        const actualUnits = allMos.reduce((s, m) => s + m.actualQty, 0);
        const wasteUnits = allMos.reduce((s, m) => s + m.wasteQty, 0);
        const yieldPct = plannedUnits > 0 ? Number((actualUnits / plannedUnits * 100).toFixed(1)) : 100;
        const channelMap = {};
        for (const o of allOrders) {
          if (!channelMap[o.channel]) channelMap[o.channel] = { channel: o.channel, revenueVnd: 0, orders: 0 };
          channelMap[o.channel].revenueVnd += o.totalVnd;
          channelMap[o.channel].orders += 1;
        }
        const avgEquipmentUtilizationPct = allEquipment.length > 0 ? Math.round(allEquipment.reduce((s, e) => s + e.utilizationPercent, 0) / allEquipment.length) : 0;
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
            activeManufacturingOrders: allMos.filter((m) => m.stage !== "dispatch").length,
            productionYieldPct: yieldPct,
            wasteUnits,
            avgEquipmentUtilizationPct
          },
          revenueByChannel: Object.values(channelMap),
          branches: allBranches,
          intelligenceEngines: SIXTEEN_INTELLIGENCE_ENGINES,
          integrations: INTEGRATION_ADAPTERS,
          payosStatus: getPayosConfigStatus(),
          emailStatus: getEmailProviderStatus(),
          auditLogs: hasPermission(req.activeRole, "admin:audit") ? logs : logs.filter((l) => allowedOrgs === "all" || l.organizationId && allowedOrgs.includes(l.organizationId)),
          metricDefinitions: [
            { metric: "GMV", formula: "SUM(orders.total_vnd) tr\xEAn ph\u1EA1m vi t\u1ED5 ch\u1EE9c \u0111\u01B0\u1EE3c c\u1EA5p quy\u1EC1n trong PostgreSQL." },
            { metric: "AOV", formula: "GMV / COUNT(orders) \u2014 gi\xE1 tr\u1ECB \u0111\u01A1n h\xE0ng b\xECnh qu\xE2n." },
            { metric: "Gross Margin %", formula: "(Gi\xE1 b\xE1n - Gi\xE1 v\u1ED1n \u0111\u01A1n v\u1ECB) / Gi\xE1 b\xE1n \xD7 100 (kh\xE1c v\u1EDBi Markup %)." },
            { metric: "Production Yield %", formula: "SUM(actual_qty) / SUM(planned_qty) \xD7 100 tr\xEAn b\u1EA3ng manufacturing_orders." }
          ]
        });
      } catch (error) {
        console.error("GET /api/analytics/overview failed:", error);
        res.status(500).json({ error: "Failed to compute analytics." });
      }
    }
  );
  app.post("/api/intelligence/run", requireAuth, (req, res) => {
    const code = String(req.body?.code || "BAKERA LINGUA");
    const valid = SIXTEEN_INTELLIGENCE_ENGINES.some((e) => e.code === code);
    if (!valid) {
      res.status(400).json({ error: "Unknown BAKERA intelligence engine code." });
      return;
    }
    const output = executeIntelligenceEngine(code, req.body?.payload || {});
    res.json(output);
  });
  app.post("/api/ai/copilot", requireAuth, requireOrganizationMembership(), async (req, res) => {
    try {
      const question = String(req.body?.question || "").trim();
      const locale = String(req.body?.locale || "vi");
      if (!question) {
        res.status(400).json({ error: "Question is required." });
        return;
      }
      const allowedOrgs = getAllowedOrganizationIds(req);
      const [allOrders, allRecipes, allLots, allMos] = await withSeed(
        () => Promise.all([
          allowedOrgs === "all" ? db.select().from(orders) : allowedOrgs.length ? db.select().from(orders).where(inArray(orders.organizationId, allowedOrgs)) : Promise.resolve([]),
          allowedOrgs === "all" ? db.select().from(recipes) : allowedOrgs.length ? db.select().from(recipes).where(inArray(recipes.organizationId, allowedOrgs)) : Promise.resolve([]),
          allowedOrgs === "all" ? db.select().from(inventoryLots) : allowedOrgs.length ? db.select().from(inventoryLots).where(inArray(inventoryLots.organizationId, allowedOrgs)) : Promise.resolve([]),
          allowedOrgs === "all" ? db.select().from(manufacturingOrders) : allowedOrgs.length ? db.select().from(manufacturingOrders).where(inArray(manufacturingOrders.organizationId, allowedOrgs)) : Promise.resolve([])
        ])
      );
      const todayIso = (/* @__PURE__ */ new Date()).toISOString().slice(0, 10);
      const soonIso = new Date(Date.now() + 14 * 864e5).toISOString().slice(0, 10);
      const result = await runBakeraCopilot({
        question,
        locale,
        liveContext: {
          totalRevenueVnd: allOrders.reduce((s, o) => s + o.totalVnd, 0),
          orderCount: allOrders.length,
          pendingOrders: allOrders.filter((o) => !["completed", "cancelled", "refunded"].includes(o.status)).length,
          lowStockCount: allLots.filter((l) => l.qtyOnHand - l.qtyReserved <= l.reorderPoint).length,
          expiringSoonCount: allLots.filter((l) => l.expiresAt >= todayIso && l.expiresAt <= soonIso).length,
          activeProductionOrders: allMos.filter((m) => m.stage !== "dispatch").length,
          avgGrossMarginPct: allRecipes.length > 0 ? Number((allRecipes.reduce((s, r) => s + r.targetMarginPercent, 0) / allRecipes.length).toFixed(1)) : 62
        }
      });
      res.json(result);
    } catch (error) {
      console.error("POST /api/ai/copilot failed:", error);
      res.status(502).json({ error: "BAKERA AI Copilot is temporarily unavailable." });
    }
  });
  app.get("/api/admin/overview", requireAuth, requirePermission("admin:platform"), async (_req, res) => {
    try {
      const [allUsers, allOrgs, logs] = await withSeed(
        () => Promise.all([
          db.select().from(users).orderBy(desc(users.createdAt)).limit(50),
          db.select().from(organizations).orderBy(desc(organizations.createdAt)),
          db.select().from(auditLogs).orderBy(desc(auditLogs.createdAt)).limit(50)
        ])
      );
      res.json({
        users: allUsers.map((u) => ({
          id: u.id,
          email: u.email,
          fullName: u.fullName,
          activeRole: u.activeRole,
          preferredLang: u.preferredLang,
          loyaltyPoints: u.loyaltyPoints
        })),
        organizations: allOrgs,
        auditLogs: logs,
        notifications: getNotificationHistory(),
        payosStatus: getPayosConfigStatus(),
        emailStatus: getEmailProviderStatus(),
        databaseConfig: getDatabaseConfigSummary()
      });
    } catch (error) {
      console.error("GET /api/admin/overview failed:", error);
      res.status(500).json({ error: "Failed to load platform administration overview." });
    }
  });
  app.post(
    "/api/admin/seed-demo",
    requireAuth,
    requirePermission("admin:platform"),
    async (req, res) => {
      if (process.env["COMMERCIAL_PRODUCTION"] === "true" || process.env["NODE_ENV"] === "production") {
        res.status(403).json({
          error: "Kh\xF4ng cho ph\xE9p kh\u1EDFi t\u1EA1o d\u1EEF li\u1EC7u m\u1EABu tr\xEAn m\xF4i tr\u01B0\u1EDDng production th\u01B0\u01A1ng m\u1EA1i.",
          code: "DEMO_SEED_BLOCKED_IN_PROD"
        });
        return;
      }
      if (activeSeedTask) {
        res.status(409).json({
          error: "M\u1ED9t ti\u1EBFn tr\xECnh kh\u1EDFi t\u1EA1o d\u1EEF li\u1EC7u m\u1EABu \u0111ang ch\u1EA1y. Vui l\xF2ng \u0111\u1EE3i ho\xE0n t\u1EA5t.",
          code: "SEED_IN_PROGRESS"
        });
        return;
      }
      const stage = req.body?.stage === "B" ? "B" : "A";
      const confirm = req.body?.confirmDemo === true;
      if (!confirm) {
        res.status(400).json({ error: "C\u1EA7n x\xE1c nh\u1EADn r\xF5 r\xE0ng confirmDemo: true \u0111\u1EC3 kh\u1EDFi t\u1EA1o d\u1EEF li\u1EC7u." });
        return;
      }
      activeSeedTask = runScaleSeed(stage);
      try {
        const result = await activeSeedTask;
        res.json({ status: "seeded", ...result });
      } catch (error) {
        console.error("POST /api/admin/seed-demo failed:", error);
        res.status(500).json({ error: "Kh\u1EDFi t\u1EA1o d\u1EEF li\u1EC7u m\u1EABu th\u1EA5t b\u1EA1i." });
      } finally {
        activeSeedTask = null;
      }
    }
  );
  return app;
}
export {
  createApp
};
