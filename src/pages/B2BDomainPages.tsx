import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Building2, CheckCircle2, Factory, Gauge, Package, Send, ShieldCheck, Store, Wrench } from 'lucide-react';
import { useApp } from '../context/AppContext.tsx';
import { formatVnd } from '../domain/i18n.ts';
import { authFetch } from '../lib/firebase.ts';

interface OrgSummary {
  id: number;
  slug: string;
  name: string;
  businessType: string;
  city: string;
  address: string;
  phone: string;
  rating: number;
  verified: boolean;
  description: string;
}

// ============================================================
// 1. SUPPLIER MARKETPLACE (/suppliers)
// ============================================================
const INGREDIENT_WHOLESALE_CATALOG = [
  { sku: 'ING-FLOUR-T55-25KG', name: 'Bột mì Pháp T55 nguyên chất (Bao 25kg)', supplier: 'Cối Xay Vàng B2B', moq: 10, unitPriceVnd: 685000, origin: 'Pháp', leadDays: 2 },
  { sku: 'ING-BUTTER-AOP-10KG', name: 'Bơ tấm AOP Isigny 84% béo (Thùng 10kg)', supplier: 'Laiterie Đông Dương', moq: 4, unitPriceVnd: 3450000, origin: 'Normandy, Pháp', leadDays: 3 },
  { sku: 'ING-CHOC-70-5KG', name: 'Chocolate Couverture 70% Single Origin Bến Tre (Túi 5kg)', supplier: 'Cacao Mekong Artisan', moq: 6, unitPriceVnd: 1320000, origin: 'Bến Tre, VN', leadDays: 2 },
  { sku: 'ING-CREAM-35-12L', name: 'Kem tươi Whipping Cream 35.1% (Thùng 12 hộp 1L)', supplier: 'Laiterie Đông Dương', moq: 5, unitPriceVnd: 1580000, origin: 'New Zealand', leadDays: 1 },
  { sku: 'ING-BOX-CAKE-200', name: 'Hộp bánh kem cửa sổ kính kraft cao cấp 24×24cm (Thùng 200 hộp)', supplier: 'Bao Bì Thực Phẩm Xanh', moq: 3, unitPriceVnd: 1120000, origin: 'TP. HCM, VN', leadDays: 3 },
  { sku: 'ING-YEAST-SAF-10KG', name: 'Men khô ngọt Instant Gold (Thùng 20 gói 500g)', supplier: 'Cối Xay Vàng B2B', moq: 2, unitPriceVnd: 2280000, origin: 'Pháp', leadDays: 2 },
];

