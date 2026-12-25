/**
 * BAKERA Deterministic Progressive Demo Seeder (Stage A & Stage B)
 *
 * SAFETY GUARD: Never runs in NODE_ENV=production and requires explicit CLI flag:
 *   npx tsx src/db/seedScale.ts --stage=A --confirm-demo
 *   npx tsx src/db/seedScale.ts --stage=B --confirm-demo
 *
 * Stage A target profile: 100 bakeries, 150 branches, 1,000 products, 50 suppliers
 * Stage B target profile: 300 bakeries, 500 branches, 3,000 products, 120 suppliers
 */
import { eq } from 'drizzle-orm';
import { db } from './index.ts';
import { branches, organizations, products } from './schema.ts';

export interface ScaleStageConfig {
  stage: 'A' | 'B';
  bakeries: number;
  suppliers: number;
  branches: number;
  products: number;
}

export const STAGE_CONFIGS: Record<'A' | 'B', ScaleStageConfig> = {
  A: { stage: 'A', bakeries: 60, suppliers: 30, branches: 100, products: 600 },
  B: { stage: 'B', bakeries: 250, suppliers: 120, branches: 450, products: 5000 },
};

const CITIES = [
  { city: 'TP. Hồ Chí Minh', lat: 10.7769, lng: 106.7009 },
  { city: 'Hà Nội', lat: 21.0278, lng: 105.8342 },
  { city: 'Đà Nẵng', lat: 16.0544, lng: 108.2022 },
  { city: 'Cần Thơ', lat: 10.0452, lng: 105.7469 },
  { city: 'Đà Lạt', lat: 11.9404, lng: 108.4583 },
  { city: 'Hải Phòng', lat: 20.8449, lng: 106.6881 },
];

const CATEGORIES = ['bread', 'pastry', 'cake', 'wholesale'];
const PRODUCT_IMAGES = [
  '/images/hero-bakery.jpg',
  '/images/croissant-butter.jpg',
  '/images/cake-celebration.jpg',
  '/images/sourdough-loaf.jpg',
  '/images/mousse-pastry.jpg',
  '/images/fruit-tart.jpg',
  '/images/gift-box.jpg',
  '/images/office-teabreak.jpg',
  '/images/party-accessories.jpg',
  '/images/workshop-kitchen.jpg',
];

function deterministicOffset(seed: number): number {
  const x = Math.sin(seed * 9301 + 49297) * 233280;
  return (x - Math.floor(x) - 0.5) * 0.08;
}

