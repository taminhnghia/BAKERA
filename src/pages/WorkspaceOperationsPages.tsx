import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { AlertTriangle, CheckCircle2, Factory, Package, Plus, QrCode, ShieldAlert, Wrench } from 'lucide-react';
import { useApp } from '../context/AppContext.tsx';
import { formatVnd } from '../domain/i18n.ts';
import {
  calculateRecipeCost,
  ORDER_TRANSITIONS,
  PRODUCTION_STAGES,
  scaleRecipeIngredients,
  type OrderState,
  type RecipeIngredientLine,
} from '../domain/engines.ts';
import { BAKERA_ROLES } from '../domain/roles.ts';
import { authFetch } from '../lib/firebase.ts';

// ============================================================
// 1. ORDERS & 16-STATE MACHINE WORKSPACE
// ============================================================
interface OrderRow {
  id: number;
  orderNumber: string;
  customerName: string;
  customerPhone: string;
  channel: string;
  status: string;
  paymentStatus: string;
  totalVnd: number;
  scheduledAt: string;
  deliveryAddress: string;
  items: Array<{ id: number; productName: string; quantity: number; unitPriceVnd: number }>;
  events: Array<{ id: number; fromStatus: string; toStatus: string; actorRole: string; note: string; createdAt: string }>;
}