export const SuppliersPage: React.FC = () => {
  const { locale, t, showToast } = useApp();
  const [suppliers, setSuppliers] = useState<OrgSummary[]>([]);
  const [selectedSku, setSelectedSku] = useState(INGREDIENT_WHOLESALE_CATALOG[0].sku);
  const [qty, setQty] = useState(10);
  const [buyerCompany, setBuyerCompany] = useState('');
  const [note, setNote] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    fetch('/api/organizations')
      .then((r) => r.json())
      .then((d) => {
        const list = (d.organizations ?? []) as OrgSummary[];
        setSuppliers(list.filter((o) => o.businessType === 'supplier'));
      })
      .catch(() => {});
  }, []);

  const currentItem = INGREDIENT_WHOLESALE_CATALOG.find((i) => i.sku === selectedSku) ?? INGREDIENT_WHOLESALE_CATALOG[0];
  const estimatedTotal = currentItem.unitPriceVnd * Math.max(currentItem.moq, qty);

  const submitRfq = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const res = await authFetch('/api/community', {
        method: 'POST',
        body: JSON.stringify({
          authorName: buyerCompany.trim() || 'Tiệm bánh đối tác BAKERA',
          authorRole: 'procurement_buyer',
          bakeryName: buyerCompany.trim() || 'BAKERA B2B Buyer',
          category: 'job',
          title: `RFQ Nguyên liệu ${currentItem.sku} (${qty} đv)`,
          body: `Yêu cầu báo giá sỉ B2B cho ${currentItem.name} · Số lượng: ${qty} · Ước tính: ${formatVnd(estimatedTotal, locale)}. Ghi chú: ${note || 'Giao kho lạnh tiêu chuẩn.'}`,
        }),
      });
      if (res.ok) {
        setBuyerCompany('');
        setNote('');
        showToast(`Đã gửi yêu cầu báo giá (RFQ) cho ${currentItem.supplier}.`, 'success');
      } else {
        showToast('Vui lòng điền thông tin hợp lệ để gửi RFQ.', 'error');
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 space-y-10">
      <div className="border-b border-[#543724]/15 pb-6">
        <div className="text-xs font-medium uppercase tracking-widest text-[#B98246]">B2B Ingredient & Packaging Supply Chain</div>
        <h1 className="mt-2 font-serif text-3xl font-medium text-[#543724] sm:text-4xl">{t.suppliersTitle}</h1>
        <p className="mt-2 max-w-2xl text-sm text-[#543724]/75">
          Kết nối trực tiếp với nhà nhập khẩu bột mì, bơ sữa châu Âu, chocolate single-origin và xưởng bao bì thực phẩm theo MOQ minh bạch và lịch giao kho lạnh.
        </p>
      </div>

      {/* Verified Suppliers Directory */}
      {suppliers.length > 0 && (
        <section className="space-y-4">
          <h2 className="font-serif text-2xl font-medium text-[#543724]">Nhà cung cấp đã xác minh trên BAKERA ({suppliers.length})</h2>
          <div className="grid gap-4 md:grid-cols-3">
            {suppliers.map((s) => (
              <div key={s.id} className="rounded-sm border border-[#543724]/15 bg-[#FFFDF8] p-5 space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-mono uppercase text-[#B98246]">{s.city}</span>
                  {s.verified && <span className="inline-flex items-center gap-1 font-mono text-[#35483D]"><ShieldCheck className="h-3.5 w-3.5" /> Verified</span>}
                </div>
                <h3 className="font-serif text-lg font-medium text-[#543724]">{s.name}</h3>
                <p className="text-xs text-[#543724]/75 line-clamp-2">{s.description}</p>
                <Link to={`/bakery/${s.slug}`} className="inline-block pt-1 text-xs font-semibold text-[#543724] underline">
                  Xem hồ sơ nhà cung cấp →
                </Link>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Catalog + Interactive RFQ */}
      <div className="grid gap-8 lg:grid-cols-12">
        <section className="space-y-4 lg:col-span-8">
          <h2 className="font-serif text-2xl font-medium text-[#543724]">Danh mục nguyên liệu & bao bì giá sỉ (MOQ)</h2>
          <div className="overflow-x-auto rounded-sm border border-[#543724]/15 bg-[#FFFDF8]">
            <table className="w-full text-xs">
              <thead>
                <tr className="border-b border-[#543724]/15 bg-[#F5EDE1]/60 text-left text-[#543724]/70">
                  <th className="p-3">Nguyên liệu / SKU</th>
                  <th className="p-3">Xuất xứ</th>
                  <th className="p-3 text-right">MOQ</th>
                  <th className="p-3 text-right">Đơn giá sỉ</th>
                  <th className="p-3 text-right">Chọn báo giá</th>
                </tr>
              </thead>
              <tbody>
                {INGREDIENT_WHOLESALE_CATALOG.map((item) => (
                  <tr key={item.sku} className="border-b border-[#543724]/10">
                    <td className="p-3">
                      <div className="font-medium text-[#543724]">{item.name}</div>
                      <div className="font-mono text-[11px] text-[#543724]/60">{item.sku} · {item.supplier} · {item.leadDays} ngày giao</div>
                    </td>
                    <td className="p-3">{item.origin}</td>
                    <td className="p-3 text-right font-mono">{item.moq}</td>
                    <td className="p-3 text-right font-mono font-semibold text-[#543724]">{formatVnd(item.unitPriceVnd, locale)}</td>
                    <td className="p-3 text-right">
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedSku(item.sku);
                          setQty(item.moq);
                        }}
                        className={`rounded-sm px-2.5 py-1 text-[11px] font-medium cursor-pointer ${
                          selectedSku === item.sku ? 'bg-[#543724] text-[#FFFDF8]' : 'border border-[#543724]/25 text-[#543724]'
                        }`}
                      >
                        {selectedSku === item.sku ? 'Đang chọn' : 'Lập RFQ'}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <aside className="lg:col-span-4">
          <form onSubmit={submitRfq} className="rounded-sm border border-[#543724]/15 bg-[#F5EDE1]/70 p-5 space-y-3.5">
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#B98246]">
              <Package className="h-4 w-4" /> Yêu cầu báo giá sỉ (RFQ / PO)
            </div>
            <div className="rounded-sm bg-[#FFFDF8] p-3 text-xs">
              <div className="font-semibold text-[#543724]">{currentItem.name}</div>
              <div className="mt-1 font-mono text-[11px] text-[#543724]/70">MOQ tối thiểu: {currentItem.moq} · {formatVnd(currentItem.unitPriceVnd, locale)}/đv</div>
            </div>
            <label className="block text-xs">
              <span>Tên tiệm bánh / xưởng đặt hàng</span>
              <input
                type="text"
                required
                value={buyerCompany}
                onChange={(e) => setBuyerCompany(e.target.value)}
                placeholder="VD: Sài Gòn Levain Bakery"
                className="mt-1 w-full rounded-sm border border-[#543724]/20 bg-[#FFFDF8] px-3 py-2 text-xs"
              />
            </label>
            <label className="block text-xs">
              <span>Số lượng đặt (≥ MOQ {currentItem.moq})</span>
              <input
                type="number"
                min={currentItem.moq}
                value={qty}
                onChange={(e) => setQty(Math.max(currentItem.moq, Number(e.target.value)))}
                className="mt-1 w-full rounded-sm border border-[#543724]/20 bg-[#FFFDF8] px-3 py-2 font-mono text-xs"
              />
            </label>
            <label className="block text-xs">
              <span>Yêu cầu COA / Lịch giao hàng</span>
              <textarea
                rows={3}
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="VD: Cần chứng nhận COA & giao trước 7h sáng thứ 3..."
                className="mt-1 w-full rounded-sm border border-[#543724]/20 bg-[#FFFDF8] px-3 py-2 text-xs"
              />
            </label>
            <div className="flex items-center justify-between border-t border-[#543724]/15 pt-3 text-xs">
              <span>Giá trị đơn ước tính</span>
              <span className="font-mono text-base font-semibold text-[#543724]">{formatVnd(estimatedTotal, locale)}</span>
            </div>
            <button
              type="submit"
              disabled={submitting}
              className="inline-flex w-full items-center justify-center gap-2 rounded-sm bg-[#543724] py-2.5 text-xs font-semibold text-[#FFFDF8] hover:bg-[#3d281a] cursor-pointer"
            >
              <Send className="h-3.5 w-3.5" /> {submitting ? 'Đang gửi...' : 'Gửi RFQ tới nhà cung cấp'}
            </button>
          </form>
        </aside>
      </div>
    </div>
  );
};

// ============================================================
// 2. BAKERY EQUIPMENT & MACHINERY (/equipment)
// ============================================================
const EQUIPMENT_CATALOG = [
  { id: 'OVEN-DECK-3D9T', category: 'Lò tầng đá', name: 'Lò nướng tầng đá 3 tầng 9 khay + phun sương hơi nước', powerKw: 18.6, capacity: '9 khay 40×60cm', buyVnd: 168000000, leaseMonthlyVnd: 6800000, warrantyMonths: 24 },
  { id: 'MIXER-SPIRAL-80', category: 'Máy trộn bột', name: 'Máy trộn bột xoắn ốc công nghiệp 80L (2 tốc độ)', powerKw: 4.5, capacity: '50 kg bột / mẻ', buyVnd: 74500000, leaseMonthlyVnd: 3200000, warrantyMonths: 18 },
  { id: 'RETARDER-PROOFER-36', category: 'Tủ ủ lạnh', name: 'Tủ ủ lạnh lập trình Retarder-Proofer 36 khay', powerKw: 2.4, capacity: '36 khay (-5°C → +40°C)', buyVnd: 112000000, leaseMonthlyVnd: 4600000, warrantyMonths: 24 },
  { id: 'SHEETER-REVERSIBLE', category: 'Máy cán bột', name: 'Máy cán bột nghìn lớp Reversible Croissant Sheeter', powerKw: 1.5, capacity: 'Băng tải 520×2400mm', buyVnd: 89000000, leaseMonthlyVnd: 3800000, warrantyMonths: 18 },
  { id: 'OVEN-CONVECTION-10', category: 'Lò đối lưu', name: 'Lò đối lưu 10 khay cảm ứng lập trình 99 công thức', powerKw: 14.2, capacity: '10 khay 40×60cm', buyVnd: 129000000, leaseMonthlyVnd: 5100000, warrantyMonths: 24 },
  { id: 'BLAST-CHILLER-15', category: 'Tủ cấp đông nhanh', name: 'Tủ cấp đông nhanh Blast Chiller & Shock Freezer 15 khay', powerKw: 3.8, capacity: '45kg (+70°C → -18°C / 240p)', buyVnd: 145000000, leaseMonthlyVnd: 5900000, warrantyMonths: 24 },
];

export const EquipmentPage: React.FC = () => {
  const { locale, t, showToast } = useApp();
  const [cat, setCat] = useState('all');
  const [mode, setMode] = useState<'buy' | 'lease'>('buy');

  const categories = ['all', ...Array.from(new Set(EQUIPMENT_CATALOG.map((e) => e.category)))];
  const visible = cat === 'all' ? EQUIPMENT_CATALOG : EQUIPMENT_CATALOG.filter((e) => e.category === cat);

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#543724]/15 pb-6">
        <div>
          <div className="text-xs font-medium uppercase tracking-widest text-[#B98246]">Bakery Machinery · Ovens · Cold Chain</div>
          <h1 className="mt-2 font-serif text-3xl font-medium text-[#543724] sm:text-4xl">{t.equipmentTitle}</h1>
          <p className="mt-2 max-w-2xl text-sm text-[#543724]/75">
            So sánh thông số kỹ thuật, công suất điện, năng suất khay và phương án mua đứt hoặc thuê tài chính cho tiệm bánh & xưởng sản xuất.
          </p>
        </div>
        <div className="flex gap-1.5 rounded-sm border border-[#543724]/20 bg-[#F5EDE1] p-1 text-xs">
          <button
            type="button"
            onClick={() => setMode('buy')}
            className={`rounded-sm px-3 py-1.5 font-medium cursor-pointer ${mode === 'buy' ? 'bg-[#543724] text-[#FFFDF8]' : 'text-[#543724]'}`}
          >
            Mua thiết bị mới
          </button>
          <button
            type="button"
            onClick={() => setMode('lease')}
            className={`rounded-sm px-3 py-1.5 font-medium cursor-pointer ${mode === 'lease' ? 'bg-[#543724] text-[#FFFDF8]' : 'text-[#543724]'}`}
          >
            Thuê thiết bị theo tháng
          </button>
        </div>
      </div>

      <div className="flex flex-wrap gap-2 text-xs">
        {categories.map((c) => (
          <button
            key={c}
            type="button"
            onClick={() => setCat(c)}
            className={`rounded-sm px-3 py-1.5 font-medium cursor-pointer ${
              cat === c ? 'bg-[#543724] text-[#FFFDF8]' : 'border border-[#543724]/20 bg-[#FFFDF8] text-[#543724]'
            }`}
          >
            {c === 'all' ? t.filterAll : c}
          </button>
        ))}
      </div>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {visible.map((eq) => (
          <article key={eq.id} className="flex flex-col justify-between rounded-sm border border-[#543724]/15 bg-[#FFFDF8] p-5 space-y-4">
            <div>
              <div className="flex items-center justify-between text-xs">
                <span className="font-mono text-[#B98246]">{eq.category}</span>
                <span className="font-mono text-[#543724]/60">{eq.id}</span>
              </div>
              <h2 className="mt-1.5 font-serif text-lg font-medium text-[#543724]">{eq.name}</h2>
              <dl className="mt-4 space-y-1.5 border-t border-[#543724]/10 pt-3 text-xs">
                <div className="flex justify-between">
                  <dt className="text-[#543724]/65">Công suất điện</dt>
                  <dd className="font-mono font-medium">{eq.powerKw} kW</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-[#543724]/65">Năng lực vận hành</dt>
                  <dd className="font-mono font-medium">{eq.capacity}</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-[#543724]/65">Bảo hành tiêu chuẩn</dt>
                  <dd className="font-mono font-medium">{eq.warrantyMonths} tháng</dd>
                </div>
              </dl>
            </div>
            <div className="border-t border-[#543724]/10 pt-4 space-y-3">
              <div className="flex items-baseline justify-between">
                <span className="text-xs text-[#543724]/65">{mode === 'buy' ? 'Giá niêm yết' : 'Phí thuê / tháng'}</span>
                <span className="font-mono text-lg font-semibold text-[#543724]">
                  {formatVnd(mode === 'buy' ? eq.buyVnd : eq.leaseMonthlyVnd, locale)}
                </span>
              </div>
              <button
                type="button"
                onClick={() => showToast(`Đã gửi yêu cầu tư vấn kỹ thuật & lắp đặt cho ${eq.name}.`, 'success')}
                className="inline-flex w-full items-center justify-center gap-1.5 rounded-sm bg-[#543724] py-2 text-xs font-medium text-[#FFFDF8] hover:bg-[#3d281a] cursor-pointer"
              >
                <Wrench className="h-3.5 w-3.5" /> Yêu cầu khảo sát & báo giá lắp đặt
              </button>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
};

// ============================================================
// 3. OEM / ODM FACTORIES NETWORK (/factories)
// ============================================================
export const FactoriesPage: React.FC = () => {
  const { t, showToast } = useApp();
  const [factories, setFactories] = useState<OrgSummary[]>([]);
  const [productLine, setProductLine] = useState('Croissant cấp đông (Frozen Par-baked)');
  const [dailyQty, setDailyQty] = useState(1500);
  const [contact, setContact] = useState('');

  useEffect(() => {
    fetch('/api/organizations')
      .then((r) => r.json())
      .then((d) => {
        const list = (d.organizations ?? []) as OrgSummary[];
        setFactories(list.filter((o) => o.businessType === 'factory' || o.businessType === 'bakery'));
      })
      .catch(() => {});
  }, []);

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 space-y-8">
      <div className="border-b border-[#543724]/15 pb-6">
        <div className="text-xs font-medium uppercase tracking-widest text-[#B98246]">Central Kitchen · OEM · ODM · Private Label</div>
        <h1 className="mt-2 font-serif text-3xl font-medium text-[#543724] sm:text-4xl">{t.factoriesTitle}</h1>
        <p className="mt-2 max-w-2xl text-sm text-[#543724]/75">
          Kết nối chuỗi café, khách sạn và siêu thị với mạng lưới nhà máy bánh đạt chuẩn HACCP / ISO 22000 hỗ trợ sản xuất gia công OEM/ODM và truy xuất lô Food Passport QR.
        </p>
      </div>

      <div className="grid gap-8 lg:grid-cols-12">
        <div className="space-y-4 lg:col-span-7">
          {factories.map((f) => (
            <div key={f.id} className="rounded-sm border border-[#543724]/15 bg-[#FFFDF8] p-5 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="inline-flex items-center gap-2 font-mono text-xs text-[#B98246]">
                  <Factory className="h-4 w-4" /> {f.businessType.toUpperCase()} · {f.city}
                </div>
                <span className="font-mono text-xs text-[#35483D]">{f.verified ? 'HACCP / VERIFIED' : 'PARTNER'}</span>
              </div>
              <h2 className="font-serif text-xl font-medium text-[#543724]">{f.name}</h2>
              <p className="text-xs text-[#543724]/80">{f.description}</p>
              <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#543724]/10 pt-3 text-xs">
                <span className="font-mono text-[#543724]/70">Công suất tham chiếu: 3.000 – 12.000 sp/ngày · Giao lạnh 2–4°C</span>
                <Link to={`/bakery/${f.slug}`} className="font-semibold text-[#543724] underline">
                  Hồ sơ năng lực →
                </Link>
              </div>
            </div>
          ))}
        </div>

        <aside className="lg:col-span-5">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              showToast(`Đã ghi nhận yêu cầu gia công OEM (${dailyQty} sp/ngày) — đội ngũ nhà máy sẽ gửi mẫu thử trong 48h.`, 'success');
              setContact('');
            }}
            className="rounded-sm border border-[#543724]/15 bg-[#F5EDE1]/70 p-6 space-y-4"
          >
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#B98246]">
              <Gauge className="h-4 w-4" /> Đặt lịch duyệt mẫu & Báo giá gia công OEM/ODM
            </div>
            <label className="block text-xs">
              <span>Dòng sản phẩm cần gia công</span>
              <select
                value={productLine}
                onChange={(e) => setProductLine(e.target.value)}
                className="mt-1 w-full rounded-sm border border-[#543724]/20 bg-[#FFFDF8] px-3 py-2 text-xs"
              >
                <option>Croissant cấp đông (Frozen Par-baked)</option>
                <option>Bánh mì Sourdough / Baguette chuỗi khách sạn</option>
                <option>Bánh ngọt lạnh Mousse / Tiramisu hộp chuỗi café</option>
                <option>Bánh quy quà tặng doanh nghiệp (Private Label)</option>
              </select>
            </label>
            <label className="block text-xs">
              <span>Sản lượng dự kiến mỗi ngày (sp/ngày)</span>
              <input
                type="number"
                min={100}
                step={100}
                value={dailyQty}
                onChange={(e) => setDailyQty(Math.max(100, Number(e.target.value)))}
                className="mt-1 w-full rounded-sm border border-[#543724]/20 bg-[#FFFDF8] px-3 py-2 font-mono text-xs"
              />
            </label>
            <label className="block text-xs">
              <span>Email / Số điện thoại doanh nghiệp</span>
              <input
                type="text"
                required
                value={contact}
                onChange={(e) => setContact(e.target.value)}
                placeholder="procurement@chuoi-cafe.vn / 0909..."
                className="mt-1 w-full rounded-sm border border-[#543724]/20 bg-[#FFFDF8] px-3 py-2 text-xs"
              />
            </label>
            <button
              type="submit"
              className="w-full rounded-sm bg-[#543724] py-2.5 text-xs font-semibold text-[#FFFDF8] hover:bg-[#3d281a] cursor-pointer"
            >
              Gửi yêu cầu sản xuất mẫu thử OEM
            </button>
          </form>
        </aside>
      </div>
    </div>
  );
};

// ============================================================
// 4. FRANCHISE & MULTI-BRANCH EXPANSION (/franchise)
// ============================================================
const FRANCHISE_PACKAGES = [
  {
    name: 'BAKERA Artisan Kiosk (35–50m²)',
    initialCapexVnd: 650000000,
    royaltyPct: 4.5,
    paybackMonths: '14–18 tháng',
    highlights: ['Nhận bánh bán thành phẩm từ xưởng trung tâm chuẩn vị', 'Đồng bộ POS, tồn kho FEFO và Food Passport QR ngay ngày khai trương', 'Đào tạo 14 ngày cho quản lý & thợ hoàn thiện tại chỗ'],
  },
  {
    name: 'BAKERA Flagship Bakery & Café (120–200m²)',
    initialCapexVnd: 1850000000,
    royaltyPct: 5.0,
    paybackMonths: '18–24 tháng',
    highlights: ['Khu bếp mở trưng bày lò tầng đá & quy trình lên men Sourdough', 'Tích hợp đặt bánh 3D tại quầy và kênh giao hàng đa sàn', 'Hỗ trợ khảo sát mặt bằng theo dữ liệu mật độ bản đồ GEO'],
  },
  {
    name: 'Master Area Franchise (Khu vực Tỉnh / Thành phố)',
    initialCapexVnd: 4500000000,
    royaltyPct: 3.5,
    paybackMonths: '24–30 tháng',
    highlights: ['Độc quyền phát triển tối thiểu 5 chi nhánh + 1 bếp trung tâm', 'Quyền quản trị đa chi nhánh 30 vai trò trên BAKERA ERP', 'Chuyển giao toàn bộ quy trình HACCP, công thức BOM & kiểm soát giá vốn'],
  },
];

export const FranchisePage: React.FC = () => {
  const { locale, t, showToast } = useApp();
  const [monthlyRevenue, setMonthlyRevenue] = useState(420000000);
  const [royaltyPct, setRoyaltyPct] = useState(4.5);
  const [applicantName, setApplicantName] = useState('');
  const [applicantCity, setApplicantCity] = useState('Đà Nẵng');

  const monthlyRoyalty = Math.round((monthlyRevenue * royaltyPct) / 100);
  const estEbitda = Math.round(monthlyRevenue * 0.21 - monthlyRoyalty);

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 space-y-10">
      <div className="border-b border-[#543724]/15 pb-6">
        <div className="text-xs font-medium uppercase tracking-widest text-[#B98246]">Franchise · Multi-Branch Standards · Royalty</div>
        <h1 className="mt-2 font-serif text-3xl font-medium text-[#543724] sm:text-4xl">{t.franchiseTitle}</h1>
        <p className="mt-2 max-w-2xl text-sm text-[#543724]/75">
          Chuẩn hóa vận hành chuỗi tiệm bánh, kiểm soát định lượng công thức thống nhất và theo dõi doanh thu – phí nhượng quyền minh bạch theo thời gian thực.
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        {FRANCHISE_PACKAGES.map((pkg) => (
          <div key={pkg.name} className="flex flex-col justify-between rounded-sm border border-[#543724]/15 bg-[#FFFDF8] p-6 space-y-4">
            <div>
              <div className="inline-flex items-center gap-1.5 font-mono text-xs text-[#B98246]">
                <Store className="h-4 w-4" /> Royalty {pkg.royaltyPct}% · Hoàn vốn {pkg.paybackMonths}
              </div>
              <h2 className="mt-2 font-serif text-xl font-medium text-[#543724]">{pkg.name}</h2>
              <div className="mt-3 font-mono text-2xl font-semibold text-[#543724]">{formatVnd(pkg.initialCapexVnd, locale)}</div>
              <ul className="mt-4 space-y-2 border-t border-[#543724]/10 pt-4 text-xs text-[#543724]/80">
                {pkg.highlights.map((h) => (
                  <li key={h} className="flex items-start gap-2">
                    <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#35483D]" />
                    <span>{h}</span>
                  </li>
                ))}
              </ul>
            </div>
            <button
              type="button"
              onClick={() => setRoyaltyPct(pkg.royaltyPct)}
              className="w-full rounded-sm border border-[#543724]/30 py-2 text-xs font-semibold text-[#543724] hover:bg-[#F5EDE1] cursor-pointer"
            >
              Mô phỏng lợi nhuận mô hình này
            </button>
          </div>
        ))}
      </div>

      {/* Royalty & Branch ROI Estimator + Application */}
      <div className="grid gap-8 lg:grid-cols-12">
        <div className="rounded-sm border border-[#543724]/15 bg-[#FFFDF8] p-6 space-y-4 lg:col-span-6">
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#B98246]">
            <Building2 className="h-4 w-4" /> Mô phỏng phí nhượng quyền & Lợi nhuận chi nhánh
          </div>
          <div className="grid gap-4 sm:grid-cols-2 text-xs">
            <label className="block">
              <span>Doanh thu tháng dự kiến (VND)</span>
              <input
                type="number"
                step={10000000}
                value={monthlyRevenue}
                onChange={(e) => setMonthlyRevenue(Math.max(50000000, Number(e.target.value)))}
                className="mt-1 w-full rounded-sm border border-[#543724]/20 px-3 py-2 font-mono text-xs"
              />
            </label>
            <label className="block">
              <span>Tỷ lệ phí nhượng quyền (%)</span>
              <input
                type="number"
                step={0.5}
                value={royaltyPct}
                onChange={(e) => setRoyaltyPct(Math.max(0, Number(e.target.value)))}
                className="mt-1 w-full rounded-sm border border-[#543724]/20 px-3 py-2 font-mono text-xs"
              />
            </label>
          </div>
          <div className="grid grid-cols-2 gap-4 border-t border-[#543724]/10 pt-4 text-xs">
            <div className="rounded-sm bg-[#F5EDE1]/70 p-3">
              <div className="text-[#543724]/65">Phí Royalty / tháng</div>
              <div className="mt-1 font-mono text-lg font-semibold text-[#543724]">{formatVnd(monthlyRoyalty, locale)}</div>
            </div>
            <div className="rounded-sm bg-[#F5EDE1]/70 p-3">
              <div className="text-[#543724]/65">Lợi nhuận vận hành ước tính (~21% biên)</div>
              <div className="mt-1 font-mono text-lg font-semibold text-[#35483D]">{formatVnd(Math.max(0, estEbitda), locale)}</div>
            </div>
          </div>
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            showToast(`Đã tiếp nhận hồ sơ đăng ký nhượng quyền khu vực ${applicantCity} của ${applicantName}.`, 'success');
            setApplicantName('');
          }}
          className="rounded-sm border border-[#543724]/15 bg-[#F5EDE1]/70 p-6 space-y-3 lg:col-span-6"
        >
          <h3 className="font-serif text-xl font-medium text-[#543724]">Đăng ký nhận hồ sơ nhượng quyền BAKERA</h3>
          <input
            type="text"
            required
            value={applicantName}
            onChange={(e) => setApplicantName(e.target.value)}
            placeholder="Họ tên đối tác / Nhà đầu tư"
            className="w-full rounded-sm border border-[#543724]/20 bg-[#FFFDF8] px-3 py-2 text-xs"
          />
          <input
            type="text"
            required
            value={applicantCity}
            onChange={(e) => setApplicantCity(e.target.value)}
            placeholder="Tỉnh / Thành phố dự kiến mở chi nhánh"
            className="w-full rounded-sm border border-[#543724]/20 bg-[#FFFDF8] px-3 py-2 text-xs"
          />
          <button
            type="submit"
            className="w-full rounded-sm bg-[#543724] py-2.5 text-xs font-semibold text-[#FFFDF8] hover:bg-[#3d281a] cursor-pointer"
          >
            Gửi hồ sơ đăng ký nhượng quyền
          </button>
        </form>
      </div>
    </div>
  );
};
