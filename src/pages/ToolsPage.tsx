import React, { useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { Calculator, Copy, QrCode, RotateCcw, Search } from 'lucide-react';
import { useApp } from '../context/AppContext.tsx';
import { formatVnd } from '../domain/i18n.ts';
import {
  calculateDoughHydration,
  calculatePanAreaFactor,
  convertIngredientUnit,
  FORTY_BAKERY_TOOLS,
  INGREDIENT_DENSITIES_G_PER_CUP,
  type BakeryToolDefinition,
} from '../domain/toolsEngine.ts';
import { calculateRecipeCost, estimateDeliveryFeeVnd, scaleRecipeIngredients } from '../domain/engines.ts';
import { ExtendedToolsWorkspace } from '../components/ExtendedToolsWorkspace.tsx';

function CopyResetBar({
  onReset,
  summaryText,
}: {
  onReset: () => void;
  summaryText: string;
}) {
  const { showToast, t } = useApp();
  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(summaryText);
      showToast('Đã sao chép kết quả tính toán vào clipboard.', 'success');
    } catch {
      showToast('Trình duyệt không hỗ trợ sao chép tự động.', 'info');
    }
  };
  return (
    <div className="flex flex-wrap items-center gap-2">
      <button
        type="button"
        onClick={handleCopy}
        className="inline-flex items-center gap-1.5 rounded-sm bg-[#543724] px-3.5 py-2 text-xs font-medium text-[#FFFDF8] hover:bg-[#3d281a]"
      >
        <Copy className="h-3.5 w-3.5" />
        {t.exportSummary}
      </button>
      <button
        type="button"
        onClick={onReset}
        className="inline-flex items-center gap-1.5 rounded-sm border border-[#543724]/25 px-3.5 py-2 text-xs font-medium text-[#543724] hover:bg-[#F5EDE1]"
      >
        <RotateCcw className="h-3.5 w-3.5" />
        {t.reset}
      </button>
    </div>
  );
}