export async function runScaleSeed(stage: 'A' | 'B'): Promise<{
  stage: 'A' | 'B';
  insertedOrganizations: number;
  insertedBranches: number;
  insertedProducts: number;
}> {
  if (process.env.NODE_ENV === 'production') {
    throw new Error('REFUSED: Synthetic demo seed cannot run when NODE_ENV=production.');
  }
  const cfg = STAGE_CONFIGS[stage];
  let insertedOrganizations = 0;
  let insertedBranches = 0;
  let insertedProducts = 0;
  const orgIds: number[] = [];

  const totalOrgs = cfg.bakeries + cfg.suppliers;
  for (let i = 1; i <= totalOrgs; i++) {
    const isSupplier = i > cfg.bakeries;
    const slug = `demo-stage-${stage.toLowerCase()}-${isSupplier ? 'supplier' : 'bakery'}-${String(i).padStart(4, '0')}`;
    const existing = await db.select().from(organizations).where(eq(organizations.slug, slug)).limit(1);
    if (existing.length > 0) {
      orgIds.push(existing[0].id);
      continue;
    }
    const loc = CITIES[i % CITIES.length];
    const [created] = await db
      .insert(organizations)
      .values({
        slug,
        name: isSupplier ? `[DEMO] Nhà cung cấp B2B #${i - cfg.bakeries}` : `[DEMO] Tiệm bánh thủ công #${i}`,
        businessType: isSupplier ? 'supplier' : i % 10 === 0 ? 'factory' : 'bakery',
        city: loc.city,
        district: `Quận ${(i % 12) + 1}`,
        address: `Số ${10 + (i % 190)} Đường Mẫu, ${loc.city}`,
        lat: Number((loc.lat + deterministicOffset(i)).toFixed(6)),
        lng: Number((loc.lng + deterministicOffset(i + 999)).toFixed(6)),
        rating: Number((4.4 + (i % 6) * 0.1).toFixed(1)),
        verified: i % 3 !== 0,
        coverImage: PRODUCT_IMAGES[i % PRODUCT_IMAGES.length],
        description: `Dữ liệu mô phỏng tổng hợp Stage ${stage} (không phải dữ liệu sản xuất thật).`,
      })
      .returning();
    orgIds.push(created.id);
    insertedOrganizations++;
  }

  for (let b = 1; b <= cfg.branches; b++) {
    const orgId = orgIds[(b - 1) % orgIds.length];
    const branchName = `[DEMO ${stage}] Chi nhánh #${b}`;
    const loc = CITIES[b % CITIES.length];
    const existing = await db
      .select()
      .from(branches)
      .where(eq(branches.name, branchName))
      .limit(1);
    if (existing.length > 0) continue;
    await db.insert(branches).values({
      organizationId: orgId,
      name: branchName,
      code: `DEMO-${stage}-BR-${String(b).padStart(4, '0')}`,
      city: loc.city,
      district: `Quận ${(b % 12) + 1}`,
      address: `${b} Đường Chi Nhánh Demo, ${loc.city}`,
      lat: Number((loc.lat + deterministicOffset(b + 5000)).toFixed(6)),
      lng: Number((loc.lng + deterministicOffset(b + 8000)).toFixed(6)),
      openingHours: '06:30 - 21:30',
      isActive: true,
    });
    insertedBranches++;
  }

  for (let p = 1; p <= cfg.products; p++) {
    const slug = `demo-${stage.toLowerCase()}-sku-${String(p).padStart(5, '0')}`;
    const existing = await db.select().from(products).where(eq(products.slug, slug)).limit(1);
    if (existing.length > 0) continue;
    const orgId = orgIds[(p - 1) % Math.min(cfg.bakeries, orgIds.length)];
    const cat = CATEGORIES[p % CATEGORIES.length];
    const unitPrice = 35000 + (p % 15) * 15000;
    await db.insert(products).values({
      organizationId: orgId,
      sku: `DEMO-${stage}-${String(p).padStart(5, '0')}`,
      slug,
      name: `[DEMO] Sản phẩm bánh mẫu #${p}`,
      nameEn: `[DEMO] Artisan Bakery SKU #${p}`,
      category: cat,
      priceVnd: unitPrice,
      wholesalePriceVnd: Math.round(unitPrice * 0.78),
      moq: cat === 'wholesale' ? 20 : 1,
      costVnd: Math.round(unitPrice * 0.42),
      stockQty: 15 + (p % 40),
      imageUrl: PRODUCT_IMAGES[p % PRODUCT_IMAGES.length],
      description: `Sản phẩm mô phỏng Stage ${stage} phục vụ kiểm thử tải và tìm kiếm.`,
      allergensJson: JSON.stringify(['Gluten', 'Dairy']),
    });
    insertedProducts++;
  }

  return { stage, insertedOrganizations, insertedBranches, insertedProducts };
}

const isDirectCli =
  typeof process !== 'undefined' &&
  Array.isArray(process.argv) &&
  typeof process.argv[1] === 'string' &&
  process.argv[1].endsWith('seedScale.ts') &&
  import.meta.url === `file://${process.argv[1]}`;

if (isDirectCli) {
  (async () => {
    await import('dotenv/config');
    const stageArg = process.argv.find((a) => a.startsWith('--stage='))?.split('=')[1];
    const confirmed = process.argv.includes('--confirm-demo');
    if (!confirmed || (stageArg !== 'A' && stageArg !== 'B')) {
      console.error('Usage: npx tsx src/db/seedScale.ts --stage=A|B --confirm-demo');
      process.exit(1);
    }
    const res = await runScaleSeed(stageArg);
    console.log('BAKERA deterministic scale seed complete:', res);
    process.exit(0);
  })().catch((err) => {
    console.error(err);
    process.exit(1);
  });
}