export const WorkspaceOrdersPage: React.FC = () => {
  const { locale, activeRole, showToast } = useApp();
  const [orders, setOrders] = useState<OrderRow[]>([]);
  const [channel, setChannel] = useState('all');
  const [selectedId, setSelectedId] = useState<number | null>(null);

  const loadOrders = () => {
    const qs = channel === 'all' ? '' : `?channel=${encodeURIComponent(channel)}`;
    authFetch(`/api/orders${qs}`)
      .then((r) => (r.ok ? r.json() : { orders: [] }))
      .then((d) => {
        const list = d.orders ?? [];
        setOrders(list);
        if (!selectedId && list.length > 0) setSelectedId(list[0].id);
      });
  };

  useEffect(() => {
    loadOrders();
  }, [channel]);

  const selected = orders.find((o) => o.id === selectedId) ?? orders[0] ?? null;
  const nextStates = selected ? ORDER_TRANSITIONS[selected.status as OrderState] ?? [] : [];

  const transition = async (orderId: number, status: string) => {
    const res = await authFetch(`/api/orders/${orderId}/transition`, {
      method: 'PATCH',
      body: JSON.stringify({ status, note: `Chuyển trạng thái sang ${status} bởi ${activeRole}` }),
    });
    const json = await res.json();
    if (!res.ok) {
      showToast(json.error || 'Không thể chuyển trạng thái đơn hàng.', 'error');
      return;
    }
    showToast(`Đã cập nhật trạng thái đơn sang ${status}`, 'success');
    loadOrders();
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-serif text-2xl font-medium text-[#543724]">Quản lý đơn hàng đa kênh (16 trạng thái chuẩn)</h1>
          <p className="text-xs text-[#543724]/70">Mọi chuyển đổi trạng thái được kiểm tra chặt ở server theo state machine và quyền RBAC.</p>
        </div>
        <div className="flex flex-wrap gap-1.5 text-xs">
          {['all', 'marketplace', 'pos', 'custom_cake', 'wholesale', 'rescue'].map((ch) => (
            <button
              key={ch}
              type="button"
              onClick={() => setChannel(ch)}
              className={`rounded-sm px-3 py-1.5 font-medium uppercase ${
                channel === ch ? 'bg-[#543724] text-[#FFFDF8]' : 'border border-[#543724]/20 bg-[#FFFDF8] text-[#543724]'
              }`}
            >
              {ch}
            </button>
          ))}
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        <div className="space-y-2 lg:col-span-5">
          {orders.map((o) => (
            <button
              key={o.id}
              type="button"
              onClick={() => setSelectedId(o.id)}
              className={`block w-full rounded-sm border p-3.5 text-left text-xs transition ${
                selected?.id === o.id
                  ? 'border-[#543724] bg-[#543724] text-[#FFFDF8]'
                  : 'border-[#543724]/15 bg-[#FFFDF8] text-[#543724] hover:border-[#B98246]'
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="font-mono font-semibold">{o.orderNumber}</span>
                <span className="font-mono uppercase opacity-80">{o.status}</span>
              </div>
              <div className="mt-1 opacity-85">{o.customerName} · {o.channel}</div>
              <div className="mt-1.5 flex items-center justify-between font-mono">
                <span>{o.scheduledAt}</span>
                <span className="font-semibold">{formatVnd(o.totalVnd, locale)}</span>
              </div>
            </button>
          ))}
        </div>

        <div className="lg:col-span-7">
          {selected ? (
            <div className="rounded-sm border border-[#543724]/15 bg-[#FFFDF8] p-6 space-y-5">
              <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#543724]/10 pb-4">
                <div>
                  <div className="font-mono text-xs text-[#B98246]">{selected.orderNumber} · {selected.channel.toUpperCase()}</div>
                  <h2 className="mt-1 font-serif text-xl font-medium text-[#543724]">{selected.customerName}</h2>
                  <div className="text-xs text-[#543724]/70">{selected.customerPhone} · {selected.deliveryAddress || 'Tại quầy'}</div>
                </div>
                <div className="text-right">
                  <div className="font-mono text-xs uppercase text-[#35483D]">{selected.status}</div>
                  <div className="mt-1 font-mono text-xl font-semibold text-[#543724]">{formatVnd(selected.totalVnd, locale)}</div>
                </div>
              </div>

              <div>
                <div className="mb-2 text-xs font-semibold uppercase tracking-wider text-[#543724]/70">
                  Chuyển trạng thái hợp lệ kế tiếp (Server-validated)
                </div>
                {nextStates.length === 0 ? (
                  <p className="text-xs text-[#543724]/60">Đơn hàng đang ở trạng thái kết thúc.</p>
                ) : (
                  <div className="flex flex-wrap gap-2">
                    {nextStates.map((st) => (
                      <button
                        key={st}
                        type="button"
                        onClick={() => transition(selected.id, st)}
                        className="rounded-sm border border-[#543724]/30 bg-[#F5EDE1] px-3 py-1.5 font-mono text-xs font-medium text-[#543724] hover:bg-[#543724] hover:text-[#FFFDF8]"
                      >
                        → {st}
                      </button>
                    ))}
                  </div>
                )}
              </div>

              <div>
                <div className="mb-2 text-xs font-semibold uppercase tracking-wider text-[#543724]/70">Sản phẩm trong đơn</div>
                <div className="space-y-1.5 text-xs">
                  {selected.items.map((it) => (
                    <div key={it.id} className="flex justify-between border-b border-[#543724]/10 pb-1.5">
                      <span>{it.quantity}× {it.productName}</span>
                      <span className="font-mono">{formatVnd(it.quantity * it.unitPriceVnd, locale)}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div>
                <div className="mb-2 text-xs font-semibold uppercase tracking-wider text-[#543724]/70">Nhật ký trạng thái đơn hàng</div>
                <div className="space-y-2 text-xs">
                  {selected.events.map((ev) => (
                    <div key={ev.id} className="flex items-center justify-between rounded-sm bg-[#F5EDE1]/55 px-3 py-2">
                      <div>
                        <span className="font-mono font-medium">{ev.fromStatus} → {ev.toStatus}</span>
                        <span className="ml-2 text-[#543724]/75">{ev.note}</span>
                      </div>
                      <span className="font-mono text-[11px] text-[#543724]/60">{ev.actorRole}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          ) : (
            <div className="rounded-sm border border-[#543724]/15 bg-[#FFFDF8] p-10 text-center text-xs text-[#543724]/60">
              Chọn một đơn hàng để xem chi tiết.
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

// ============================================================
// 2. SMART FACTORY PRODUCTION & EQUIPMENT
// ============================================================
interface ManufacturingOrderRow {
  id: number;
  moNumber: string;
  productName: string;
  productionType: string;
  plannedQty: number;
  actualQty: number;
  wasteQty: number;
  stage: string;
  assignedEquipment: string;
  assignedBaker: string;
  scheduledStart: string;
  qualityStatus: string;
}

interface EquipmentRow {
  id: number;
  code: string;
  name: string;
  category: string;
  capacitySummary: string;
  status: string;
  utilizationPercent: number;
  nextMaintenanceDate: string;
}

export const WorkspaceProductionPage: React.FC = () => {
  const { showToast } = useApp();
  const [mos, setMos] = useState<ManufacturingOrderRow[]>([]);
  const [equipment, setEquipment] = useState<EquipmentRow[]>([]);

  const loadData = () => {
    authFetch('/api/manufacturing')
      .then((r) => (r.ok ? r.json() : { manufacturingOrders: [], equipment: [] }))
      .then((d) => {
        setMos(d.manufacturingOrders ?? []);
        setEquipment(d.equipment ?? []);
      });
  };

  useEffect(() => {
    loadData();
  }, []);

  const advanceStage = async (mo: ManufacturingOrderRow, nextStage: string) => {
    const isFinal = nextStage === 'dispatch';
    const res = await authFetch(`/api/manufacturing/${mo.id}/stage`, {
      method: 'PATCH',
      body: JSON.stringify({
        stage: nextStage,
        actualQty: isFinal && mo.actualQty === 0 ? mo.plannedQty : mo.actualQty,
      }),
    });
    if (res.ok) {
      showToast(`Đã chuyển ${mo.moNumber} sang công đoạn ${nextStage}`, 'success');
      loadData();
    }
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-serif text-2xl font-medium text-[#543724]">Nhà máy thông minh & 12 công đoạn sản xuất</h1>
        <p className="text-xs text-[#543724]/70">Theo dõi lệnh sản xuất (MO), tiến độ công đoạn, sản lượng thực tế và tải công suất lò nướng.</p>
      </div>

      {/* Production Orders */}
      <div className="grid gap-4 lg:grid-cols-2">
        {mos.map((mo) => {
          const idx = PRODUCTION_STAGES.indexOf(mo.stage as (typeof PRODUCTION_STAGES)[number]);
          const nextStage = idx >= 0 && idx < PRODUCTION_STAGES.length - 1 ? PRODUCTION_STAGES[idx + 1] : null;
          return (
            <div key={mo.id} className="rounded-sm border border-[#543724]/15 bg-[#FFFDF8] p-5 space-y-3">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className="font-mono text-xs text-[#B98246]">{mo.moNumber} · {mo.productionType}</div>
                  <h2 className="mt-0.5 font-serif text-lg font-medium text-[#543724]">{mo.productName}</h2>
                  <div className="text-xs text-[#543724]/70">
                    Thiết bị: {mo.assignedEquipment} · Thợ phụ trách: {mo.assignedBaker}
                  </div>
                </div>
                <span className="font-mono text-xs font-semibold uppercase text-[#35483D]">{mo.stage}</span>
              </div>

              {/* 12-stage progress bar */}
              <div className="grid grid-cols-12 gap-1">
                {PRODUCTION_STAGES.map((st, sIdx) => (
                  <div
                    key={st}
                    title={st}
                    className={`h-2 rounded-xs ${sIdx <= idx ? 'bg-[#543724]' : 'bg-[#543724]/15'}`}
                  />
                ))}
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 pt-1 text-xs">
                <div className="font-mono text-[#543724]/80">
                  Kế hoạch: <strong>{mo.plannedQty}</strong> · Thực tế: <strong>{mo.actualQty}</strong> · Hao hụt: <strong>{mo.wasteQty}</strong>
                </div>
                {nextStage ? (
                  <button
                    type="button"
                    onClick={() => advanceStage(mo, nextStage)}
                    className="inline-flex items-center gap-1 rounded-sm bg-[#543724] px-3 py-1.5 font-mono text-[11px] font-medium text-[#FFFDF8] hover:bg-[#3d281a]"
                  >
                    <Factory className="h-3.5 w-3.5" /> Chuyển → {nextStage}
                  </button>
                ) : (
                  <span className="inline-flex items-center gap-1 font-mono text-[11px] text-[#35483D]">
                    <CheckCircle2 className="h-3.5 w-3.5" /> Đã hoàn tất xuất xưởng
                  </span>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Equipment Assets */}
      <div className="rounded-sm border border-[#543724]/15 bg-[#FFFDF8] p-5">
        <div className="mb-4 flex items-center gap-2">
          <Wrench className="h-4 w-4 text-[#B98246]" />
          <h2 className="font-serif text-lg font-medium text-[#543724]">Thiết bị lò nướng, tủ ủ & dây chuyền xưởng</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-xs">
            <thead>
              <tr className="border-b border-[#543724]/15 text-left text-[#543724]/60">
                <th className="py-2">Mã</th>
                <th className="py-2">Thiết bị</th>
                <th className="py-2">Công suất</th>
                <th className="py-2">Tải sử dụng</th>
                <th className="py-2">Trạng thái</th>
                <th className="py-2 text-right">Bảo trì kế tiếp</th>
              </tr>
            </thead>
            <tbody>
              {equipment.map((eq) => (
                <tr key={eq.id} className="border-b border-[#543724]/10">
                  <td className="py-2.5 font-mono font-medium">{eq.code}</td>
                  <td className="py-2.5 font-medium text-[#543724]">{eq.name}</td>
                  <td className="py-2.5 text-[#543724]/75">{eq.capacitySummary}</td>
                  <td className="py-2.5 font-mono font-semibold">{eq.utilizationPercent}%</td>
                  <td className="py-2.5 font-mono uppercase text-[#35483D]">{eq.status}</td>
                  <td className="py-2.5 text-right font-mono">{eq.nextMaintenanceDate}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

// ============================================================
// 3. RECIPES, BOM, COSTING & SCALING
// ============================================================
interface RecipeRow {
  id: number;
  code: string;
  name: string;
  category: string;
  version: number;
  yieldQty: number;
  yieldUnit: string;
  laborMinutes: number;
  laborRatePerHourVnd: number;
  energyCostVnd: number;
  packagingCostVnd: number;
  overheadPercent: number;
  expectedWastePercent: number;
  targetMarginPercent: number;
  computedTotalCostVnd: number;
  computedUnitCostVnd: number;
  ingredients: RecipeIngredientLine[];
}

export const WorkspaceRecipesPage: React.FC = () => {
  const { locale, showToast } = useApp();
  const [recipes, setRecipes] = useState<RecipeRow[]>([]);
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [scaleTarget, setScaleTarget] = useState<number>(24);
  const [newName, setNewName] = useState('');
  const [newYield, setNewYield] = useState(12);
  const [creating, setCreating] = useState(false);

  const loadRecipes = () => {
    authFetch('/api/recipes')
      .then((r) => (r.ok ? r.json() : { recipes: [] }))
      .then((d) => {
        const list = d.recipes ?? [];
        setRecipes(list);
        if (!selectedId && list.length > 0) {
          setSelectedId(list[0].id);
          setScaleTarget(list[0].yieldQty * 2);
        }
      });
  };

  useEffect(() => {
    loadRecipes();
  }, []);

  const selected = recipes.find((r) => r.id === selectedId) ?? recipes[0] ?? null;

  const costResult = selected
    ? calculateRecipeCost({
        yieldQty: selected.yieldQty,
        ingredients: selected.ingredients,
        laborMinutes: selected.laborMinutes,
        laborRatePerHourVnd: selected.laborRatePerHourVnd,
        energyCostVnd: selected.energyCostVnd,
        packagingCostVnd: selected.packagingCostVnd,
        overheadPercent: selected.overheadPercent,
        expectedWastePercent: selected.expectedWastePercent,
        targetMarginPercent: selected.targetMarginPercent,
      })
    : null;

  const scaledLines = selected ? scaleRecipeIngredients(selected.ingredients, selected.yieldQty, scaleTarget) : [];

  const handleCreateRecipe = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim()) return;
    setCreating(true);
    try {
      const res = await authFetch('/api/recipes', {
        method: 'POST',
        body: JSON.stringify({
          name: newName.trim(),
          yieldQty: newYield,
          ingredients: [
            { name: 'Bột mì cao cấp T55', quantity: 500, unit: 'g', unitCostVnd: 42, isFlour: true },
            { name: 'Bơ Pháp lên men', quantity: 250, unit: 'g', unitCostVnd: 390 },
            { name: 'Đường mía & Sữa tươi', quantity: 220, unit: 'g', unitCostVnd: 48 },
          ],
        }),
      });
      if (res.ok) {
        setNewName('');
        showToast('Đã tạo công thức mới & tính giá vốn trong PostgreSQL.', 'success');
        loadRecipes();
      }
    } finally {
      setCreating(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-serif text-2xl font-medium text-[#543724]">Công thức, BOM & Tính giá vốn chuẩn (BAKERA COST)</h1>
          <p className="text-xs text-[#543724]/70">Phân biệt rõ Gross Margin vs Markup, tính Baker’s Percentage và nhân chia mẻ sản xuất tức thì.</p>
        </div>
        <form onSubmit={handleCreateRecipe} className="flex flex-wrap items-center gap-2">
          <input
            type="text"
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
            placeholder="Tên công thức mới..."
            className="w-52 rounded-sm border border-[#543724]/20 bg-[#FFFDF8] px-3 py-1.5 text-xs"
          />
          <input
            type="number"
            min={1}
            value={newYield}
            onChange={(e) => setNewYield(Math.max(1, Number(e.target.value)))}
            className="w-20 rounded-sm border border-[#543724]/20 bg-[#FFFDF8] px-2 py-1.5 font-mono text-xs"
          />
          <button type="submit" disabled={creating} className="inline-flex items-center gap-1 rounded-sm bg-[#543724] px-3 py-1.5 text-xs font-medium text-[#FFFDF8]">
            <Plus className="h-3.5 w-3.5" /> Lưu công thức
          </button>
        </form>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        <div className="space-y-2 lg:col-span-4">
          {recipes.map((r) => (
            <button
              key={r.id}
              type="button"
              onClick={() => {
                setSelectedId(r.id);
                setScaleTarget(r.yieldQty * 2);
              }}
              className={`block w-full rounded-sm border p-3.5 text-left text-xs ${
                selected?.id === r.id ? 'border-[#543724] bg-[#543724] text-[#FFFDF8]' : 'border-[#543724]/15 bg-[#FFFDF8] text-[#543724]'
              }`}
            >
              <div className="font-mono opacity-75">{r.code} · v{r.version}</div>
              <div className="mt-0.5 text-sm font-medium">{r.name}</div>
              <div className="mt-1 font-mono opacity-85">
                Mẻ {r.yieldQty} {r.yieldUnit} · Giá vốn/đv: {formatVnd(r.computedUnitCostVnd, locale)}
              </div>
            </button>
          ))}
        </div>

        <div className="lg:col-span-8">
          {selected && costResult && (
            <div className="rounded-sm border border-[#543724]/15 bg-[#FFFDF8] p-6 space-y-6">
              <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#543724]/10 pb-4">
                <div>
                  <div className="font-mono text-xs text-[#B98246]">{selected.code} · Version {selected.version}</div>
                  <h2 className="mt-1 font-serif text-2xl font-medium text-[#543724]">{selected.name}</h2>
                </div>
                <div className="grid grid-cols-2 gap-4 text-right font-mono text-xs">
                  <div>
                    <div className="text-[#543724]/60">Giá vốn / {selected.yieldUnit}</div>
                    <div className="text-lg font-semibold text-[#543724]">{formatVnd(costResult.unitCostVnd, locale)}</div>
                  </div>
                  <div>
                    <div className="text-[#543724]/60">Giá bán đề xuất (gồm VAT)</div>
                    <div className="text-lg font-semibold text-[#35483D]">{formatVnd(costResult.suggestedPriceWithTaxVnd, locale)}</div>
                  </div>
                </div>
              </div>

              <div className="grid gap-3 sm:grid-cols-4 text-xs">
                <div className="rounded-sm bg-[#F5EDE1]/60 p-3">
                  <div className="text-[#543724]/65">Gross Margin</div>
                  <div className="mt-1 font-mono text-base font-semibold">{costResult.grossMarginPercent}%</div>
                </div>
                <div className="rounded-sm bg-[#F5EDE1]/60 p-3">
                  <div className="text-[#543724]/65">Markup tương đương</div>
                  <div className="mt-1 font-mono text-base font-semibold text-[#B98246]">{costResult.markupPercent}%</div>
                </div>
                <div className="rounded-sm bg-[#F5EDE1]/60 p-3">
                  <div className="text-[#543724]/65">Hao hụt ({selected.expectedWastePercent}%)</div>
                  <div className="mt-1 font-mono text-base font-semibold">{formatVnd(costResult.wasteCostVnd, locale)}</div>
                </div>
                <div className="rounded-sm bg-[#F5EDE1]/60 p-3">
                  <div className="text-[#543724]/65">Tổng chi phí mẻ</div>
                  <div className="mt-1 font-mono text-base font-semibold">{formatVnd(costResult.totalBatchCostVnd, locale)}</div>
                </div>
              </div>

              {/* Interactive Scaling & Baker's % table */}
              <div>
                <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                  <div className="text-xs font-semibold uppercase tracking-wider text-[#543724]/70">
                    Định lượng BOM, Baker’s % & Nhân chia mẻ
                  </div>
                  <label className="flex items-center gap-2 text-xs">
                    <span>Quy đổi sang sản lượng:</span>
                    <input
                      type="number"
                      min={1}
                      value={scaleTarget}
                      onChange={(e) => setScaleTarget(Math.max(1, Number(e.target.value)))}
                      className="w-20 rounded-sm border border-[#543724]/25 px-2 py-1 font-mono text-xs"
                    />
                    <span>{selected.yieldUnit}</span>
                  </label>
                </div>
                <table className="w-full text-xs">
                  <thead>
                    <tr className="border-b border-[#543724]/15 text-left text-[#543724]/60">
                      <th className="py-2">Nguyên liệu</th>
                      <th className="py-2 text-right">Mẻ chuẩn ({selected.yieldQty})</th>
                      <th className="py-2 text-right">Mẻ quy đổi ({scaleTarget})</th>
                      <th className="py-2 text-right">Baker’s %</th>
                    </tr>
                  </thead>
                  <tbody>
                    {selected.ingredients.map((ing, idx) => (
                      <tr key={ing.name} className="border-b border-[#543724]/10">
                        <td className="py-2 font-medium">{ing.name}</td>
                        <td className="py-2 text-right font-mono">{ing.quantity} {ing.unit}</td>
                        <td className="py-2 text-right font-mono font-semibold text-[#B98246]">
                          {scaledLines[idx]?.quantity} {ing.unit}
                        </td>
                        <td className="py-2 text-right font-mono">
                          {costResult.bakersPercentages[idx]?.bakerPct ?? 0}%
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

// ============================================================
// 4. MULTI-WAREHOUSE FEFO INVENTORY & STOCK MOVEMENTS
// ============================================================
interface InventoryLotRow {
  id: number;
  warehouseName: string;
  itemSku: string;
  itemName: string;
  batchCode: string;
  unit: string;
  qtyOnHand: number;
  qtyReserved: number;
  reorderPoint: number;
  unitCostVnd: number;
  expiresAt: string;
  qualityStatus: string;
}

interface StockMovementRow {
  id: number;
  lotId: number;
  movementType: string;
  quantityDelta: number;
  reason: string;
  referenceCode: string;
  actorEmail: string;
  createdAt: string;
}

export const WorkspaceInventoryPage: React.FC = () => {
  const { showToast } = useApp();
  const [lots, setLots] = useState<InventoryLotRow[]>([]);
  const [movements, setMovements] = useState<StockMovementRow[]>([]);
  const [lotId, setLotId] = useState<number>(0);
  const [delta, setDelta] = useState<number>(-2);
  const [reason, setReason] = useState('Xuất kho ca nướng sáng');

  const loadInventory = () => {
    authFetch('/api/inventory')
      .then((r) => (r.ok ? r.json() : { lots: [], movements: [] }))
      .then((d) => {
        const list = d.lots ?? [];
        setLots(list);
        setMovements(d.movements ?? []);
        if (!lotId && list.length > 0) setLotId(list[0].id);
      });
  };

  useEffect(() => {
    loadInventory();
  }, []);

  const handleAdjust = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await authFetch('/api/inventory/adjust', {
      method: 'POST',
      body: JSON.stringify({
        lotId,
        quantityDelta: delta,
        movementType: delta > 0 ? 'receipt' : 'production_issue',
        reason,
      }),
    });
    const json = await res.json();
    if (!res.ok) {
      showToast(json.error || 'Không thể điều chỉnh tồn kho.', 'error');
      return;
    }
    showToast('Đã ghi nhận biến động kho FEFO vào sổ bất biến.', 'success');
    loadInventory();
  };

  const todayIso = new Date().toISOString().slice(0, 10);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-serif text-2xl font-medium text-[#543724]">Kho đa địa điểm FEFO & Sổ biến động tồn kho</h1>
        <p className="text-xs text-[#543724]/70">Sắp xếp tự động theo hạn sử dụng gần nhất (FEFO), chặn tồn kho khả dụng âm và lưu vết mọi xuất/nhập.</p>
      </div>

      {/* Adjustment Form */}
      <form onSubmit={handleAdjust} className="grid gap-3 rounded-sm border border-[#543724]/15 bg-[#FFFDF8] p-4 md:grid-cols-12">
        <select
          value={lotId}
          onChange={(e) => setLotId(Number(e.target.value))}
          className="rounded-sm border border-[#543724]/20 px-3 py-2 text-xs md:col-span-4"
        >
          {lots.map((l) => (
            <option key={l.id} value={l.id}>
              {l.batchCode} — {l.itemName} (Khả dụng: {(l.qtyOnHand - l.qtyReserved).toFixed(1)} {l.unit})
            </option>
          ))}
        </select>
        <input
          type="number"
          step="0.5"
          value={delta}
          onChange={(e) => setDelta(Number(e.target.value))}
          className="rounded-sm border border-[#543724]/20 px-3 py-2 font-mono text-xs md:col-span-2"
          placeholder="Số lượng (+/-)"
        />
        <input
          type="text"
          value={reason}
          onChange={(e) => setReason(e.target.value)}
          className="rounded-sm border border-[#543724]/20 px-3 py-2 text-xs md:col-span-4"
          placeholder="Lý do xuất/nhập kho..."
        />
        <button type="submit" className="rounded-sm bg-[#543724] px-4 py-2 text-xs font-medium text-[#FFFDF8] md:col-span-2">
          Ghi nhận kho
        </button>
      </form>

      {/* Lots Table */}
      <div className="rounded-sm border border-[#543724]/15 bg-[#FFFDF8] p-5 overflow-x-auto">
        <div className="mb-3 flex items-center gap-2">
          <Package className="h-4 w-4 text-[#B98246]" />
          <h2 className="font-serif text-lg font-medium text-[#543724]">Danh sách lô hàng theo thứ tự FEFO</h2>
        </div>
        <table className="w-full text-xs">
          <thead>
            <tr className="border-b border-[#543724]/15 text-left text-[#543724]/60">
              <th className="py-2">Kho</th>
              <th className="py-2">Mã lô / Nguyên liệu</th>
              <th className="py-2 text-right">Tồn thực</th>
              <th className="py-2 text-right">Đã giữ chỗ</th>
              <th className="py-2 text-right">Khả dụng</th>
              <th className="py-2 text-right">Hạn sử dụng</th>
            </tr>
          </thead>
          <tbody>
            {lots.map((l) => {
              const avail = Number((l.qtyOnHand - l.qtyReserved).toFixed(2));
              const isLow = avail <= l.reorderPoint;
              const isExpired = l.expiresAt < todayIso;
              return (
                <tr key={l.id} className="border-b border-[#543724]/10">
                  <td className="py-2.5 text-[#543724]/75">{l.warehouseName}</td>
                  <td className="py-2.5">
                    <div className="font-medium text-[#543724]">{l.itemName}</div>
                    <div className="font-mono text-[11px] text-[#543724]/60">{l.batchCode} · {l.itemSku}</div>
                  </td>
                  <td className="py-2.5 text-right font-mono">{l.qtyOnHand} {l.unit}</td>
                  <td className="py-2.5 text-right font-mono">{l.qtyReserved} {l.unit}</td>
                  <td className={`py-2.5 text-right font-mono font-semibold ${isLow ? 'text-[#9E3C26]' : 'text-[#35483D]'}`}>
                    {avail} {l.unit} {isLow ? '(Cần đặt mua)' : ''}
                  </td>
                  <td className={`py-2.5 text-right font-mono ${isExpired ? 'font-semibold text-[#9E3C26]' : ''}`}>
                    {l.expiresAt}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Immutable Stock Movements Ledger */}
      <div className="rounded-sm border border-[#543724]/15 bg-[#FFFDF8] p-5 overflow-x-auto">
        <h2 className="mb-3 font-serif text-lg font-medium text-[#543724]">Sổ biến động kho bất biến (Stock Movements)</h2>
        <table className="w-full text-xs">
          <thead>
            <tr className="border-b border-[#543724]/15 text-left text-[#543724]/60">
              <th className="py-2">Mã chứng từ</th>
              <th className="py-2">Loại</th>
              <th className="py-2 text-right">Biến động</th>
              <th className="py-2">Lý do</th>
              <th className="py-2 text-right">Người thực hiện</th>
            </tr>
          </thead>
          <tbody>
            {movements.map((m) => (
              <tr key={m.id} className="border-b border-[#543724]/10">
                <td className="py-2 font-mono">{m.referenceCode}</td>
                <td className="py-2 uppercase">{m.movementType}</td>
                <td className={`py-2 text-right font-mono font-semibold ${m.quantityDelta > 0 ? 'text-[#35483D]' : 'text-[#9E3C26]'}`}>
                  {m.quantityDelta > 0 ? `+${m.quantityDelta}` : m.quantityDelta}
                </td>
                <td className="py-2">{m.reason}</td>
                <td className="py-2 text-right font-mono text-[#543724]/65">{m.actorEmail}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

// ============================================================
// 5. FOOD SAFETY, FOOD PASSPORT & RECALL MANAGEMENT
// ============================================================
interface FoodPassportRow {
  id: number;
  passportCode: string;
  productName: string;
  batchCode: string;
  manufacturedAt: string;
  expiresAt: string;
  storageTemp: string;
  recallStatus: string;
  recallReason: string | null;
  allergens: string[];
  ingredientLots: Array<{ ingredient: string; origin: string; lot: string }>;
}

export const WorkspaceQualityPage: React.FC = () => {
  const { showToast } = useApp();
  const [passports, setPassports] = useState<FoodPassportRow[]>([]);
  const [reasonById, setReasonById] = useState<Record<number, string>>({});

  const loadPassports = () => {
    authFetch('/api/food-passports')
      .then((r) => (r.ok ? r.json() : { passports: [] }))
      .then((d) => setPassports(d.passports ?? []));
  };

  useEffect(() => {
    loadPassports();
  }, []);

  const triggerRecall = async (id: number, action: 'open' | 'close') => {
    const reason = reasonById[id] || (action === 'close' ? 'Đã hoàn tất kiểm tra và thu hồi lô an toàn' : 'Phát hiện chênh lệch nhiệt độ bảo quản lạnh');
    const res = await authFetch(`/api/food-passports/${id}/recall`, {
      method: 'POST',
      body: JSON.stringify({ action, reason }),
    });
    if (res.ok) {
      showToast(action === 'open' ? 'Đã kích hoạt cảnh báo thu hồi lô hàng!' : 'Đã đóng hồ sơ thu hồi lô hàng.', action === 'open' ? 'error' : 'success');
      loadPassports();
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-serif text-2xl font-medium text-[#543724]">An toàn thực phẩm, Food Passport QR & Thu hồi lô (Recall)</h1>
        <p className="text-xs text-[#543724]/70">Mọi hành động thu hồi đều đồng bộ ngay lập tức lên trang Food Passport công khai và ghi vào audit_logs.</p>
      </div>

      <div className="grid gap-5 lg:grid-cols-2">
        {passports.map((p) => {
          const isRecalled = p.recallStatus === 'active_recall';
          return (
            <div key={p.id} className={`rounded-sm border p-5 space-y-4 ${isRecalled ? 'border-[#9E3C26] bg-[#9E3C26]/5' : 'border-[#543724]/15 bg-[#FFFDF8]'}`}>
              <div className="flex items-start justify-between gap-3">
                <div>
                  <div className="font-mono text-xs text-[#B98246]">{p.passportCode} · LOT {p.batchCode}</div>
                  <h2 className="mt-1 font-serif text-xl font-medium text-[#543724]">{p.productName}</h2>
                  <div className="mt-1 font-mono text-[11px] text-[#543724]/70">
                    NSX: {p.manufacturedAt} · HSD: {p.expiresAt}
                  </div>
                </div>
                <Link
                  to={`/passport/${encodeURIComponent(p.passportCode)}`}
                  className="inline-flex items-center gap-1 rounded-sm border border-[#543724]/25 px-2.5 py-1.5 text-xs font-medium text-[#543724] hover:bg-[#F5EDE1]"
                >
                  <QrCode className="h-3.5 w-3.5" /> Trang công khai
                </Link>
              </div>

              <div className="text-xs text-[#543724]/80">
                <strong>Dị ứng:</strong> {p.allergens.join(', ')} · <strong>Bảo quản:</strong> {p.storageTemp}
              </div>

              <div className="rounded-sm bg-[#F5EDE1]/60 p-3 text-xs">
                <div className="font-semibold text-[#543724]">Truy xuất nguyên liệu đầu vào:</div>
                <ul className="mt-1 space-y-1">
                  {p.ingredientLots.map((il, idx) => (
                    <li key={idx} className="font-mono text-[11px] text-[#543724]/80">
                      • {il.ingredient} — {il.origin} ({il.lot})
                    </li>
                  ))}
                </ul>
              </div>

              {isRecalled && (
                <div className="flex items-start gap-2 rounded-sm bg-[#9E3C26] p-3 text-xs text-[#FFFDF8]">
                  <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
                  <div>
                    <strong>CẢNH BÁO THU HỒI ĐANG KÍCH HOẠT:</strong> {p.recallReason}
                  </div>
                </div>
              )}

              <div className="flex flex-wrap gap-2 border-t border-[#543724]/10 pt-3">
                <input
                  type="text"
                  value={reasonById[p.id] ?? ''}
                  onChange={(e) => setReasonById((prev) => ({ ...prev, [p.id]: e.target.value }))}
                  placeholder="Nhập lý do thu hồi / ghi chú đóng hồ sơ..."
                  className="flex-1 min-w-[200px] rounded-sm border border-[#543724]/20 bg-[#FFFDF8] px-3 py-1.5 text-xs"
                />
                {!isRecalled ? (
                  <button
                    type="button"
                    onClick={() => triggerRecall(p.id, 'open')}
                    className="rounded-sm bg-[#9E3C26] px-3 py-1.5 text-xs font-medium text-[#FFFDF8]"
                  >
                    Kích hoạt Thu hồi
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => triggerRecall(p.id, 'close')}
                    className="rounded-sm bg-[#35483D] px-3 py-1.5 text-xs font-medium text-[#FFFDF8]"
                  >
                    Đóng hồ sơ Thu hồi
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

// ============================================================
// 6. PLATFORM ADMINISTRATION, 30-ROLE MATRIX & AUDIT LOGS
// ============================================================
interface AdminOverviewResponse {
  users: Array<{ id: number; email: string; fullName: string; activeRole: string; preferredLang: string }>;
  organizations: Array<{ id: number; name: string; businessType: string; city: string; verified: boolean; rating: number }>;
  auditLogs: Array<{ id: number; actorEmail: string; actorRole: string; action: string; resourceType: string; resourceId: string; createdAt: string }>;
  emailHistory: Array<{ id: string; to: string; event: string; locale: string; status: string; subject: string; createdAt: string }>;
  systemHealth: {
    database: { engine: string; port: number; sslEnabled: boolean; poolMax: number; mode: string };
    payos: { configured: boolean; liveEnabled: boolean; mode: string };
    email: { provider: string; configured: boolean; liveEnabled: boolean; mode: string };
    demoMode: boolean;
  };
}

export const AdminPage: React.FC = () => {
  const [adminData, setAdminData] = useState<AdminOverviewResponse | null>(null);
  const [forbiddenMsg, setForbiddenMsg] = useState<string | null>(null);

  useEffect(() => {
    authFetch('/api/admin/overview').then(async (r) => {
      if (r.status === 403 || r.status === 401) {
        const err = await r.json().catch(() => ({}));
        setForbiddenMsg(err.error || 'Tài khoản hiện tại không có quyền quản trị hệ thống (admin.audit).');
        return;
      }
      if (r.ok) {
        setAdminData(await r.json());
      }
    });
  }, []);

  if (forbiddenMsg) {
    return (
      <div className="rounded-sm border border-[#9E3C26]/30 bg-[#FFFDF8] p-8 text-center space-y-2">
        <ShieldAlert className="mx-auto h-7 w-7 text-[#9E3C26]" />
        <h2 className="font-serif text-xl font-medium text-[#543724]">Truy cập bị từ chối (403 RBAC)</h2>
        <p className="text-xs text-[#543724]/75">{forbiddenMsg}</p>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div>
        <div className="inline-flex items-center gap-1.5 text-xs font-medium uppercase tracking-widest text-[#B98246]">
          <ShieldAlert className="h-4 w-4" /> Platform Governance & Compliance
        </div>
        <h1 className="mt-1 font-serif text-2xl font-medium text-[#543724]">Quản trị nền tảng, Ma trận 30 vai trò & Nhật ký kiểm toán</h1>
      </div>

      {/* System Health */}
      {adminData?.systemHealth && (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4 text-xs">
          <div className="rounded-sm border border-[#543724]/15 bg-[#FFFDF8] p-4">
            <div className="text-[#543724]/60">Database Pool</div>
            <div className="mt-1 font-mono text-sm font-semibold text-[#543724]">
              PG :{adminData.systemHealth.database.port} · max {adminData.systemHealth.database.poolMax}
            </div>
            <div className="mt-1 text-[11px] text-[#543724]/70">
              TLS: {adminData.systemHealth.database.sslEnabled ? 'Enabled' : 'Local/Off'} · {adminData.systemHealth.database.mode}
            </div>
          </div>
          <div className="rounded-sm border border-[#543724]/15 bg-[#FFFDF8] p-4">
            <div className="text-[#543724]/60">PayOS Adapter</div>
            <div className="mt-1 font-mono text-sm font-semibold text-[#543724] uppercase">
              {adminData.systemHealth.payos.mode}
            </div>
            <div className="mt-1 text-[11px] text-[#543724]/70">
              Configured: {adminData.systemHealth.payos.configured ? 'Yes' : 'No'}
            </div>
          </div>
          <div className="rounded-sm border border-[#543724]/15 bg-[#FFFDF8] p-4">
            <div className="text-[#543724]/60">Resend Email (6 Lang)</div>
            <div className="mt-1 font-mono text-sm font-semibold text-[#543724] uppercase">
              {adminData.systemHealth.email.mode}
            </div>
            <div className="mt-1 text-[11px] text-[#543724]/70">
              Configured: {adminData.systemHealth.email.configured ? 'Yes' : 'No'}
            </div>
          </div>
          <div className="rounded-sm border border-[#543724]/15 bg-[#FFFDF8] p-4">
            <div className="text-[#543724]/60">Demo Sandbox Flag</div>
            <div className="mt-1 font-mono text-sm font-semibold text-[#543724]">
              {adminData.systemHealth.demoMode ? 'DEMO_MODE=true' : 'PRODUCTION STRICT'}
            </div>
            <div className="mt-1 text-[11px] text-[#543724]/70">
              Users: {adminData.users.length} · Orgs: {adminData.organizations.length}
            </div>
          </div>
        </div>
      )}

      {/* Audit Logs */}
      <div className="rounded-sm border border-[#543724]/15 bg-[#FFFDF8] p-5 overflow-x-auto">
        <h2 className="mb-3 font-serif text-lg font-medium text-[#543724]">Nhật ký kiểm toán thực tế (PostgreSQL audit_logs)</h2>
        <table className="w-full text-xs">
          <thead>
            <tr className="border-b border-[#543724]/15 text-left text-[#543724]/60">
              <th className="py-2">Hành động</th>
              <th className="py-2">Đối tượng</th>
              <th className="py-2">Tài khoản</th>
              <th className="py-2">Vai trò</th>
            </tr>
          </thead>
          <tbody>
            {(adminData?.auditLogs ?? []).map((log) => (
              <tr key={log.id} className="border-b border-[#543724]/10">
                <td className="py-2 font-mono font-semibold text-[#543724]">{log.action}</td>
                <td className="py-2 font-mono text-[#543724]/80">{log.resourceType}:{log.resourceId}</td>
                <td className="py-2">{log.actorEmail}</td>
                <td className="py-2 font-mono text-[#B98246]">{log.actorRole}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Users & Organizations */}
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="rounded-sm border border-[#543724]/15 bg-[#FFFDF8] p-5 overflow-x-auto">
          <h2 className="mb-3 font-serif text-lg font-medium text-[#543724]">Tài khoản người dùng ({adminData?.users.length ?? 0})</h2>
          <table className="w-full text-xs">
            <thead>
              <tr className="border-b border-[#543724]/15 text-left text-[#543724]/60">
                <th className="py-2">Email</th>
                <th className="py-2">Vai trò</th>
                <th className="py-2 text-right">Ngôn ngữ</th>
              </tr>
            </thead>
            <tbody>
              {(adminData?.users ?? []).map((u) => (
                <tr key={u.id} className="border-b border-[#543724]/10">
                  <td className="py-2 font-medium text-[#543724]">{u.email}</td>
                  <td className="py-2 font-mono text-[#B98246]">{u.activeRole}</td>
                  <td className="py-2 text-right font-mono uppercase">{u.preferredLang}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="rounded-sm border border-[#543724]/15 bg-[#FFFDF8] p-5 overflow-x-auto">
          <h2 className="mb-3 font-serif text-lg font-medium text-[#543724]">Tổ chức & Đối tác ({adminData?.organizations.length ?? 0})</h2>
          <table className="w-full text-xs">
            <thead>
              <tr className="border-b border-[#543724]/15 text-left text-[#543724]/60">
                <th className="py-2">Tên tổ chức</th>
                <th className="py-2">Loại hình</th>
                <th className="py-2 text-right">Xác minh</th>
              </tr>
            </thead>
            <tbody>
              {(adminData?.organizations ?? []).map((o) => (
                <tr key={o.id} className="border-b border-[#543724]/10">
                  <td className="py-2 font-medium text-[#543724]">{o.name}</td>
                  <td className="py-2 font-mono uppercase">{o.businessType}</td>
                  <td className="py-2 text-right font-mono text-[#35483D]">{o.verified ? 'VERIFIED' : 'PENDING'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* 30-Role RBAC Matrix */}
      <div className="rounded-sm border border-[#543724]/15 bg-[#FFFDF8] p-5 overflow-x-auto">
        <h2 className="mb-3 font-serif text-lg font-medium text-[#543724]">Ma trận phân quyền 30 vai trò BAKERA</h2>
        <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
          {BAKERA_ROLES.map((r) => (
            <div key={r.id} className="rounded-sm border border-[#543724]/12 bg-[#F5EDE1]/40 p-3 text-xs">
              <div className="flex items-center justify-between">
                <span className="font-mono font-semibold text-[#543724]">#{r.index} {r.labelVi}</span>
                <span className="font-mono text-[10px] uppercase text-[#B98246]">{r.workspace}</span>
              </div>
              <div className="mt-1 text-[11px] text-[#543724]/70">{r.permissions.join(', ')}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