function ToolWorkspace({ tool }: { tool: BakeryToolDefinition }) {
  const { locale } = useApp();

  // Shared numeric states grouped cleanly per tool
  const [t1, setT1] = useState({
    rawVnd: 185000,
    laborMins: 75,
    laborRate: 90000,
    energyVnd: 32000,
    packagingVnd: 36000,
    overheadPct: 12,
    wastePct: 4,
    yieldQty: 12,
  });

  const [t2, setT2] = useState({
    unitCostVnd: 28000,
    targetGrossMarginPct: 62,
    vatPct: 8,
    channelFeePct: 5,
  });

  const [t3, setT3] = useState<{
    amount: number;
    fromUnit: 'g' | 'kg' | 'ml' | 'l' | 'cup' | 'tbsp' | 'oz';
    toUnit: 'g' | 'kg' | 'ml' | 'l' | 'cup' | 'tbsp' | 'oz';
    ingredient: keyof typeof INGREDIENT_DENSITIES_G_PER_CUP;
  }>({
    amount: 2.5,
    fromUnit: 'cup',
    toUnit: 'g',
    ingredient: 'bread_flour',
  });

  const [t4, setT4] = useState<{
    fromShape: 'round' | 'square';
    fromSize: number;
    toShape: 'round' | 'square';
    toSize: number;
  }>({
    fromShape: 'round',
    fromSize: 16,
    toShape: 'round',
    toSize: 22,
  });

  const [t5, setT5] = useState({
    fromYield: 12,
    toYield: 30,
    flourG: 500,
    butterG: 260,
    milkMl: 240,
    sugarG: 60,
    yeastG: 8,
    saltG: 10,
  });

  const [t6, setT6] = useState({
    breadFlourG: 800,
    wholeWheatG: 200,
    waterG: 720,
    starterG: 200,
    saltG: 22,
  });

  const [t7, setT7] = useState({
    flourG: 1000,
    waterG: 680,
    starterG: 200,
    starterHydrationPct: 100,
  });

  const [t8, setT8] = useState<{
    shape: 'round' | 'square';
    sizeCm: number;
    tiers: number;
    eventType: 'party' | 'wedding';
  }>({
    shape: 'round',
    sizeCm: 20,
    tiers: 2,
    eventType: 'wedding',
  });

  const [t9, setT9] = useState({
    flourG: 250,
    butterG: 120,
    sugarG: 110,
    eggsPcs: 3,
    milkMl: 120,
    servings: 8,
  });

  const [t10, setT10] = useState({
    ovenPowerKw: 6.5,
    preheatMins: 25,
    bakeMins: 40,
    dutyCyclePct: 68,
    kwhRateVnd: 3150,
    unitsPerBake: 24,
  });

  const [t11, setT11] = useState({
    headBakerHours: 1.5,
    headBakerRateVnd: 125000,
    assistantHours: 2.0,
    assistantRateVnd: 65000,
    payrollTaxPct: 15,
    batchUnits: 36,
  });

  const [t12, setT12] = useState({
    fixedMonthlyVnd: 48000000,
    avgPriceVnd: 65000,
    avgVariableCostVnd: 23000,
  });

  const [t13, setT13] = useState({
    decks: 3,
    traysPerDeck: 4,
    unitsPerTray: 12,
    cycleMinutes: 35,
    operatingHours: 8,
  });

  const [t14, setT14] = useState({
    productName: 'Croissant Bơ Pháp AOP',
    netWeightG: 75,
    ingredients: 'Bột mì T55, bơ Pháp lên men AOP (28%), sữa tươi, đường mía, men tự nhiên, muối biển.',
    allergens: 'Gluten, Sữa (Dairy), Trứng',
    mfgDate: new Date().toISOString().slice(0, 10),
    shelfLifeDays: 2,
    storage: 'Bảo quản nơi khô thoáng, ngon nhất trong ngày hoặc làm nóng 170°C trong 3 phút.',
    batchCode: 'FP-2026-CRO-001',
  });

  const [t15, setT15] = useState({
    passportCode: 'FP-SGL-261225-01',
    productName: 'Croissant Bơ Pháp AOP 27 Lớp',
    bakeryName: 'Saigon Levain Atelier',
    batchDate: new Date().toISOString().slice(0, 10),
  });

  const [t16, setT16] = useState({
    plannedBatches: 15,
    flourPerBatchKg: 2.5,
    butterPerBatchKg: 1.2,
    sugarPerBatchKg: 0.4,
    flourStockKg: 12,
    butterStockKg: 4,
    sugarStockKg: 3,
  });

  const [t17, setT17] = useState({
    distanceKm: 6.5,
    isFragileCake: true,
    chilledRequired: true,
    extraStops: 0,
  });

  const [t18, setT18] = useState({
    dispatchTime: '08:00',
    mixMins: 25,
    proofMins: 150,
    bakeMins: 35,
    coolAndDecorMins: 60,
    packBufferMins: 30,
  });

  const [t19, setT19] = useState({
    leaseDepositVnd: 120000000,
    fitoutVnd: 240000000,
    ovensMixersVnd: 280000000,
    chillersPosVnd: 95000000,
    initialIngredientsVnd: 45000000,
    workingCapitalMonths: 4,
    monthlyFixedBurnVnd: 55000000,
  });

  const [t20, setT20] = useState({
    dailyOrders: 85,
    avgTicketVnd: 115000,
    operatingDays: 28,
    cogsPct: 36,
    laborVnd: 42000000,
    rentVnd: 32000000,
    marketingUtilitiesVnd: 18000000,
    initialInvestmentVnd: 950000000,
  });

  // Render dedicated interactive panel for each of the 20 tools
  const renderBody = () => {
    switch (tool.id) {
      case 'bakery-cost': {
        const res = calculateRecipeCost({
          yieldQty: t1.yieldQty,
          ingredients: [{ name: 'Tổng nguyên liệu thô', quantity: 1, unit: 'pcs', unitCostVnd: t1.rawVnd }],
          laborMinutes: t1.laborMins,
          laborRatePerHourVnd: t1.laborRate,
          energyCostVnd: t1.energyVnd,
          packagingCostVnd: t1.packagingVnd,
          overheadPercent: t1.overheadPct,
          expectedWastePercent: t1.wastePct,
          targetMarginPercent: 60,
        });
        const summary = `BAKERA COGS | Mẻ ${t1.yieldQty} cái | Tổng giá vốn: ${formatVnd(res.totalBatchCostVnd, locale)} | Giá vốn/cái: ${formatVnd(res.unitCostVnd, locale)} | Hao hụt: ${formatVnd(res.wasteCostVnd, locale)}`;
        return (
          <div className="grid gap-6 lg:grid-cols-12">
            <div className="grid gap-3 sm:grid-cols-2 lg:col-span-7">
              {[
                ['Nguyên liệu mẻ (₫)', 'rawVnd', t1.rawVnd],
                ['Sản lượng mẻ (cái)', 'yieldQty', t1.yieldQty],
                ['Thời gian làm (phút)', 'laborMins', t1.laborMins],
                ['Đơn giá công/giờ (₫)', 'laborRate', t1.laborRate],
                ['Điện / gas nướng (₫)', 'energyVnd', t1.energyVnd],
                ['Bao bì / hộp (₫)', 'packagingVnd', t1.packagingVnd],
                ['Phân bổ chi phí chung (%)', 'overheadPct', t1.overheadPct],
                ['Hao hụt dự kiến (%)', 'wastePct', t1.wastePct],
              ].map(([label, key, val]) => (
                <label key={String(key)} className="block text-xs text-[#543724]/80">
                  <span className="font-medium">{label}</span>
                  <input
                    type="number"
                    min={0}
                    value={Number(val)}
                    onChange={(e) => setT1((prev) => ({ ...prev, [key as string]: Math.max(0, Number(e.target.value)) }))}
                    className="mt-1 w-full rounded-sm border border-[#543724]/20 bg-[#FFFDF8] px-3 py-2 font-mono text-sm text-[#543724]"
                  />
                </label>
              ))}
            </div>
            <div className="space-y-4 rounded-sm border border-[#543724]/15 bg-[#F5EDE1]/70 p-5 lg:col-span-5">
              <div className="text-xs font-medium uppercase tracking-wider text-[#543724]/60">Kết quả giá vốn đơn vị</div>
              <div className="font-mono text-3xl font-semibold tabular-nums text-[#543724]">{formatVnd(res.unitCostVnd, locale)}</div>
              <dl className="space-y-1.5 border-t border-[#543724]/15 pt-3 text-xs">
                <div className="flex justify-between"><span>Nguyên liệu</span><span className="font-mono">{formatVnd(res.rawMaterialCostVnd, locale)}</span></div>
                <div className="flex justify-between"><span>Nhân công trực tiếp</span><span className="font-mono">{formatVnd(res.directLaborCostVnd, locale)}</span></div>
                <div className="flex justify-between"><span>Điện năng + Bao bì</span><span className="font-mono">{formatVnd(res.energyCostVnd + res.packagingCostVnd, locale)}</span></div>
                <div className="flex justify-between"><span>Chi phí chung ({t1.overheadPct}%)</span><span className="font-mono">{formatVnd(res.overheadCostVnd, locale)}</span></div>
                <div className="flex justify-between"><span>Dự phòng hao hụt ({t1.wastePct}%)</span><span className="font-mono">{formatVnd(res.wasteCostVnd, locale)}</span></div>
                <div className="flex justify-between border-t border-[#543724]/15 pt-2 font-semibold"><span>Tổng chi phí cả mẻ</span><span className="font-mono">{formatVnd(res.totalBatchCostVnd, locale)}</span></div>
              </dl>
              <CopyResetBar
                summaryText={summary}
                onReset={() => setT1({ rawVnd: 185000, laborMins: 75, laborRate: 90000, energyVnd: 32000, packagingVnd: 36000, overheadPct: 12, wastePct: 4, yieldQty: 12 })}
              />
            </div>
          </div>
        );
      }

      case 'selling-price': {
        const effectiveMargin = Math.min(90, Math.max(5, t2.targetGrossMarginPct));
        const netPrice = Math.round(t2.unitCostVnd / (1 - effectiveMargin / 100));
        const afterChannel = Math.round(netPrice / Math.max(0.5, 1 - t2.channelFeePct / 100));
        const withVat = Math.round(afterChannel * (1 + t2.vatPct / 100));
        const markupPct = t2.unitCostVnd > 0 ? Number((((netPrice - t2.unitCostVnd) / t2.unitCostVnd) * 100).toFixed(1)) : 0;
        const grossProfit = netPrice - t2.unitCostVnd;
        const summary = `BAKERA Selling Price | Cost ${formatVnd(t2.unitCostVnd, locale)} | Gross Margin ${effectiveMargin}% (Markup ${markupPct}%) | Giá đề xuất gồm VAT: ${formatVnd(withVat, locale)}`;
        return (
          <div className="grid gap-6 lg:grid-cols-12">
            <div className="grid gap-3 sm:grid-cols-2 lg:col-span-7">
              <label className="block text-xs"><span>Giá vốn đơn vị (₫)</span><input type="number" min={1000} value={t2.unitCostVnd} onChange={(e) => setT2((p) => ({ ...p, unitCostVnd: Math.max(0, Number(e.target.value)) }))} className="mt-1 w-full rounded-sm border border-[#543724]/20 bg-[#FFFDF8] px-3 py-2 font-mono text-sm" /></label>
              <label className="block text-xs"><span>Biên lợi nhuận gộp mục tiêu — Gross Margin (%)</span><input type="number" min={5} max={90} value={t2.targetGrossMarginPct} onChange={(e) => setT2((p) => ({ ...p, targetGrossMarginPct: Number(e.target.value) }))} className="mt-1 w-full rounded-sm border border-[#543724]/20 bg-[#FFFDF8] px-3 py-2 font-mono text-sm" /></label>
              <label className="block text-xs"><span>Phí sàn / thanh toán (%)</span><input type="number" min={0} max={35} value={t2.channelFeePct} onChange={(e) => setT2((p) => ({ ...p, channelFeePct: Math.max(0, Number(e.target.value)) }))} className="mt-1 w-full rounded-sm border border-[#543724]/20 bg-[#FFFDF8] px-3 py-2 font-mono text-sm" /></label>
              <label className="block text-xs"><span>Thuế VAT (%)</span><input type="number" min={0} max={20} value={t2.vatPct} onChange={(e) => setT2((p) => ({ ...p, vatPct: Math.max(0, Number(e.target.value)) }))} className="mt-1 w-full rounded-sm border border-[#543724]/20 bg-[#FFFDF8] px-3 py-2 font-mono text-sm" /></label>
            </div>
            <div className="space-y-3 rounded-sm border border-[#543724]/15 bg-[#F5EDE1]/70 p-5 lg:col-span-5">
              <div className="text-xs uppercase tracking-wider text-[#543724]/60">Giá bán đề xuất (đã gồm VAT)</div>
              <div className="font-mono text-3xl font-semibold text-[#543724]">{formatVnd(withVat, locale)}</div>
              <dl className="space-y-1.5 border-t border-[#543724]/15 pt-3 text-xs">
                <div className="flex justify-between"><span>Giá trước phí kênh & VAT</span><span className="font-mono">{formatVnd(netPrice, locale)}</span></div>
                <div className="flex justify-between"><span>Lợi nhuận gộp / sản phẩm</span><span className="font-mono text-[#35483D]">{formatVnd(grossProfit, locale)}</span></div>
                <div className="flex justify-between"><span>Gross Margin (Lợi nhuận / Giá bán)</span><span className="font-mono font-semibold">{effectiveMargin}%</span></div>
                <div className="flex justify-between"><span>Markup tương đương (Lợi nhuận / Giá vốn)</span><span className="font-mono font-semibold text-[#B98246]">{markupPct}%</span></div>
              </dl>
              <CopyResetBar summaryText={summary} onReset={() => setT2({ unitCostVnd: 28000, targetGrossMarginPct: 62, vatPct: 8, channelFeePct: 5 })} />
            </div>
          </div>
        );
      }

      case 'unit-converter': {
        const result = convertIngredientUnit(t3.amount, t3.fromUnit, t3.toUnit, t3.ingredient);
        const summary = `BAKERA Unit Converter | ${t3.amount} ${t3.fromUnit} ${t3.ingredient} = ${result} ${t3.toUnit}`;
        const units: Array<'g' | 'kg' | 'ml' | 'l' | 'cup' | 'tbsp' | 'oz'> = ['g', 'kg', 'ml', 'l', 'cup', 'tbsp', 'oz'];
        return (
          <div className="grid gap-6 lg:grid-cols-12">
            <div className="grid gap-3 sm:grid-cols-2 lg:col-span-7">
              <label className="block text-xs sm:col-span-2">
                <span>Nguyên liệu (áp dụng tỷ trọng chuẩn)</span>
                <select
                  value={t3.ingredient}
                  onChange={(e) => setT3((p) => ({ ...p, ingredient: e.target.value as keyof typeof INGREDIENT_DENSITIES_G_PER_CUP }))}
                  className="mt-1 w-full rounded-sm border border-[#543724]/20 bg-[#FFFDF8] px-3 py-2 text-sm"
                >
                  {Object.entries(INGREDIENT_DENSITIES_G_PER_CUP).map(([k, density]) => (
                    <option key={k} value={k}>
                      {k.replace(/_/g, ' ')} ({density} g / cup)
                    </option>
                  ))}
                </select>
              </label>
              <label className="block text-xs">
                <span>Số lượng</span>
                <input type="number" step="0.1" min={0} value={t3.amount} onChange={(e) => setT3((p) => ({ ...p, amount: Math.max(0, Number(e.target.value)) }))} className="mt-1 w-full rounded-sm border border-[#543724]/20 bg-[#FFFDF8] px-3 py-2 font-mono text-sm" />
              </label>
              <div className="grid grid-cols-2 gap-2">
                <label className="block text-xs">
                  <span>Từ đơn vị</span>
                  <select value={t3.fromUnit} onChange={(e) => setT3((p) => ({ ...p, fromUnit: e.target.value as typeof t3.fromUnit }))} className="mt-1 w-full rounded-sm border border-[#543724]/20 bg-[#FFFDF8] px-2.5 py-2 text-sm">
                    {units.map((u) => <option key={u} value={u}>{u}</option>)}
                  </select>
                </label>
                <label className="block text-xs">
                  <span>Sang đơn vị</span>
                  <select value={t3.toUnit} onChange={(e) => setT3((p) => ({ ...p, toUnit: e.target.value as typeof t3.toUnit }))} className="mt-1 w-full rounded-sm border border-[#543724]/20 bg-[#FFFDF8] px-2.5 py-2 text-sm">
                    {units.map((u) => <option key={u} value={u}>{u}</option>)}
                  </select>
                </label>
              </div>
            </div>
            <div className="space-y-4 rounded-sm border border-[#543724]/15 bg-[#F5EDE1]/70 p-5 lg:col-span-5">
              <div className="text-xs uppercase tracking-wider text-[#543724]/60">Kết quả quy đổi</div>
              <div className="font-mono text-3xl font-semibold text-[#543724]">
                {result} <span className="text-lg font-normal">{t3.toUnit}</span>
              </div>
              <p className="text-xs text-[#543724]/70">
                Tỷ trọng áp dụng: <span className="font-mono">{INGREDIENT_DENSITIES_G_PER_CUP[t3.ingredient]} g / cup (236.6 ml)</span>
              </p>
              <CopyResetBar summaryText={summary} onReset={() => setT3({ amount: 2.5, fromUnit: 'cup', toUnit: 'g', ingredient: 'bread_flour' })} />
            </div>
          </div>
        );
      }

      case 'pan-converter': {
        const factor = calculatePanAreaFactor(t4.fromShape, t4.fromSize, t4.toShape, t4.toSize);
        const summary = `BAKERA Pan Converter | ${t4.fromShape} ${t4.fromSize}cm -> ${t4.toShape} ${t4.toSize}cm | Hệ số nhân công thức: ×${factor}`;
        return (
          <div className="grid gap-6 lg:grid-cols-12">
            <div className="grid gap-3 sm:grid-cols-2 lg:col-span-7">
              <label className="block text-xs"><span>Khuôn gốc</span><select value={t4.fromShape} onChange={(e) => setT4((p) => ({ ...p, fromShape: e.target.value as 'round' | 'square' }))} className="mt-1 w-full rounded-sm border border-[#543724]/20 bg-[#FFFDF8] px-3 py-2 text-sm"><option value="round">Khuôn tròn</option><option value="square">Khuôn vuông</option></select></label>
              <label className="block text-xs"><span>Kích thước gốc (cm)</span><input type="number" min={8} max={50} value={t4.fromSize} onChange={(e) => setT4((p) => ({ ...p, fromSize: Math.max(8, Number(e.target.value)) }))} className="mt-1 w-full rounded-sm border border-[#543724]/20 bg-[#FFFDF8] px-3 py-2 font-mono text-sm" /></label>
              <label className="block text-xs"><span>Khuôn đích</span><select value={t4.toShape} onChange={(e) => setT4((p) => ({ ...p, toShape: e.target.value as 'round' | 'square' }))} className="mt-1 w-full rounded-sm border border-[#543724]/20 bg-[#FFFDF8] px-3 py-2 text-sm"><option value="round">Khuôn tròn</option><option value="square">Khuôn vuông</option></select></label>
              <label className="block text-xs"><span>Kích thước đích (cm)</span><input type="number" min={8} max={50} value={t4.toSize} onChange={(e) => setT4((p) => ({ ...p, toSize: Math.max(8, Number(e.target.value)) }))} className="mt-1 w-full rounded-sm border border-[#543724]/20 bg-[#FFFDF8] px-3 py-2 font-mono text-sm" /></label>
            </div>
            <div className="space-y-4 rounded-sm border border-[#543724]/15 bg-[#F5EDE1]/70 p-5 lg:col-span-5">
              <div className="text-xs uppercase tracking-wider text-[#543724]/60">Hệ số nhân toàn bộ nguyên liệu</div>
              <div className="font-mono text-3xl font-semibold text-[#543724]">× {factor}</div>
              <p className="text-xs text-[#543724]/75">
                {factor > 1.25
                  ? 'Khuôn lớn hơn đáng kể: cân nhắc giảm nhiệt lò 5-10°C và tăng thời gian nướng thêm 6-12 phút.'
                  : factor < 0.8
                    ? 'Khuôn nhỏ hơn: kiểm tra bánh sớm hơn 5-8 phút để tránh khô viền.'
                    : 'Chênh lệch diện tích nhỏ; giữ nguyên nhiệt độ nướng chuẩn.'}
              </p>
              <CopyResetBar summaryText={summary} onReset={() => setT4({ fromShape: 'round', fromSize: 16, toShape: 'round', toSize: 22 })} />
            </div>
          </div>
        );
      }

      case 'recipe-scaling': {
        const base = [
          { name: 'Bột mì', quantity: t5.flourG, unit: 'g' as const, unitCostVnd: 0 },
          { name: 'Bơ lạt', quantity: t5.butterG, unit: 'g' as const, unitCostVnd: 0 },
          { name: 'Sữa tươi', quantity: t5.milkMl, unit: 'ml' as const, unitCostVnd: 0 },
          { name: 'Đường cát', quantity: t5.sugarG, unit: 'g' as const, unitCostVnd: 0 },
          { name: 'Men nở', quantity: t5.yeastG, unit: 'g' as const, unitCostVnd: 0 },
          { name: 'Muối', quantity: t5.saltG, unit: 'g' as const, unitCostVnd: 0 },
        ];
        const scaled = scaleRecipeIngredients(base, t5.fromYield, t5.toYield);
        const factor = Number((t5.toYield / Math.max(1, t5.fromYield)).toFixed(2));
        const summary = `BAKERA Scaling (×${factor}: ${t5.fromYield} -> ${t5.toYield}): ` + scaled.map((s) => `${s.name} ${s.quantity}${s.unit}`).join(', ');
        return (
          <div className="grid gap-6 lg:grid-cols-12">
            <div className="grid gap-3 sm:grid-cols-2 lg:col-span-6">
              <label className="block text-xs"><span>Sản lượng gốc</span><input type="number" min={1} value={t5.fromYield} onChange={(e) => setT5((p) => ({ ...p, fromYield: Math.max(1, Number(e.target.value)) }))} className="mt-1 w-full rounded-sm border border-[#543724]/20 bg-[#FFFDF8] px-3 py-2 font-mono text-sm" /></label>
              <label className="block text-xs"><span>Sản lượng mục tiêu</span><input type="number" min={1} value={t5.toYield} onChange={(e) => setT5((p) => ({ ...p, toYield: Math.max(1, Number(e.target.value)) }))} className="mt-1 w-full rounded-sm border border-[#543724]/20 bg-[#FFFDF8] px-3 py-2 font-mono text-sm" /></label>
              <label className="block text-xs"><span>Bột mì (g)</span><input type="number" min={0} value={t5.flourG} onChange={(e) => setT5((p) => ({ ...p, flourG: Math.max(0, Number(e.target.value)) }))} className="mt-1 w-full rounded-sm border border-[#543724]/20 bg-[#FFFDF8] px-3 py-2 font-mono text-sm" /></label>
              <label className="block text-xs"><span>Bơ lạt (g)</span><input type="number" min={0} value={t5.butterG} onChange={(e) => setT5((p) => ({ ...p, butterG: Math.max(0, Number(e.target.value)) }))} className="mt-1 w-full rounded-sm border border-[#543724]/20 bg-[#FFFDF8] px-3 py-2 font-mono text-sm" /></label>
              <label className="block text-xs"><span>Sữa tươi (ml)</span><input type="number" min={0} value={t5.milkMl} onChange={(e) => setT5((p) => ({ ...p, milkMl: Math.max(0, Number(e.target.value)) }))} className="mt-1 w-full rounded-sm border border-[#543724]/20 bg-[#FFFDF8] px-3 py-2 font-mono text-sm" /></label>
              <label className="block text-xs"><span>Đường / Men / Muối (g)</span><input type="number" min={0} value={t5.sugarG} onChange={(e) => setT5((p) => ({ ...p, sugarG: Math.max(0, Number(e.target.value)) }))} className="mt-1 w-full rounded-sm border border-[#543724]/20 bg-[#FFFDF8] px-3 py-2 font-mono text-sm" /></label>
            </div>
            <div className="space-y-3 rounded-sm border border-[#543724]/15 bg-[#F5EDE1]/70 p-5 lg:col-span-6">
              <div className="flex items-center justify-between text-xs uppercase tracking-wider text-[#543724]/60">
                <span>Định lượng sau quy đổi</span>
                <span className="font-mono font-semibold text-[#543724]">Hệ số ×{factor}</span>
              </div>
              <table className="w-full text-xs">
                <thead><tr className="border-b border-[#543724]/15 text-left text-[#543724]/60"><th className="py-1.5">Nguyên liệu</th><th className="py-1.5 text-right">Gốc</th><th className="py-1.5 text-right">Mẻ mới</th></tr></thead>
                <tbody>
                  {scaled.map((s, idx) => (
                    <tr key={s.name} className="border-b border-[#543724]/10">
                      <td className="py-1.5 font-medium">{s.name}</td>
                      <td className="py-1.5 text-right font-mono text-[#543724]/65">{base[idx].quantity} {s.unit}</td>
                      <td className="py-1.5 text-right font-mono font-semibold text-[#543724]">{s.quantity} {s.unit}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
              <CopyResetBar summaryText={summary} onReset={() => setT5({ fromYield: 12, toYield: 30, flourG: 500, butterG: 260, milkMl: 240, sugarG: 60, yeastG: 8, saltG: 10 })} />
            </div>
          </div>
        );
      }

      case 'bakers-percentage': {
        const totalFlour = Math.max(1, t6.breadFlourG + t6.wholeWheatG);
        const totalDough = totalFlour + t6.waterG + t6.starterG + t6.saltG;
        const rows = [
          { name: 'Bột mì làm bánh (Bread Flour)', g: t6.breadFlourG },
          { name: 'Bột nguyên cám (Whole Wheat)', g: t6.wholeWheatG },
          { name: 'Nước (Water)', g: t6.waterG },
          { name: 'Men cái (Levain)', g: t6.starterG },
          { name: 'Muối biển (Salt)', g: t6.saltG },
        ];
        const summary = `BAKERA Baker's % | Tổng bột ${totalFlour}g (100%) | Tổng khối bột ${totalDough}g | Nước ${((t6.waterG / totalFlour) * 100).toFixed(1)}%`;
        return (
          <div className="grid gap-6 lg:grid-cols-12">
            <div className="grid gap-3 sm:grid-cols-2 lg:col-span-6">
              {[
                ['Bột mì chính (g)', 'breadFlourG', t6.breadFlourG],
                ['Bột nguyên cám (g)', 'wholeWheatG', t6.wholeWheatG],
                ['Nước (g)', 'waterG', t6.waterG],
                ['Men cái / Levain (g)', 'starterG', t6.starterG],
                ['Muối (g)', 'saltG', t6.saltG],
              ].map(([label, key, val]) => (
                <label key={String(key)} className="block text-xs">
                  <span>{label}</span>
                  <input type="number" min={0} value={Number(val)} onChange={(e) => setT6((p) => ({ ...p, [key as string]: Math.max(0, Number(e.target.value)) }))} className="mt-1 w-full rounded-sm border border-[#543724]/20 bg-[#FFFDF8] px-3 py-2 font-mono text-sm" />
                </label>
              ))}
            </div>
            <div className="space-y-3 rounded-sm border border-[#543724]/15 bg-[#F5EDE1]/70 p-5 lg:col-span-6">
              <div className="flex justify-between text-xs text-[#543724]/70">
                <span>Tổng bột = 100%: <strong className="font-mono text-[#543724]">{totalFlour}g</strong></span>
                <span>Tổng khối bột: <strong className="font-mono text-[#543724]">{totalDough}g</strong></span>
              </div>
              <table className="w-full text-xs">
                <thead><tr className="border-b border-[#543724]/15 text-left"><th className="py-1.5">Thành phần</th><th className="py-1.5 text-right">Gam</th><th className="py-1.5 text-right">Baker’s %</th></tr></thead>
                <tbody>
                  {rows.map((r) => (
                    <tr key={r.name} className="border-b border-[#543724]/10">
                      <td className="py-1.5">{r.name}</td>
                      <td className="py-1.5 text-right font-mono">{r.g}g</td>
                      <td className="py-1.5 text-right font-mono font-semibold">{((r.g / totalFlour) * 100).toFixed(1)}%</td>
                    </tr>
                  ))}
                </tbody>
              </table>
              <CopyResetBar summaryText={summary} onReset={() => setT6({ breadFlourG: 800, wholeWheatG: 200, waterG: 720, starterG: 200, saltG: 22 })} />
            </div>
          </div>
        );
      }

      case 'dough-hydration': {
        const res = calculateDoughHydration(t7);
        const summary = `BAKERA Dough Hydration | Độ ẩm thực: ${res.hydrationPct}% | Tổng bột: ${res.totalFlourG}g | Tổng nước: ${res.totalWaterG}g`;
        return (
          <div className="grid gap-6 lg:grid-cols-12">
            <div className="grid gap-3 sm:grid-cols-2 lg:col-span-7">
              <label className="block text-xs"><span>Bột mì khô (g)</span><input type="number" min={1} value={t7.flourG} onChange={(e) => setT7((p) => ({ ...p, flourG: Math.max(1, Number(e.target.value)) }))} className="mt-1 w-full rounded-sm border border-[#543724]/20 bg-[#FFFDF8] px-3 py-2 font-mono text-sm" /></label>
              <label className="block text-xs"><span>Nước trực tiếp (g)</span><input type="number" min={0} value={t7.waterG} onChange={(e) => setT7((p) => ({ ...p, waterG: Math.max(0, Number(e.target.value)) }))} className="mt-1 w-full rounded-sm border border-[#543724]/20 bg-[#FFFDF8] px-3 py-2 font-mono text-sm" /></label>
              <label className="block text-xs"><span>Khối lượng men cái / Levain (g)</span><input type="number" min={0} value={t7.starterG} onChange={(e) => setT7((p) => ({ ...p, starterG: Math.max(0, Number(e.target.value)) }))} className="mt-1 w-full rounded-sm border border-[#543724]/20 bg-[#FFFDF8] px-3 py-2 font-mono text-sm" /></label>
              <label className="block text-xs"><span>Độ ẩm của men cái (%)</span><input type="number" min={50} max={150} value={t7.starterHydrationPct} onChange={(e) => setT7((p) => ({ ...p, starterHydrationPct: Math.max(50, Number(e.target.value)) }))} className="mt-1 w-full rounded-sm border border-[#543724]/20 bg-[#FFFDF8] px-3 py-2 font-mono text-sm" /></label>
            </div>
            <div className="space-y-3 rounded-sm border border-[#543724]/15 bg-[#F5EDE1]/70 p-5 lg:col-span-5">
              <div className="text-xs uppercase tracking-wider text-[#543724]/60">Độ ẩm thực (True Hydration)</div>
              <div className="font-mono text-3xl font-semibold text-[#543724]">{res.hydrationPct}%</div>
              <p className="text-xs text-[#543724]/75">
                Tổng bột (gồm men cái): <strong className="font-mono">{res.totalFlourG}g</strong> · Tổng nước: <strong className="font-mono">{res.totalWaterG}g</strong>
              </p>
              <p className="text-xs text-[#35483D]">
                {res.hydrationPct >= 75
                  ? 'Phân loại: Bột ẩm cao (Artisan Open-Crumb Sourdough / Ciabatta).'
                  : res.hydrationPct >= 65
                    ? 'Phân loại: Bột cân bằng (Country Loaf / Baguette).'
                    : 'Phân loại: Bột cứng dễ tạo hình (Bagel / Bánh mì vỏ giòn).'}
              </p>
              <CopyResetBar summaryText={summary} onReset={() => setT7({ flourG: 1000, waterG: 680, starterG: 200, starterHydrationPct: 100 })} />
            </div>
          </div>
        );
      }

      case 'cake-serving': {
        const areaPerPortion = t8.eventType === 'wedding' ? 12.5 : 22;
        let total = 0;
        const tiersBreakdown: Array<{ tier: number; size: number; portions: number }> = [];
        for (let i = 0; i < t8.tiers; i++) {
          const d = Math.max(12, t8.sizeCm - i * 4);
          const area = t8.shape === 'round' ? Math.PI * (d / 2) * (d / 2) : d * d;
          const p = Math.max(4, Math.round(area / areaPerPortion));
          total += p;
          tiersBreakdown.push({ tier: i + 1, size: d, portions: p });
        }
        const summary = `BAKERA Cake Servings | ${t8.tiers} tầng ${t8.shape} đáy ${t8.sizeCm}cm (${t8.eventType}) = ${total} khẩu phần`;
        return (
          <div className="grid gap-6 lg:grid-cols-12">
            <div className="grid gap-3 sm:grid-cols-2 lg:col-span-7">
              <label className="block text-xs"><span>Hình dáng</span><select value={t8.shape} onChange={(e) => setT8((p) => ({ ...p, shape: e.target.value as 'round' | 'square' }))} className="mt-1 w-full rounded-sm border border-[#543724]/20 bg-[#FFFDF8] px-3 py-2 text-sm"><option value="round">Tròn</option><option value="square">Vuông</option></select></label>
              <label className="block text-xs"><span>Loại tiệc</span><select value={t8.eventType} onChange={(e) => setT8((p) => ({ ...p, eventType: e.target.value as 'party' | 'wedding' }))} className="mt-1 w-full rounded-sm border border-[#543724]/20 bg-[#FFFDF8] px-3 py-2 text-sm"><option value="wedding">Tiệc cưới (2.5×5cm)</option><option value="party">Sinh nhật (4×5cm)</option></select></label>
              <label className="block text-xs"><span>Đường kính tầng đáy (cm)</span><input type="number" min={14} max={40} value={t8.sizeCm} onChange={(e) => setT8((p) => ({ ...p, sizeCm: Math.max(14, Number(e.target.value)) }))} className="mt-1 w-full rounded-sm border border-[#543724]/20 bg-[#FFFDF8] px-3 py-2 font-mono text-sm" /></label>
              <label className="block text-xs"><span>Số tầng (1-4)</span><input type="number" min={1} max={4} value={t8.tiers} onChange={(e) => setT8((p) => ({ ...p, tiers: Math.min(4, Math.max(1, Number(e.target.value))) }))} className="mt-1 w-full rounded-sm border border-[#543724]/20 bg-[#FFFDF8] px-3 py-2 font-mono text-sm" /></label>
            </div>
            <div className="space-y-3 rounded-sm border border-[#543724]/15 bg-[#F5EDE1]/70 p-5 lg:col-span-5">
              <div className="text-xs uppercase tracking-wider text-[#543724]/60">Tổng số khẩu phần ước tính</div>
              <div className="font-mono text-3xl font-semibold text-[#543724]">{total} phần</div>
              <div className="space-y-1 text-xs">
                {tiersBreakdown.map((tb) => (
                  <div key={tb.tier} className="flex justify-between">
                    <span>Tầng {tb.tier} ({tb.size} cm)</span>
                    <span className="font-mono font-medium">{tb.portions} phần</span>
                  </div>
                ))}
              </div>
              <CopyResetBar summaryText={summary} onReset={() => setT8({ shape: 'round', sizeCm: 20, tiers: 2, eventType: 'wedding' })} />
            </div>
          </div>
        );
      }

      case 'nutrition-estimator': {
        const totalKcal = t9.flourG * 3.64 + t9.butterG * 7.17 + t9.sugarG * 3.87 + t9.eggsPcs * 72 + t9.milkMl * 0.61;
        const totalCarbs = t9.flourG * 0.76 + t9.sugarG * 1.0 + t9.milkMl * 0.05;
        const totalProtein = t9.flourG * 0.1 + t9.eggsPcs * 6.3 + t9.milkMl * 0.032;
        const totalFat = t9.flourG * 0.01 + t9.butterG * 0.81 + t9.eggsPcs * 4.8 + t9.milkMl * 0.033;
        const srv = Math.max(1, t9.servings);
        const kcalPer = Math.round(totalKcal / srv);
        const summary = `BAKERA Nutrition Estimate (${srv} khẩu phần) | ${kcalPer} kcal/phần | Carbs ${(totalCarbs / srv).toFixed(1)}g | Protein ${(totalProtein / srv).toFixed(1)}g | Fat ${(totalFat / srv).toFixed(1)}g`;
        return (
          <div className="grid gap-6 lg:grid-cols-12">
            <div className="grid gap-3 sm:grid-cols-2 lg:col-span-7">
              {[
                ['Bột mì (g)', 'flourG', t9.flourG],
                ['Bơ lạt (g)', 'butterG', t9.butterG],
                ['Đường (g)', 'sugarG', t9.sugarG],
                ['Trứng gà (quả)', 'eggsPcs', t9.eggsPcs],
                ['Sữa tươi (ml)', 'milkMl', t9.milkMl],
                ['Số khẩu phần chia', 'servings', t9.servings],
              ].map(([label, key, val]) => (
                <label key={String(key)} className="block text-xs"><span>{label}</span><input type="number" min={0} value={Number(val)} onChange={(e) => setT9((p) => ({ ...p, [key as string]: Math.max(0, Number(e.target.value)) }))} className="mt-1 w-full rounded-sm border border-[#543724]/20 bg-[#FFFDF8] px-3 py-2 font-mono text-sm" /></label>
              ))}
            </div>
            <div className="space-y-3 rounded-sm border border-[#543724]/15 bg-[#F5EDE1]/70 p-5 lg:col-span-5">
              <div className="text-xs uppercase tracking-wider text-[#543724]/60">Ước tính mỗi khẩu phần (Tham khảo)</div>
              <div className="font-mono text-3xl font-semibold text-[#543724]">{kcalPer} kcal</div>
              <dl className="space-y-1.5 border-t border-[#543724]/15 pt-3 text-xs">
                <div className="flex justify-between"><span>Tinh bột (Carbs)</span><span className="font-mono">{(totalCarbs / srv).toFixed(1)} g</span></div>
                <div className="flex justify-between"><span>Chất đạm (Protein)</span><span className="font-mono">{(totalProtein / srv).toFixed(1)} g</span></div>
                <div className="flex justify-between"><span>Chất béo (Fat)</span><span className="font-mono">{(totalFat / srv).toFixed(1)} g</span></div>
              </dl>
              <CopyResetBar summaryText={summary} onReset={() => setT9({ flourG: 250, butterG: 120, sugarG: 110, eggsPcs: 3, milkMl: 120, servings: 8 })} />
            </div>
          </div>
        );
      }

      case 'oven-electricity': {
        const kwh = t10.ovenPowerKw * ((t10.preheatMins + t10.bakeMins * (t10.dutyCyclePct / 100)) / 60);
        const batchCost = Math.round(kwh * t10.kwhRateVnd);
        const unitCost = Math.round(batchCost / Math.max(1, t10.unitsPerBake));
        const summary = `BAKERA Oven Electricity | ${kwh.toFixed(2)} kWh/mẻ | Tổng tiền điện: ${formatVnd(batchCost, locale)} | Chi phí/bánh: ${formatVnd(unitCost, locale)}`;
        return (
          <div className="grid gap-6 lg:grid-cols-12">
            <div className="grid gap-3 sm:grid-cols-2 lg:col-span-7">
              {[
                ['Công suất lò (kW)', 'ovenPowerKw', t10.ovenPowerKw],
                ['Làm nóng lò (phút)', 'preheatMins', t10.preheatMins],
                ['Thời gian nướng (phút)', 'bakeMins', t10.bakeMins],
                ['Chu kỳ gia nhiệt thực (%)', 'dutyCyclePct', t10.dutyCyclePct],
                ['Đơn giá điện (₫/kWh)', 'kwhRateVnd', t10.kwhRateVnd],
                ['Số bánh mỗi mẻ', 'unitsPerBake', t10.unitsPerBake],
              ].map(([label, key, val]) => (
                <label key={String(key)} className="block text-xs"><span>{label}</span><input type="number" step="0.1" min={0} value={Number(val)} onChange={(e) => setT10((p) => ({ ...p, [key as string]: Math.max(0, Number(e.target.value)) }))} className="mt-1 w-full rounded-sm border border-[#543724]/20 bg-[#FFFDF8] px-3 py-2 font-mono text-sm" /></label>
              ))}
            </div>
            <div className="space-y-3 rounded-sm border border-[#543724]/15 bg-[#F5EDE1]/70 p-5 lg:col-span-5">
              <div className="text-xs uppercase tracking-wider text-[#543724]/60">Chi phí điện năng mỗi mẻ</div>
              <div className="font-mono text-3xl font-semibold text-[#543724]">{formatVnd(batchCost, locale)}</div>
              <dl className="space-y-1.5 border-t border-[#543724]/15 pt-3 text-xs">
                <div className="flex justify-between"><span>Điện năng tiêu thụ</span><span className="font-mono">{kwh.toFixed(2)} kWh</span></div>
                <div className="flex justify-between"><span>Phân bổ / sản phẩm</span><span className="font-mono font-semibold">{formatVnd(unitCost, locale)}</span></div>
              </dl>
              <CopyResetBar summaryText={summary} onReset={() => setT10({ ovenPowerKw: 6.5, preheatMins: 25, bakeMins: 40, dutyCyclePct: 68, kwhRateVnd: 3150, unitsPerBake: 24 })} />
            </div>
          </div>
        );
      }

      case 'labor-cost': {
        const baseLabor = t11.headBakerHours * t11.headBakerRateVnd + t11.assistantHours * t11.assistantRateVnd;
        const totalLabor = Math.round(baseLabor * (1 + t11.payrollTaxPct / 100));
        const perUnit = Math.round(totalLabor / Math.max(1, t11.batchUnits));
        const summary = `BAKERA Direct Labor | Tổng công mẻ: ${formatVnd(totalLabor, locale)} | Nhân công/sản phẩm: ${formatVnd(perUnit, locale)}`;
        return (
          <div className="grid gap-6 lg:grid-cols-12">
            <div className="grid gap-3 sm:grid-cols-2 lg:col-span-7">
              {[
                ['Giờ thợ chính', 'headBakerHours', t11.headBakerHours],
                ['Lương giờ thợ chính (₫)', 'headBakerRateVnd', t11.headBakerRateVnd],
                ['Giờ phụ bếp', 'assistantHours', t11.assistantHours],
                ['Lương giờ phụ bếp (₫)', 'assistantRateVnd', t11.assistantRateVnd],
                ['BHXH & phụ cấp (%)', 'payrollTaxPct', t11.payrollTaxPct],
                ['Sản lượng mẻ (cái)', 'batchUnits', t11.batchUnits],
              ].map(([label, key, val]) => (
                <label key={String(key)} className="block text-xs"><span>{label}</span><input type="number" step="0.1" min={0} value={Number(val)} onChange={(e) => setT11((p) => ({ ...p, [key as string]: Math.max(0, Number(e.target.value)) }))} className="mt-1 w-full rounded-sm border border-[#543724]/20 bg-[#FFFDF8] px-3 py-2 font-mono text-sm" /></label>
              ))}
            </div>
            <div className="space-y-3 rounded-sm border border-[#543724]/15 bg-[#F5EDE1]/70 p-5 lg:col-span-5">
              <div className="text-xs uppercase tracking-wider text-[#543724]/60">Nhân công / sản phẩm</div>
              <div className="font-mono text-3xl font-semibold text-[#543724]">{formatVnd(perUnit, locale)}</div>
              <p className="text-xs text-[#543724]/75">Tổng chi phí nhân công mẻ (gồm phụ cấp): <strong className="font-mono">{formatVnd(totalLabor, locale)}</strong></p>
              <CopyResetBar summaryText={summary} onReset={() => setT11({ headBakerHours: 1.5, headBakerRateVnd: 125000, assistantHours: 2.0, assistantRateVnd: 65000, payrollTaxPct: 15, batchUnits: 36 })} />
            </div>
          </div>
        );
      }

      case 'break-even': {
        const contribution = Math.max(1, t12.avgPriceVnd - t12.avgVariableCostVnd);
        const breakEvenUnits = Math.ceil(t12.fixedMonthlyVnd / contribution);
        const breakEvenRevenue = breakEvenUnits * t12.avgPriceVnd;
        const dailyUnits = Math.ceil(breakEvenUnits / 30);
        const summary = `BAKERA Break-Even | ${breakEvenUnits} sản phẩm/tháng (~${dailyUnits}/ngày) | Doanh thu hòa vốn: ${formatVnd(breakEvenRevenue, locale)}`;
        return (
          <div className="grid gap-6 lg:grid-cols-12">
            <div className="grid gap-3 sm:grid-cols-2 lg:col-span-7">
              <label className="block text-xs sm:col-span-2"><span>Định phí hàng tháng (Mặt bằng + Lương cố định + Khấu hao) (₫)</span><input type="number" min={0} value={t12.fixedMonthlyVnd} onChange={(e) => setT12((p) => ({ ...p, fixedMonthlyVnd: Math.max(0, Number(e.target.value)) }))} className="mt-1 w-full rounded-sm border border-[#543724]/20 bg-[#FFFDF8] px-3 py-2 font-mono text-sm" /></label>
              <label className="block text-xs"><span>Giá bán bình quân / sản phẩm (₫)</span><input type="number" min={1000} value={t12.avgPriceVnd} onChange={(e) => setT12((p) => ({ ...p, avgPriceVnd: Math.max(1000, Number(e.target.value)) }))} className="mt-1 w-full rounded-sm border border-[#543724]/20 bg-[#FFFDF8] px-3 py-2 font-mono text-sm" /></label>
              <label className="block text-xs"><span>Biến phí bình quân / sản phẩm (₫)</span><input type="number" min={0} value={t12.avgVariableCostVnd} onChange={(e) => setT12((p) => ({ ...p, avgVariableCostVnd: Math.max(0, Number(e.target.value)) }))} className="mt-1 w-full rounded-sm border border-[#543724]/20 bg-[#FFFDF8] px-3 py-2 font-mono text-sm" /></label>
            </div>
            <div className="space-y-3 rounded-sm border border-[#543724]/15 bg-[#F5EDE1]/70 p-5 lg:col-span-5">
              <div className="text-xs uppercase tracking-wider text-[#543724]/60">Doanh thu hòa vốn / tháng</div>
              <div className="font-mono text-2xl font-semibold text-[#543724]">{formatVnd(breakEvenRevenue, locale)}</div>
              <dl className="space-y-1.5 border-t border-[#543724]/15 pt-3 text-xs">
                <div className="flex justify-between"><span>Sản lượng hòa vốn / tháng</span><span className="font-mono font-semibold">{breakEvenUnits} sản phẩm</span></div>
                <div className="flex justify-between"><span>Mục tiêu tối thiểu / ngày</span><span className="font-mono font-semibold text-[#B98246]">{dailyUnits} sản phẩm/ngày</span></div>
                <div className="flex justify-between"><span>Số dư đảm phí / sản phẩm</span><span className="font-mono">{formatVnd(contribution, locale)}</span></div>
              </dl>
              <CopyResetBar summaryText={summary} onReset={() => setT12({ fixedMonthlyVnd: 48000000, avgPriceVnd: 65000, avgVariableCostVnd: 23000 })} />
            </div>
          </div>
        );
      }

      case 'production-capacity': {
        const unitsPerBatch = t13.decks * t13.traysPerDeck * t13.unitsPerTray;
        const batchesPerDay = Math.floor((t13.operatingHours * 60) / Math.max(10, t13.cycleMinutes));
        const dailyCapacity = unitsPerBatch * batchesPerDay;
        const summary = `BAKERA Production Capacity | ${unitsPerBatch} cái/mẻ × ${batchesPerDay} mẻ/ngày = ${dailyCapacity} sản phẩm/ngày`;
        return (
          <div className="grid gap-6 lg:grid-cols-12">
            <div className="grid gap-3 sm:grid-cols-2 lg:col-span-7">
              {[
                ['Số tầng lò', 'decks', t13.decks],
                ['Số khay mỗi tầng', 'traysPerDeck', t13.traysPerDeck],
                ['Số bánh mỗi khay', 'unitsPerTray', t13.unitsPerTray],
                ['Chu kỳ mỗi mẻ (phút, gồm hồi nhiệt)', 'cycleMinutes', t13.cycleMinutes],
                ['Giờ vận hành lò / ngày', 'operatingHours', t13.operatingHours],
              ].map(([label, key, val]) => (
                <label key={String(key)} className="block text-xs"><span>{label}</span><input type="number" min={1} value={Number(val)} onChange={(e) => setT13((p) => ({ ...p, [key as string]: Math.max(1, Number(e.target.value)) }))} className="mt-1 w-full rounded-sm border border-[#543724]/20 bg-[#FFFDF8] px-3 py-2 font-mono text-sm" /></label>
              ))}
            </div>
            <div className="space-y-3 rounded-sm border border-[#543724]/15 bg-[#F5EDE1]/70 p-5 lg:col-span-5">
              <div className="text-xs uppercase tracking-wider text-[#543724]/60">Công suất tối đa / ngày</div>
              <div className="font-mono text-3xl font-semibold text-[#543724]">{dailyCapacity.toLocaleString('vi-VN')} cái</div>
              <p className="text-xs text-[#543724]/75">
                Mỗi mẻ: <strong className="font-mono">{unitsPerBatch}</strong> cái · Số mẻ/ca: <strong className="font-mono">{batchesPerDay}</strong> mẻ
              </p>
              <CopyResetBar summaryText={summary} onReset={() => setT13({ decks: 3, traysPerDeck: 4, unitsPerTray: 12, cycleMinutes: 35, operatingHours: 8 })} />
            </div>
          </div>
        );
      }

      case 'product-label': {
        const expDate = new Date(new Date(t14.mfgDate || Date.now()).getTime() + t14.shelfLifeDays * 86400000)
          .toISOString()
          .slice(0, 10);
        const summary = `TEM NHÃN BAKERA | ${t14.productName} (${t14.netWeightG}g) | Thành phần: ${t14.ingredients} | Dị ứng: ${t14.allergens} | NSX: ${t14.mfgDate} | HSD: ${expDate} | Lô: ${t14.batchCode}`;
        return (
          <div className="grid gap-6 lg:grid-cols-12">
            <div className="grid gap-3 sm:grid-cols-2 lg:col-span-6">
              <label className="block text-xs sm:col-span-2"><span>Tên sản phẩm</span><input type="text" value={t14.productName} onChange={(e) => setT14((p) => ({ ...p, productName: e.target.value }))} className="mt-1 w-full rounded-sm border border-[#543724]/20 bg-[#FFFDF8] px-3 py-2 text-sm" /></label>
              <label className="block text-xs"><span>Khối lượng tịnh (g)</span><input type="number" min={1} value={t14.netWeightG} onChange={(e) => setT14((p) => ({ ...p, netWeightG: Number(e.target.value) }))} className="mt-1 w-full rounded-sm border border-[#543724]/20 bg-[#FFFDF8] px-3 py-2 font-mono text-sm" /></label>
              <label className="block text-xs"><span>Hạn sử dụng (ngày)</span><input type="number" min={1} value={t14.shelfLifeDays} onChange={(e) => setT14((p) => ({ ...p, shelfLifeDays: Math.max(1, Number(e.target.value)) }))} className="mt-1 w-full rounded-sm border border-[#543724]/20 bg-[#FFFDF8] px-3 py-2 font-mono text-sm" /></label>
              <label className="block text-xs sm:col-span-2"><span>Thành phần</span><textarea rows={2} value={t14.ingredients} onChange={(e) => setT14((p) => ({ ...p, ingredients: e.target.value }))} className="mt-1 w-full rounded-sm border border-[#543724]/20 bg-[#FFFDF8] px-3 py-2 text-xs" /></label>
              <label className="block text-xs sm:col-span-2"><span>Cảnh báo dị ứng</span><input type="text" value={t14.allergens} onChange={(e) => setT14((p) => ({ ...p, allergens: e.target.value }))} className="mt-1 w-full rounded-sm border border-[#543724]/20 bg-[#FFFDF8] px-3 py-2 text-xs" /></label>
            </div>
            <div className="space-y-4 lg:col-span-6">
              <div className="rounded-sm border-2 border-[#543724] bg-[#FFFDF8] p-5">
                <div className="flex items-start justify-between border-b border-[#543724]/20 pb-2">
                  <div>
                    <div className="font-serif text-lg font-semibold text-[#543724]">{t14.productName}</div>
                    <div className="font-mono text-[11px] text-[#543724]/70">LOT: {t14.batchCode} · KLT: {t14.netWeightG}g</div>
                  </div>
                  <QrCode className="h-9 w-9 text-[#543724]" />
                </div>
                <p className="mt-2.5 text-[11px] leading-relaxed text-[#543724]/85"><strong>Thành phần:</strong> {t14.ingredients}</p>
                <p className="mt-1.5 text-[11px] font-semibold text-[#9E3C26]">Cảnh báo dị ứng: {t14.allergens}</p>
                <p className="mt-1.5 text-[11px] text-[#543724]/80"><strong>Bảo quản:</strong> {t14.storage}</p>
                <div className="mt-3 flex justify-between border-t border-[#543724]/15 pt-2 font-mono text-[11px]">
                  <span>NSX: {t14.mfgDate}</span>
                  <span>HSD: {expDate}</span>
                </div>
              </div>
              <CopyResetBar
                summaryText={summary}
                onReset={() => setT14({ productName: 'Croissant Bơ Pháp AOP', netWeightG: 75, ingredients: 'Bột mì T55, bơ Pháp lên men AOP (28%), sữa tươi, đường mía, men tự nhiên, muối biển.', allergens: 'Gluten, Sữa (Dairy), Trứng', mfgDate: new Date().toISOString().slice(0, 10), shelfLifeDays: 2, storage: 'Bảo quản nơi khô thoáng, ngon nhất trong ngày hoặc làm nóng 170°C trong 3 phút.', batchCode: 'FP-2026-CRO-001' })}
              />
            </div>
          </div>
        );
      }

      case 'traceability-qr': {
        const url = `${window.location.origin}/passport/${encodeURIComponent(t15.passportCode)}`;
        const summary = `BAKERA Food Passport QR | Mã: ${t15.passportCode} | Sản phẩm: ${t15.productName} | Link: ${url}`;
        return (
          <div className="grid gap-6 lg:grid-cols-12">
            <div className="grid gap-3 lg:col-span-7">
              <label className="block text-xs"><span>Mã Food Passport (thử FP-SGL-261225-01 hoặc FP-MCI-261225-02)</span><input type="text" value={t15.passportCode} onChange={(e) => setT15((p) => ({ ...p, passportCode: e.target.value }))} className="mt-1 w-full rounded-sm border border-[#543724]/20 bg-[#FFFDF8] px-3 py-2 font-mono text-sm" /></label>
              <label className="block text-xs"><span>Tên sản phẩm</span><input type="text" value={t15.productName} onChange={(e) => setT15((p) => ({ ...p, productName: e.target.value }))} className="mt-1 w-full rounded-sm border border-[#543724]/20 bg-[#FFFDF8] px-3 py-2 text-sm" /></label>
              <label className="block text-xs"><span>Cơ sở sản xuất</span><input type="text" value={t15.bakeryName} onChange={(e) => setT15((p) => ({ ...p, bakeryName: e.target.value }))} className="mt-1 w-full rounded-sm border border-[#543724]/20 bg-[#FFFDF8] px-3 py-2 text-sm" /></label>
            </div>
            <div className="space-y-4 rounded-sm border border-[#543724]/15 bg-[#F5EDE1]/70 p-5 lg:col-span-5">
              <div className="flex items-center gap-4">
                <div className="flex h-24 w-24 shrink-0 items-center justify-center rounded-sm border border-[#543724]/30 bg-[#FFFDF8]">
                  <QrCode className="h-16 w-16 text-[#543724]" />
                </div>
                <div className="min-w-0 text-xs">
                  <div className="font-mono font-semibold text-[#543724]">{t15.passportCode}</div>
                  <div className="mt-1 font-medium text-[#543724]">{t15.productName}</div>
                  <div className="mt-1 truncate font-mono text-[11px] text-[#543724]/65">{url}</div>
                  <Link to={`/passport/${encodeURIComponent(t15.passportCode)}`} className="mt-2 inline-block text-xs font-semibold text-[#B98246] underline">
                    Mở trang Food Passport công khai →
                  </Link>
                </div>
              </div>
              <CopyResetBar summaryText={summary} onReset={() => setT15({ passportCode: 'FP-SGL-261225-01', productName: 'Croissant Bơ Pháp AOP 27 Lớp', bakeryName: 'Saigon Levain Atelier', batchDate: new Date().toISOString().slice(0, 10) })} />
            </div>
          </div>
        );
      }

      case 'ingredient-planner': {
        const items = [
          { name: 'Bột mì', gross: t16.plannedBatches * t16.flourPerBatchKg, stock: t16.flourStockKg },
          { name: 'Bơ lạt', gross: t16.plannedBatches * t16.butterPerBatchKg, stock: t16.butterStockKg },
          { name: 'Đường tinh luyện', gross: t16.plannedBatches * t16.sugarPerBatchKg, stock: t16.sugarStockKg },
        ].map((i) => ({ ...i, netOrder: Math.max(0, Number((i.gross - i.stock).toFixed(2))) }));
        const summary = `BAKERA MRP (${t16.plannedBatches} mẻ): ` + items.map((i) => `${i.name} cần mua ${i.netOrder}kg`).join(', ');
        return (
          <div className="grid gap-6 lg:grid-cols-12">
            <div className="grid gap-3 sm:grid-cols-2 lg:col-span-6">
              <label className="block text-xs sm:col-span-2"><span>Số mẻ sản xuất dự kiến</span><input type="number" min={1} value={t16.plannedBatches} onChange={(e) => setT16((p) => ({ ...p, plannedBatches: Math.max(1, Number(e.target.value)) }))} className="mt-1 w-full rounded-sm border border-[#543724]/20 bg-[#FFFDF8] px-3 py-2 font-mono text-sm" /></label>
              <label className="block text-xs"><span>Bột / mẻ (kg)</span><input type="number" step="0.1" value={t16.flourPerBatchKg} onChange={(e) => setT16((p) => ({ ...p, flourPerBatchKg: Math.max(0, Number(e.target.value)) }))} className="mt-1 w-full rounded-sm border border-[#543724]/20 bg-[#FFFDF8] px-3 py-2 font-mono text-sm" /></label>
              <label className="block text-xs"><span>Tồn kho bột (kg)</span><input type="number" step="0.1" value={t16.flourStockKg} onChange={(e) => setT16((p) => ({ ...p, flourStockKg: Math.max(0, Number(e.target.value)) }))} className="mt-1 w-full rounded-sm border border-[#543724]/20 bg-[#FFFDF8] px-3 py-2 font-mono text-sm" /></label>
              <label className="block text-xs"><span>Bơ / mẻ (kg)</span><input type="number" step="0.1" value={t16.butterPerBatchKg} onChange={(e) => setT16((p) => ({ ...p, butterPerBatchKg: Math.max(0, Number(e.target.value)) }))} className="mt-1 w-full rounded-sm border border-[#543724]/20 bg-[#FFFDF8] px-3 py-2 font-mono text-sm" /></label>
              <label className="block text-xs"><span>Tồn kho bơ (kg)</span><input type="number" step="0.1" value={t16.butterStockKg} onChange={(e) => setT16((p) => ({ ...p, butterStockKg: Math.max(0, Number(e.target.value)) }))} className="mt-1 w-full rounded-sm border border-[#543724]/20 bg-[#FFFDF8] px-3 py-2 font-mono text-sm" /></label>
            </div>
            <div className="space-y-3 rounded-sm border border-[#543724]/15 bg-[#F5EDE1]/70 p-5 lg:col-span-6">
              <div className="text-xs uppercase tracking-wider text-[#543724]/60">Bảng nhu cầu đặt mua (Net MRP)</div>
              <table className="w-full text-xs">
                <thead><tr className="border-b border-[#543724]/15 text-left"><th className="py-1.5">Nguyên liệu</th><th className="py-1.5 text-right">Cần dùng</th><th className="py-1.5 text-right">Tồn kho</th><th className="py-1.5 text-right">Cần đặt mua</th></tr></thead>
                <tbody>
                  {items.map((i) => (
                    <tr key={i.name} className="border-b border-[#543724]/10">
                      <td className="py-1.5 font-medium">{i.name}</td>
                      <td className="py-1.5 text-right font-mono">{i.gross.toFixed(1)} kg</td>
                      <td className="py-1.5 text-right font-mono">{i.stock.toFixed(1)} kg</td>
                      <td className="py-1.5 text-right font-mono font-semibold text-[#B98246]">{i.netOrder} kg</td>
                    </tr>
                  ))}
                </tbody>
              </table>
              <CopyResetBar summaryText={summary} onReset={() => setT16({ plannedBatches: 15, flourPerBatchKg: 2.5, butterPerBatchKg: 1.2, sugarPerBatchKg: 0.4, flourStockKg: 12, butterStockKg: 4, sugarStockKg: 3 })} />
            </div>
          </div>
        );
      }

      case 'delivery-fee': {
        const baseFee = estimateDeliveryFeeVnd(t17.distanceKm, t17.isFragileCake, t17.chilledRequired);
        const totalFee = baseFee + t17.extraStops * 15000;
        const summary = `BAKERA Delivery Fee | ${t17.distanceKm} km | Bánh dễ vỡ: ${t17.isFragileCake ? 'Có' : 'Không'} | Giao lạnh: ${t17.chilledRequired ? 'Có' : 'Không'} | Tổng phí: ${formatVnd(totalFee, locale)}`;
        return (
          <div className="grid gap-6 lg:grid-cols-12">
            <div className="space-y-3 lg:col-span-7">
              <label className="block text-xs"><span>Quãng đường giao hàng (km)</span><input type="number" step="0.5" min={0.5} value={t17.distanceKm} onChange={(e) => setT17((p) => ({ ...p, distanceKm: Math.max(0.5, Number(e.target.value)) }))} className="mt-1 w-full rounded-sm border border-[#543724]/20 bg-[#FFFDF8] px-3 py-2 font-mono text-sm" /></label>
              <label className="block text-xs"><span>Điểm dừng phụ</span><input type="number" min={0} max={10} value={t17.extraStops} onChange={(e) => setT17((p) => ({ ...p, extraStops: Math.max(0, Number(e.target.value)) }))} className="mt-1 w-full rounded-sm border border-[#543724]/20 bg-[#FFFDF8] px-3 py-2 font-mono text-sm" /></label>
              <div className="flex flex-wrap gap-4 pt-1 text-xs">
                <label className="inline-flex items-center gap-2"><input type="checkbox" checked={t17.isFragileCake} onChange={(e) => setT17((p) => ({ ...p, isFragileCake: e.target.checked }))} /> Bánh kem / nhiều tầng dễ vỡ (+25.000₫)</label>
                <label className="inline-flex items-center gap-2"><input type="checkbox" checked={t17.chilledRequired} onChange={(e) => setT17((p) => ({ ...p, chilledRequired: e.target.checked }))} /> Xe giữ lạnh 2–8°C (+18.000₫)</label>
              </div>
            </div>
            <div className="space-y-3 rounded-sm border border-[#543724]/15 bg-[#F5EDE1]/70 p-5 lg:col-span-5">
              <div className="text-xs uppercase tracking-wider text-[#543724]/60">Phí giao bánh dự kiến</div>
              <div className="font-mono text-3xl font-semibold text-[#543724]">{formatVnd(totalFee, locale)}</div>
              <p className="text-xs text-[#543724]/75">Phí cơ bản 3 km đầu: 22.000₫ · Mỗi km tiếp theo: 6.500₫/km</p>
              <CopyResetBar summaryText={summary} onReset={() => setT17({ distanceKm: 6.5, isFragileCake: true, chilledRequired: true, extraStops: 0 })} />
            </div>
          </div>
        );
      }

      case 'production-schedule': {
        const [hh, mm] = t18.dispatchTime.split(':').map(Number);
        const dispatchTotalMins = (hh || 8) * 60 + (mm || 0);
        const fmt = (mins: number) => {
          const m = ((mins % 1440) + 1440) % 1440;
          return `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`;
        };
        const packStart = dispatchTotalMins - t18.packBufferMins;
        const decorStart = packStart - t18.coolAndDecorMins;
        const bakeStart = decorStart - t18.bakeMins;
        const proofStart = bakeStart - t18.proofMins;
        const mixStart = proofStart - t18.mixMins;
        const timeline = [
          { step: '1. Nhào & trộn bột', time: fmt(mixStart) },
          { step: '2. Ủ bột / lên men', time: fmt(proofStart) },
          { step: '3. Nướng lò', time: fmt(bakeStart) },
          { step: '4. Làm nguội & trang trí', time: fmt(decorStart) },
          { step: '5. QC & đóng hộp', time: fmt(packStart) },
          { step: '6. Xuất xưởng / Giao khách', time: fmt(dispatchTotalMins) },
        ];
        const summary = `BAKERA Schedule (Giao ${t18.dispatchTime}): ` + timeline.map((x) => `${x.time} ${x.step}`).join(' -> ');
        return (
          <div className="grid gap-6 lg:grid-cols-12">
            <div className="grid gap-3 sm:grid-cols-2 lg:col-span-6">
              <label className="block text-xs sm:col-span-2"><span>Giờ cần giao hàng</span><input type="time" value={t18.dispatchTime} onChange={(e) => setT18((p) => ({ ...p, dispatchTime: e.target.value }))} className="mt-1 w-full rounded-sm border border-[#543724]/20 bg-[#FFFDF8] px-3 py-2 font-mono text-sm" /></label>
              {[
                ['Nhào bột (phút)', 'mixMins', t18.mixMins],
                ['Ủ bột (phút)', 'proofMins', t18.proofMins],
                ['Nướng lò (phút)', 'bakeMins', t18.bakeMins],
                ['Nguội & trang trí (phút)', 'coolAndDecorMins', t18.coolAndDecorMins],
              ].map(([label, key, val]) => (
                <label key={String(key)} className="block text-xs"><span>{label}</span><input type="number" min={5} value={Number(val)} onChange={(e) => setT18((p) => ({ ...p, [key as string]: Math.max(5, Number(e.target.value)) }))} className="mt-1 w-full rounded-sm border border-[#543724]/20 bg-[#FFFDF8] px-3 py-2 font-mono text-sm" /></label>
              ))}
            </div>
            <div className="space-y-3 rounded-sm border border-[#543724]/15 bg-[#F5EDE1]/70 p-5 lg:col-span-6">
              <div className="text-xs uppercase tracking-wider text-[#543724]/60">Lịch sản xuất tính ngược</div>
              <div className="space-y-2 text-xs">
                {timeline.map((item) => (
                  <div key={item.step} className="flex items-center justify-between border-b border-[#543724]/10 pb-1.5">
                    <span className="font-medium text-[#543724]">{item.step}</span>
                    <span className="font-mono font-semibold text-[#B98246]">{item.time}</span>
                  </div>
                ))}
              </div>
              <CopyResetBar summaryText={summary} onReset={() => setT18({ dispatchTime: '08:00', mixMins: 25, proofMins: 150, bakeMins: 35, coolAndDecorMins: 60, packBufferMins: 30 })} />
            </div>
          </div>
        );
      }

      case 'startup-cost': {
        const capex = t19.leaseDepositVnd + t19.fitoutVnd + t19.ovensMixersVnd + t19.chillersPosVnd + t19.initialIngredientsVnd;
        const workingCapital = t19.workingCapitalMonths * t19.monthlyFixedBurnVnd;
        const total = capex + workingCapital;
        const summary = `BAKERA Startup Capital | CAPEX: ${formatVnd(capex, locale)} | Vốn lưu động (${t19.workingCapitalMonths} tháng): ${formatVnd(workingCapital, locale)} | Tổng vốn: ${formatVnd(total, locale)}`;
        return (
          <div className="grid gap-6 lg:grid-cols-12">
            <div className="grid gap-3 sm:grid-cols-2 lg:col-span-7">
              {[
                ['Cọc thuê mặt bằng (₫)', 'leaseDepositVnd', t19.leaseDepositVnd],
                ['Sửa chữa & nội thất (₫)', 'fitoutVnd', t19.fitoutVnd],
                ['Lò nướng, máy trộn, tủ ủ (₫)', 'ovensMixersVnd', t19.ovensMixersVnd],
                ['Tủ bánh, tủ đông, POS (₫)', 'chillersPosVnd', t19.chillersPosVnd],
                ['Nguyên liệu & bao bì đầu kỳ (₫)', 'initialIngredientsVnd', t19.initialIngredientsVnd],
                ['Số tháng dự phòng vận hành', 'workingCapitalMonths', t19.workingCapitalMonths],
              ].map(([label, key, val]) => (
                <label key={String(key)} className="block text-xs"><span>{label}</span><input type="number" min={0} value={Number(val)} onChange={(e) => setT19((p) => ({ ...p, [key as string]: Math.max(0, Number(e.target.value)) }))} className="mt-1 w-full rounded-sm border border-[#543724]/20 bg-[#FFFDF8] px-3 py-2 font-mono text-sm" /></label>
              ))}
            </div>
            <div className="space-y-3 rounded-sm border border-[#543724]/15 bg-[#F5EDE1]/70 p-5 lg:col-span-5">
              <div className="text-xs uppercase tracking-wider text-[#543724]/60">Tổng dự toán vốn mở tiệm</div>
              <div className="font-mono text-2xl font-semibold text-[#543724]">{formatVnd(total, locale)}</div>
              <dl className="space-y-1.5 border-t border-[#543724]/15 pt-3 text-xs">
                <div className="flex justify-between"><span>Đầu tư ban đầu (CAPEX)</span><span className="font-mono">{formatVnd(capex, locale)}</span></div>
                <div className="flex justify-between"><span>Vốn lưu động ({t19.workingCapitalMonths} tháng)</span><span className="font-mono">{formatVnd(workingCapital, locale)}</span></div>
              </dl>
              <CopyResetBar summaryText={summary} onReset={() => setT19({ leaseDepositVnd: 120000000, fitoutVnd: 240000000, ovensMixersVnd: 280000000, chillersPosVnd: 95000000, initialIngredientsVnd: 45000000, workingCapitalMonths: 4, monthlyFixedBurnVnd: 55000000 })} />
            </div>
          </div>
        );
      }

      case 'business-plan': {
        const monthlyRevenue = t20.dailyOrders * t20.avgTicketVnd * t20.operatingDays;
        const cogs = Math.round(monthlyRevenue * (t20.cogsPct / 100));
        const grossProfit = monthlyRevenue - cogs;
        const opex = t20.laborVnd + t20.rentVnd + t20.marketingUtilitiesVnd;
        const ebitda = grossProfit - opex;
        const marginPct = monthlyRevenue > 0 ? Number(((ebitda / monthlyRevenue) * 100).toFixed(1)) : 0;
        const paybackMonths = ebitda > 0 ? Number((t20.initialInvestmentVnd / ebitda).toFixed(1)) : null;
        const summary = `BAKERA Business Plan | Doanh thu/tháng: ${formatVnd(monthlyRevenue, locale)} | EBITDA: ${formatVnd(ebitda, locale)} (${marginPct}%) | Hoàn vốn: ${paybackMonths ? `${paybackMonths} tháng` : 'Chưa hòa vốn'}`;
        return (
          <div className="grid gap-6 lg:grid-cols-12">
            <div className="grid gap-3 sm:grid-cols-2 lg:col-span-7">
              {[
                ['Số đơn bình quân / ngày', 'dailyOrders', t20.dailyOrders],
                ['Giá trị đơn bình quân (₫)', 'avgTicketVnd', t20.avgTicketVnd],
                ['Số ngày mở cửa / tháng', 'operatingDays', t20.operatingDays],
                ['Tỷ lệ giá vốn COGS (%)', 'cogsPct', t20.cogsPct],
                ['Tổng lương nhân sự / tháng (₫)', 'laborVnd', t20.laborVnd],
                ['Thuê mặt bằng / tháng (₫)', 'rentVnd', t20.rentVnd],
              ].map(([label, key, val]) => (
                <label key={String(key)} className="block text-xs"><span>{label}</span><input type="number" min={0} value={Number(val)} onChange={(e) => setT20((p) => ({ ...p, [key as string]: Math.max(0, Number(e.target.value)) }))} className="mt-1 w-full rounded-sm border border-[#543724]/20 bg-[#FFFDF8] px-3 py-2 font-mono text-sm" /></label>
              ))}
            </div>
            <div className="space-y-3 rounded-sm border border-[#543724]/15 bg-[#F5EDE1]/70 p-5 lg:col-span-5">
              <div className="text-xs uppercase tracking-wider text-[#543724]/60">Lợi nhuận hoạt động dự kiến / tháng</div>
              <div className={`font-mono text-2xl font-semibold ${ebitda >= 0 ? 'text-[#35483D]' : 'text-[#9E3C26]'}`}>
                {formatVnd(ebitda, locale)}
              </div>
              <dl className="space-y-1.5 border-t border-[#543724]/15 pt-3 text-xs">
                <div className="flex justify-between"><span>Doanh thu tháng</span><span className="font-mono">{formatVnd(monthlyRevenue, locale)}</span></div>
                <div className="flex justify-between"><span>Giá vốn ({t20.cogsPct}%)</span><span className="font-mono">{formatVnd(cogs, locale)}</span></div>
                <div className="flex justify-between"><span>Chi phí vận hành (OPEX)</span><span className="font-mono">{formatVnd(opex, locale)}</span></div>
                <div className="flex justify-between"><span>Biên lợi nhuận ròng</span><span className="font-mono font-semibold">{marginPct}%</span></div>
                <div className="flex justify-between"><span>Thời gian hoàn vốn dự kiến</span><span className="font-mono font-semibold text-[#B98246]">{paybackMonths ? `${paybackMonths} tháng` : 'Âm dòng tiền'}</span></div>
              </dl>
              <CopyResetBar summaryText={summary} onReset={() => setT20({ dailyOrders: 85, avgTicketVnd: 115000, operatingDays: 28, cogsPct: 36, laborVnd: 42000000, rentVnd: 32000000, marketingUtilitiesVnd: 18000000, initialInvestmentVnd: 950000000 })} />
            </div>
          </div>
        );
      }
      default:
        return <ExtendedToolsWorkspace toolId={tool.id} />;
    }
  };

  const toolTitle = locale === 'vi' ? tool.nameVi : locale === 'es' ? tool.nameEs : tool.nameEn;
  const toolDesc = locale === 'vi' ? tool.descriptionVi : locale === 'es' ? tool.descriptionEs : tool.descriptionEn;

  return (
    <div className="rounded-sm border border-[#543724]/15 bg-[#FFFDF8] p-6">
      <div className="mb-5 flex flex-wrap items-start justify-between gap-4 border-b border-[#543724]/10 pb-4">
        <div>
          <div className="font-mono text-xs uppercase tracking-wider text-[#B98246]">
            Công cụ #{String(tool.number).padStart(2, '0')} / 40 · {tool.category}
          </div>
          <h2 className="mt-1 font-serif text-2xl font-medium text-[#543724]">{toolTitle}</h2>
          <p className="mt-1 text-sm text-[#543724]/75">{toolDesc}</p>
        </div>
      </div>

      {renderBody()}

      <div className="mt-6 border-t border-[#543724]/10 pt-4 text-xs text-[#543724]/70">
        <strong>Lưu ý giới hạn tính toán:</strong> {tool.limitationNote}
      </div>
    </div>
  );
}

export const ToolsPage: React.FC = () => {
  const { slug } = useParams<{ slug?: string }>();
  const navigate = useNavigate();
  const { locale, t } = useApp();
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState<string>('all');

  const activeTool = useMemo(
    () => FORTY_BAKERY_TOOLS.find((tool) => tool.slug === slug) ?? FORTY_BAKERY_TOOLS[0],
    [slug],
  );

  const filteredTools = useMemo(() => {
    const q = search.trim().toLowerCase();
    return FORTY_BAKERY_TOOLS.filter((tool) => {
      if (category !== 'all' && tool.category !== category) return false;
      if (!q) return true;
      return (
        tool.nameVi.toLowerCase().includes(q) ||
        tool.nameEn.toLowerCase().includes(q) ||
        tool.nameEs.toLowerCase().includes(q) ||
        tool.descriptionVi.toLowerCase().includes(q)
      );
    });
  }, [search, category]);

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4 border-b border-[#543724]/15 pb-6">
        <div>
          <div className="inline-flex items-center gap-2 text-xs font-medium uppercase tracking-widest text-[#B98246]">
            <Calculator className="h-4 w-4" /> BAKERA Free Industry Suite (40 Tools)
          </div>
          <h1 className="mt-2 font-serif text-3xl font-medium text-[#543724] sm:text-4xl">{t.toolsTitle}</h1>
          <p className="mt-2 max-w-2xl text-sm text-[#543724]/75">
            Bộ 40 công cụ tính toán miễn phí cho nghệ nhân làm bánh, tiệm bánh thủ công và nhà máy — công thức minh bạch, hỗ trợ sao chép báo cáo nhanh.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-[#543724]/45" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Tìm nhanh trong 40 công cụ..."
              className="w-60 rounded-sm border border-[#543724]/20 bg-[#FFFDF8] py-2 pl-9 pr-3 text-sm text-[#543724]"
            />
          </div>
        </div>
      </div>

      {/* Category tabs */}
      <div className="mb-6 flex flex-wrap gap-2 border-b border-[#543724]/10 pb-3 text-xs">
        {[
          ['all', 'Tất cả (40)'],
          ['costing', 'Giá vốn & Lợi nhuận'],
          ['baking', 'Công thức & Làm bánh'],
          ['operations', 'Vận hành & Lịch lò'],
          ['compliance', 'Tem nhãn & QR'],
          ['planning', 'Mở tiệm & Kinh doanh'],
        ].map(([id, label]) => (
          <button
            key={id}
            type="button"
            onClick={() => setCategory(id)}
            className={`rounded-sm px-3 py-1.5 font-medium transition cursor-pointer ${
              category === id ? 'bg-[#543724] text-[#FFFDF8]' : 'text-[#543724]/75 hover:bg-[#F5EDE1]'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Selector sidebar */}
        <aside className="max-h-[720px] space-y-1.5 overflow-y-auto pr-1 lg:col-span-4">
          {filteredTools.map((tool) => {
            const isSelected = tool.slug === activeTool.slug;
            return (
              <button
                key={tool.id}
                type="button"
                onClick={() => navigate(`/tools/${tool.slug}`)}
                className={`block w-full rounded-sm border px-3.5 py-2.5 text-left transition cursor-pointer ${
                  isSelected
                    ? 'border-[#543724] bg-[#543724] text-[#FFFDF8]'
                    : 'border-[#543724]/15 bg-[#FFFDF8] text-[#543724] hover:border-[#B98246]'
                }`}
              >
                <div className="flex items-center justify-between text-[11px] opacity-75">
                  <span className="font-mono">#{String(tool.number).padStart(2, '0')}</span>
                  <span className="uppercase">{tool.category}</span>
                </div>
                <div className="mt-0.5 text-sm font-medium">
                  {locale === 'vi' ? tool.nameVi : locale === 'es' ? tool.nameEs : tool.nameEn}
                </div>
              </button>
            );
          })}
        </aside>

        {/* Active interactive calculator */}
        <section className="lg:col-span-8">
          <ToolWorkspace tool={activeTool} />
        </section>
      </div>
    </div>
  );
};
