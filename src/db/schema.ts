import {
  boolean,
  doublePrecision,
  integer,
  pgTable,
  serial,
  text,
  timestamp,
} from 'drizzle-orm/pg-core';

export const users = pgTable('users', {
  id: serial('id').primaryKey(),
  uid: text('uid').notNull().unique(),
  email: text('email').notNull(),
  fullName: text('full_name').notNull().default('BAKERA Member'),
  phone: text('phone').default(''),
  preferredLang: text('preferred_lang').notNull().default('vi'),
  loyaltyPoints: integer('loyalty_points').notNull().default(250),
  membershipTier: text('membership_tier').notNull().default('Artisan'),
  activeRole: text('active_role').notNull().default('bakery_owner'),
  activeOrgId: integer('active_org_id'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

export const organizations = pgTable('organizations', {
  id: serial('id').primaryKey(),
  slug: text('slug').notNull().unique(),
  name: text('name').notNull(),
  businessType: text('business_type').notNull().default('bakery'), // bakery | home_baker | factory | supplier | equipment_vendor | franchise | academy
  city: text('city').notNull(),
  district: text('district').notNull(),
  address: text('address').notNull(),
  hideExactAddress: boolean('hide_exact_address').notNull().default(false),
  lat: doublePrecision('lat').notNull(),
  lng: doublePrecision('lng').notNull(),
  deliveryRadiusKm: doublePrecision('delivery_radius_km').notNull().default(8),
  rating: doublePrecision('rating').notNull().default(4.8),
  reviewCount: integer('review_count').notNull().default(0),
  certificationsJson: text('certifications_json').notNull().default('[]'),
  capabilitiesJson: text('capabilities_json').notNull().default('[]'),
  openingHours: text('opening_hours').notNull().default('06:30 - 21:00'),
  sameDayEligible: boolean('same_day_eligible').notNull().default(true),
  verified: boolean('verified').notNull().default(true),
  subscriptionPlan: text('subscription_plan').notNull().default('business'),
  coverImage: text('cover_image').notNull(),
  description: text('description').notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const organizationMembers = pgTable('organization_members', {
  id: serial('id').primaryKey(),
  organizationId: integer('organization_id')
    .references(() => organizations.id, { onDelete: 'cascade' })
    .notNull(),
  userId: integer('user_id')
    .references(() => users.id, { onDelete: 'cascade' })
    .notNull(),
  role: text('role').notNull().default('bakery_owner'),
  branchName: text('branch_name').notNull().default('Flagship'),
  status: text('status').notNull().default('active'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const branches = pgTable('branches', {
  id: serial('id').primaryKey(),
  organizationId: integer('organization_id')
    .references(() => organizations.id, { onDelete: 'cascade' })
    .notNull(),
  name: text('name').notNull(),
  code: text('code').notNull(),
  city: text('city').notNull(),
  district: text('district').notNull(),
  address: text('address').notNull(),
  lat: doublePrecision('lat').notNull(),
  lng: doublePrecision('lng').notNull(),
  openingHours: text('opening_hours').notNull().default('07:00 - 21:00'),
  isActive: boolean('is_active').notNull().default(true),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const products = pgTable('products', {
  id: serial('id').primaryKey(),
  organizationId: integer('organization_id')
    .references(() => organizations.id, { onDelete: 'cascade' })
    .notNull(),
  slug: text('slug').notNull().unique(),
  sku: text('sku').notNull(),
  name: text('name').notNull(),
  nameEn: text('name_en').notNull(),
  category: text('category').notNull(),
  subCategory: text('sub_category').notNull().default('artisan'),
  description: text('description').notNull(),
  priceVnd: integer('price_vnd').notNull(),
  wholesalePriceVnd: integer('wholesale_price_vnd').notNull(),
  moq: integer('moq').notNull().default(10),
  costVnd: integer('cost_vnd').notNull(),
  unit: text('unit').notNull().default('cái'),
  weightGrams: integer('weight_grams').notNull().default(180),
  servings: integer('servings').notNull().default(1),
  prepTimeHours: integer('prep_time_hours').notNull().default(2),
  shelfLifeHours: integer('shelf_life_hours').notNull().default(48),
  storageInstructions: text('storage_instructions').notNull().default('Bảo quản mát 4°C - 8°C'),
  allergensJson: text('allergens_json').notNull().default('["Gluten","Dairy","Eggs"]'),
  dietaryJson: text('dietary_json').notNull().default('[]'),
  variantsJson: text('variants_json').notNull().default('[]'),
  stockQty: integer('stock_qty').notNull().default(20),
  imageUrl: text('image_url').notNull(),
  rating: doublePrecision('rating').notNull().default(4.8),
  reviewCount: integer('review_count').notNull().default(12),
  isRescueEligible: boolean('is_rescue_eligible').notNull().default(false),
  rescuePriceVnd: integer('rescue_price_vnd'),
  rescuePickupWindow: text('rescue_pickup_window'),
  isFeatured: boolean('is_featured').notNull().default(false),
  isActive: boolean('is_active').notNull().default(true),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const cakeDesigns = pgTable('cake_designs', {
  id: serial('id').primaryKey(),
  userId: integer('user_id').references(() => users.id, { onDelete: 'set null' }),
  title: text('title').notNull(),
  shape: text('shape').notNull().default('round'), // round | square | heart | hexagon
  sizeCm: integer('size_cm').notNull().default(20),
  tiers: integer('tiers').notNull().default(2),
  sponge: text('sponge').notNull().default('vanilla_bean'),
  filling: text('filling').notNull().default('salted_caramel_fig'),
  frosting: text('frosting').notNull().default('swiss_meringue'),
  decoration: text('decoration').notNull().default('botanical_gold'),
  colorHex: text('color_hex').notNull().default('#F5EDE1'),
  accentHex: text('accent_hex').notNull().default('#B98246'),
  inscription: text('inscription').notNull().default('Chúc Mừng Sinh Nhật'),
  servings: integer('servings').notNull().default(24),
  budgetVnd: integer('budget_vnd').notNull().default(1450000),
  eventDate: text('event_date').notNull().default('2026-12-30'),
  dietaryNotes: text('dietary_notes').notNull().default('Ít đường'),
  allergenNotes: text('allergen_notes').notNull().default('Không đậu phộng'),
  fulfillmentType: text('fulfillment_type').notNull().default('delivery'),
  estimatedPriceVnd: integer('estimated_price_vnd').notNull().default(1380000),
  estimatedLeadHours: integer('estimated_lead_hours').notNull().default(36),
  feasibilityStatus: text('feasibility_status').notNull().default('feasible_pending_bakery_approval'),
  aiConceptNote: text('ai_concept_note').notNull().default(''),
  version: integer('version').notNull().default(1),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const cakeRequests = pgTable('cake_requests', {
  id: serial('id').primaryKey(),
  userId: integer('user_id').references(() => users.id, { onDelete: 'set null' }),
  designId: integer('design_id').references(() => cakeDesigns.id, { onDelete: 'set null' }),
  customerName: text('customer_name').notNull(),
  customerPhone: text('customer_phone').notNull(),
  title: text('title').notNull(),
  eventDate: text('event_date').notNull(),
  city: text('city').notNull(),
  district: text('district').notNull(),
  servings: integer('servings').notNull().default(20),
  budgetMinVnd: integer('budget_min_vnd').notNull(),
  budgetMaxVnd: integer('budget_max_vnd').notNull(),
  specificationsJson: text('specifications_json').notNull().default('{}'),
  status: text('status').notNull().default('open'), // open | quoted | accepted | deposit_paid | in_production | completed | cancelled
  selectedQuoteId: integer('selected_quote_id'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const cakeQuotations = pgTable('cake_quotations', {
  id: serial('id').primaryKey(),
  requestId: integer('request_id')
    .references(() => cakeRequests.id, { onDelete: 'cascade' })
    .notNull(),
  organizationId: integer('organization_id')
    .references(() => organizations.id, { onDelete: 'cascade' })
    .notNull(),
  bakeryName: text('bakery_name').notNull(),
  quotedPriceVnd: integer('quoted_price_vnd').notNull(),
  depositPercent: integer('deposit_percent').notNull().default(40),
  leadTimeHours: integer('lead_time_hours').notNull().default(24),
  notes: text('notes').notNull(),
  validUntil: text('valid_until').notNull(),
  status: text('status').notNull().default('pending'), // pending | accepted | rejected | expired
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const orders = pgTable('orders', {
  id: serial('id').primaryKey(),
  orderNumber: text('order_number').notNull().unique(),
  organizationId: integer('organization_id')
    .references(() => organizations.id, { onDelete: 'cascade' })
    .notNull(),
  branchName: text('branch_name').notNull().default('Flagship'),
  userId: integer('user_id').references(() => users.id, { onDelete: 'set null' }),
  customerName: text('customer_name').notNull(),
  customerPhone: text('customer_phone').notNull(),
  channel: text('channel').notNull().default('marketplace'), // marketplace | pos | custom_cake | wholesale | rescue
  status: text('status').notNull().default('pending_confirmation'),
  paymentStatus: text('payment_status').notNull().default('unpaid'), // unpaid | deposit_paid | paid | refund_pending | refunded
  paymentMethod: text('payment_method').notNull().default('qr_payos_demo'),
  subtotalVnd: integer('subtotal_vnd').notNull(),
  discountVnd: integer('discount_vnd').notNull().default(0),
  deliveryFeeVnd: integer('delivery_fee_vnd').notNull().default(0),
  taxVnd: integer('tax_vnd').notNull().default(0),
  totalVnd: integer('total_vnd').notNull(),
  depositVnd: integer('deposit_vnd').notNull().default(0),
  paidVnd: integer('paid_vnd').notNull().default(0),
  fulfillmentType: text('fulfillment_type').notNull().default('delivery'),
  deliveryAddress: text('delivery_address').notNull().default(''),
  scheduledAt: text('scheduled_at').notNull().default(''),
  notes: text('notes').notNull().default(''),
  isDemoPayment: boolean('is_demo_payment').notNull().default(true),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

export const orderItems = pgTable('order_items', {
  id: serial('id').primaryKey(),
  orderId: integer('order_id')
    .references(() => orders.id, { onDelete: 'cascade' })
    .notNull(),
  productId: integer('product_id').references(() => products.id, { onDelete: 'set null' }),
  productName: text('product_name').notNull(),
  variantSummary: text('variant_summary').notNull().default('Standard'),
  quantity: integer('quantity').notNull(),
  unitPriceVnd: integer('unit_price_vnd').notNull(),
  lineTotalVnd: integer('line_total_vnd').notNull(),
});

export const orderEvents = pgTable('order_events', {
  id: serial('id').primaryKey(),
  orderId: integer('order_id')
    .references(() => orders.id, { onDelete: 'cascade' })
    .notNull(),
  fromStatus: text('from_status').notNull(),
  toStatus: text('to_status').notNull(),
  actorUid: text('actor_uid').notNull().default('system'),
  actorRole: text('actor_role').notNull().default('system'),
  note: text('note').notNull().default(''),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const recipes = pgTable('recipes', {
  id: serial('id').primaryKey(),
  organizationId: integer('organization_id')
    .references(() => organizations.id, { onDelete: 'cascade' })
    .notNull(),
  code: text('code').notNull().unique(),
  name: text('name').notNull(),
  category: text('category').notNull(),
  version: integer('version').notNull().default(1),
  yieldQty: doublePrecision('yield_qty').notNull().default(12),
  yieldUnit: text('yield_unit').notNull().default('cái'),
  laborMinutes: integer('labor_minutes').notNull().default(90),
  laborRatePerHourVnd: integer('labor_rate_per_hour_vnd').notNull().default(85000),
  energyCostVnd: integer('energy_cost_vnd').notNull().default(35000),
  packagingCostVnd: integer('packaging_cost_vnd').notNull().default(42000),
  overheadPercent: doublePrecision('overhead_percent').notNull().default(12),
  expectedWastePercent: doublePrecision('expected_waste_percent').notNull().default(4),
  targetMarginPercent: doublePrecision('target_margin_percent').notNull().default(62),
  allergensJson: text('allergens_json').notNull().default('["Gluten","Dairy"]'),
  storageRequirements: text('storage_requirements').notNull().default('18°C nơi khô thoáng'),
  instructions: text('instructions').notNull().default(''),
  ingredientsJson: text('ingredients_json').notNull().default('[]'),
  computedTotalCostVnd: integer('computed_total_cost_vnd').notNull().default(0),
  computedUnitCostVnd: integer('computed_unit_cost_vnd').notNull().default(0),
  status: text('status').notNull().default('approved'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const inventoryLots = pgTable('inventory_lots', {
  id: serial('id').primaryKey(),
  organizationId: integer('organization_id')
    .references(() => organizations.id, { onDelete: 'cascade' })
    .notNull(),
  warehouseName: text('warehouse_name').notNull().default('Kho Chính Q1'),
  itemType: text('item_type').notNull().default('raw_material'), // raw_material | packaging | semi_finished | finished
  sku: text('sku').notNull(),
  name: text('name').notNull(),
  batchCode: text('batch_code').notNull(),
  supplierName: text('supplier_name').notNull(),
  origin: text('origin').notNull().default('Việt Nam'),
  unit: text('unit').notNull().default('kg'),
  qtyOnHand: doublePrecision('qty_on_hand').notNull().default(0),
  qtyReserved: doublePrecision('qty_reserved').notNull().default(0),
  reorderPoint: doublePrecision('reorder_point').notNull().default(10),
  unitCostVnd: integer('unit_cost_vnd').notNull().default(0),
  manufacturedAt: text('manufactured_at').notNull(),
  expiresAt: text('expires_at').notNull(),
  storageTemp: text('storage_temp').notNull().default('2°C - 6°C'),
  qualityStatus: text('quality_status').notNull().default('approved'), // approved | quarantine | recalled | expired
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const stockMovements = pgTable('stock_movements', {
  id: serial('id').primaryKey(),
  organizationId: integer('organization_id')
    .references(() => organizations.id, { onDelete: 'cascade' })
    .notNull(),
  lotId: integer('lot_id')
    .references(() => inventoryLots.id, { onDelete: 'cascade' })
    .notNull(),
  movementType: text('movement_type').notNull(), // receipt | issue | reservation | release | adjustment | transfer | waste | rescue
  quantityDelta: doublePrecision('quantity_delta').notNull(),
  reason: text('reason').notNull(),
  referenceCode: text('reference_code').notNull().default(''),
  actorEmail: text('actor_email').notNull().default('ops@bakera.vn'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const manufacturingOrders = pgTable('manufacturing_orders', {
  id: serial('id').primaryKey(),
  organizationId: integer('organization_id')
    .references(() => organizations.id, { onDelete: 'cascade' })
    .notNull(),
  moNumber: text('mo_number').notNull().unique(),
  orderId: integer('order_id').references(() => orders.id, { onDelete: 'set null' }),
  recipeId: integer('recipe_id').references(() => recipes.id, { onDelete: 'set null' }),
  productName: text('product_name').notNull(),
  productionType: text('production_type').notNull().default('make_to_stock'),
  plannedQty: integer('planned_qty').notNull(),
  actualQty: integer('actual_qty').notNull().default(0),
  wasteQty: integer('waste_qty').notNull().default(0),
  stage: text('stage').notNull().default('material_preparation'),
  assignedEquipment: text('assigned_equipment').notNull().default('Deck Oven #01'),
  assignedBaker: text('assigned_baker').notNull().default('Chef Minh Quân'),
  scheduledStart: text('scheduled_start').notNull(),
  scheduledEnd: text('scheduled_end').notNull(),
  estimatedMinutes: integer('estimated_minutes').notNull().default(120),
  qualityStatus: text('quality_status').notNull().default('pending'),
  notes: text('notes').notNull().default(''),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const equipmentAssets = pgTable('equipment_assets', {
  id: serial('id').primaryKey(),
  organizationId: integer('organization_id')
    .references(() => organizations.id, { onDelete: 'cascade' })
    .notNull(),
  name: text('name').notNull(),
  category: text('category').notNull(), // oven | mixer | proofer | chiller | freezer | sheeter
  capacityUnitsPerHour: integer('capacity_units_per_hour').notNull().default(48),
  powerKw: doublePrecision('power_kw').notNull().default(6.5),
  status: text('status').notNull().default('operational'), // operational | maintenance | downtime
  nextMaintenanceDate: text('next_maintenance_date').notNull(),
  utilizationPercent: integer('utilization_percent').notNull().default(72),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const foodPassports = pgTable('food_passports', {
  id: serial('id').primaryKey(),
  passportCode: text('passport_code').notNull().unique(),
  organizationId: integer('organization_id')
    .references(() => organizations.id, { onDelete: 'cascade' })
    .notNull(),
  productName: text('product_name').notNull(),
  batchCode: text('batch_code').notNull(),
  manufacturedAt: text('manufactured_at').notNull(),
  expiresAt: text('expires_at').notNull(),
  storageTemp: text('storage_temp').notNull(),
  ingredientLotsJson: text('ingredient_lots_json').notNull().default('[]'),
  allergensJson: text('allergens_json').notNull().default('[]'),
  crossContactWarning: text('cross_contact_warning')
    .notNull()
    .default('Sản xuất tại xưởng có sử dụng bột mì (gluten), sữa, trứng và các loại hạt.'),
  nutritionEstimateJson: text('nutrition_estimate_json').notNull().default('{}'),
  inspectionStatus: text('inspection_status').notNull().default('approved'),
  inspectorName: text('inspector_name').notNull().default('Nguyễn Lan Anh (QC)'),
  recallStatus: text('recall_status').notNull().default('clear'), // clear | active_recall | closed
  recallReason: text('recall_reason').notNull().default(''),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const posShifts = pgTable('pos_shifts', {
  id: serial('id').primaryKey(),
  organizationId: integer('organization_id')
    .references(() => organizations.id, { onDelete: 'cascade' })
    .notNull(),
  branchName: text('branch_name').notNull().default('Flagship Q1'),
  cashierName: text('cashier_name').notNull(),
  openingCashVnd: integer('opening_cash_vnd').notNull().default(2000000),
  expectedCashVnd: integer('expected_cash_vnd').notNull().default(2000000),
  actualCashVnd: integer('actual_cash_vnd'),
  totalSalesVnd: integer('total_sales_vnd').notNull().default(0),
  orderCount: integer('order_count').notNull().default(0),
  status: text('status').notNull().default('open'), // open | closed
  openedAt: timestamp('opened_at').defaultNow().notNull(),
  closedAt: timestamp('closed_at'),
});

export const courses = pgTable('courses', {
  id: serial('id').primaryKey(),
  slug: text('slug').notNull().unique(),
  title: text('title').notNull(),
  instructorName: text('instructor_name').notNull(),
  level: text('level').notNull().default('Intermediate'),
  format: text('format').notNull().default('online_course'), // online_course | workshop
  city: text('city').notNull().default('TP. Hồ Chí Minh'),
  durationHours: integer('duration_hours').notNull().default(12),
  priceVnd: integer('price_vnd').notNull(),
  rating: doublePrecision('rating').notNull().default(4.9),
  enrolledCount: integer('enrolled_count').notNull().default(140),
  category: text('category').notNull(),
  syllabusJson: text('syllabus_json').notNull().default('[]'),
  imageUrl: text('image_url').notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const communityPosts = pgTable('community_posts', {
  id: serial('id').primaryKey(),
  authorName: text('author_name').notNull(),
  authorRole: text('author_role').notNull(),
  bakeryName: text('bakery_name').notNull(),
  category: text('category').notNull().default('showcase'), // showcase | recipe | event | competition | job
  title: text('title').notNull(),
  body: text('body').notNull(),
  likesCount: integer('likes_count').notNull().default(0),
  commentsCount: integer('comments_count').notNull().default(0),
  imageUrl: text('image_url'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const auditLogs = pgTable('audit_logs', {
  id: serial('id').primaryKey(),
  organizationId: integer('organization_id'),
  actorUid: text('actor_uid').notNull().default('system'),
  actorEmail: text('actor_email').notNull().default('system@bakera.vn'),
  actorRole: text('actor_role').notNull().default('system'),
  action: text('action').notNull(),
  resourceType: text('resource_type').notNull(),
  resourceId: text('resource_id').notNull(),
  detailsJson: text('details_json').notNull().default('{}'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});
