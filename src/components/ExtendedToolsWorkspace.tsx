import React, { useState } from 'react';
import { Copy, RotateCcw } from 'lucide-react';
import { useApp } from '../context/AppContext.tsx';
import { formatVnd } from '../domain/i18n.ts';
import {
  calculateContributionMargin,
  calculateDiscountImpact,
  calculateGrossMargin,
  calculateIngredientWaste,
  calculateInventoryReorder,
  calculateInvestmentPayback,
  calculateMarketplaceCommission,
  calculateMarkupPrice,
  calculateRecipeYield,
  calculateWholesalePricing,
} from '../domain/toolsEngine.ts';

function QuickActions({ summaryText, onReset }: { summaryText: string; onReset: () => void }) {
  const { showToast, t } = useApp();
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(summaryText);
      showToast('Đã sao chép kết quả tính toán.', 'success');
    } catch {
      showToast('Không thể sao chép tự động.', 'info');
    }
  };
  return (
    <div className="flex flex-wrap items-center gap-2 pt-2">
      <button type="button" onClick={copy} className="inline-flex items-center gap-1.5 rounded-sm bg-[#543724] px-3.5 py-2 text-xs font-medium text-[#FFFDF8] hover:bg-[#3d281a] cursor-pointer">
        <Copy className="h-3.5 w-3.5" /> {t.exportSummary}
      </button>
      <button type="button" onClick={onReset} className="inline-flex items-center gap-1.5 rounded-sm border border-[#543724]/25 px-3.5 py-2 text-xs font-medium text-[#543724] hover:bg-[#F5EDE1] cursor-pointer">
        <RotateCcw className="h-3.5 w-3.5" /> {t.reset}
      </button>
    </div>
  );
}

export const ExtendedToolsWorkspace: React.FC<{ toolId: string }> = ({ toolId }) => {
  const { locale } = useApp();

  const [t21, setT21] = useState({ rawG: 1200, bakedG: 1020 });
  const [t22, setT22] = useState({ monthlySpendVnd: 85000000, wastePct: 6.5 });
  const [t23, setT23] = useState({ sellingPriceVnd: 75000, cogsVnd: 27000 });
  const [t24, setT24] = useState({ priceVnd: 85000, variableCostVnd: 31000, channelFeePct: 12 });
  const [t25, setT25] = useState({ costVnd: 32000, markupPct: 150 });
  const [t26, setT26] = useState({ currentMarginPct: 58, discountPct: 15 });
  const [t27, setT27] = useState({ unitCostVnd: 22000, targetMarginPct: 38, moq: 60 });
  const [t28, setT28] = useState({ menuPriceVnd: 85000, commissionPct: 22, paymentFeePct: 2 });
  const [t29, setT29] = useState({ openingCashVnd: 240000000, monthlyInflowVnd: 310000000, monthlyOutflowVnd: 265000000 });
  const [t30, setT30] = useState({ targetProfitVnd: 45000000, fixedCostsVnd: 68000000, avgContributionVnd: 42000, operatingDays: 28 });
  const [t31, setT31] = useState({ orderQty: 240, unitsPerTray: 12, traysPerBake: 6, minutesPerBake: 32 });
  const [t32, setT32] = useState({ actualBakeHours: 6.4, scheduledHours: 8 });
  const [t33, setT33] = useState({ dailyUsageKg: 18, leadTimeDays: 3, safetyDays: 2 });
  const [t34, setT34] = useState({ neededKg: 62, packSizeKg: 25, packPriceVnd: 685000 });
  const [t35, setT35] = useState({ boxVnd: 16500, boardVnd: 6000, ribbonStickerVnd: 3500, cutleryCandleVnd: 4500, thermalBagVnd: 8500 });
  const [t36, setT36] = useState({ cakeTotalVnd: 1450000, depositPct: 40, deliveryFeeVnd: 55000 });
  const [t37, setT37] = useState({ guests: 120, piecesPerGuest: 2.5, unitPriceVnd: 38000, centerpieceVnd: 1850000 });
  const [t38, setT38] = useState({ dailyOrders: 140, monthlyRevenueVnd: 360000000, avgStaffSalaryVnd: 10500000 });
  const [t39, setT39] = useState({ monthlyUnits: 620, priceVnd: 68000, cogsVnd: 24500 });
  const [t40, setT40] = useState({ investmentVnd: 180000000, monthlyNetProfitVnd: 22500000 });

  switch (toolId) {
    case 'recipe-yield': {
      const r = calculateRecipeYield(t21.rawG, t21.bakedG);
      const summary = `Yield: ${r.yieldPct}% | Baking loss: ${r.lossPct}% (${r.lossGrams}g)`;
      return (
        <div className="grid gap-6 lg:grid-cols-12">
          <div className="grid gap-3 sm:grid-cols-2 lg:col-span-7">
            <label className="block text-xs"><span>Khối lượng bột sống (g)</span><input type="number" min={1} value={t21.rawG} onChange={(e) => setT21((p) => ({ ...p, rawG: Math.max(1, Number(e.target.value)) }))} className="mt-1 w-full rounded-sm border border-[#543724]/20 bg-[#FFFDF8] px-3 py-2 font-mono text-sm" /></label>
            <label className="block text-xs"><span>Khối lượng sau nướng (g)</span><input type="number" min={0} value={t21.bakedG} onChange={(e) => setT21((p) => ({ ...p, bakedG: Math.max(0, Number(e.target.value)) }))} className="mt-1 w-full rounded-sm border border-[#543724]/20 bg-[#FFFDF8] px-3 py-2 font-mono text-sm" /></label>
          </div>
          <div className="space-y-3 rounded-sm border border-[#543724]/15 bg-[#F5EDE1]/70 p-5 lg:col-span-5">
            <div className="text-xs uppercase text-[#543724]/60">Tỷ lệ thu hồi (Yield %)</div>
            <div className="font-mono text-3xl font-semibold text-[#543724]">{r.yieldPct}%</div>
            <div className="text-xs text-[#543724]/80">Hao hụt nướng/cắt: <strong className="font-mono">{r.lossPct}% ({r.lossGrams}g)</strong></div>
            <QuickActions summaryText={summary} onReset={() => setT21({ rawG: 1200, bakedG: 1020 })} />
          </div>
        </div>
      );
    }

    case 'ingredient-waste': {
      const r = calculateIngredientWaste(t22.monthlySpendVnd, t22.wastePct);
      const summary = `Thiệt hại hao hụt/tháng: ${formatVnd(r.monthlyLossVnd, locale)} | Cả năm: ${formatVnd(r.annualLossVnd, locale)}`;
      return (
        <div className="grid gap-6 lg:grid-cols-12">
          <div className="grid gap-3 sm:grid-cols-2 lg:col-span-7">
            <label className="block text-xs"><span>Chi phí nguyên liệu / tháng (₫)</span><input type="number" step={1000000} value={t22.monthlySpendVnd} onChange={(e) => setT22((p) => ({ ...p, monthlySpendVnd: Math.max(0, Number(e.target.value)) }))} className="mt-1 w-full rounded-sm border border-[#543724]/20 bg-[#FFFDF8] px-3 py-2 font-mono text-sm" /></label>
            <label className="block text-xs"><span>Tỷ lệ hao hụt (%)</span><input type="number" step={0.5} value={t22.wastePct} onChange={(e) => setT22((p) => ({ ...p, wastePct: Math.max(0, Number(e.target.value)) }))} className="mt-1 w-full rounded-sm border border-[#543724]/20 bg-[#FFFDF8] px-3 py-2 font-mono text-sm" /></label>
          </div>
          <div className="space-y-3 rounded-sm border border-[#543724]/15 bg-[#F5EDE1]/70 p-5 lg:col-span-5">
            <div className="text-xs uppercase text-[#543724]/60">Chi phí hao hụt / tháng</div>
            <div className="font-mono text-2xl font-semibold text-[#9E3C26]">{formatVnd(r.monthlyLossVnd, locale)}</div>
            <div className="text-xs">Tổn thất cả năm: <strong className="font-mono">{formatVnd(r.annualLossVnd, locale)}</strong> · Hệ số đội giá: <strong className="font-mono">×{r.effectiveMultiplier}</strong></div>
            <QuickActions summaryText={summary} onReset={() => setT22({ monthlySpendVnd: 85000000, wastePct: 6.5 })} />
          </div>
        </div>
      );
    }

    case 'gross-margin': {
      const r = calculateGrossMargin(t23.sellingPriceVnd, t23.cogsVnd);
      const summary = `Gross Margin: ${r.grossMarginPct}% | Gross Profit: ${formatVnd(r.grossProfitVnd, locale)} | Markup: ${r.markupPct}%`;
      return (
        <div className="grid gap-6 lg:grid-cols-12">
          <div className="grid gap-3 sm:grid-cols-2 lg:col-span-7">
            <label className="block text-xs"><span>Giá bán ròng (₫)</span><input type="number" value={t23.sellingPriceVnd} onChange={(e) => setT23((p) => ({ ...p, sellingPriceVnd: Math.max(1, Number(e.target.value)) }))} className="mt-1 w-full rounded-sm border border-[#543724]/20 bg-[#FFFDF8] px-3 py-2 font-mono text-sm" /></label>
            <label className="block text-xs"><span>Giá vốn COGS (₫)</span><input type="number" value={t23.cogsVnd} onChange={(e) => setT23((p) => ({ ...p, cogsVnd: Math.max(0, Number(e.target.value)) }))} className="mt-1 w-full rounded-sm border border-[#543724]/20 bg-[#FFFDF8] px-3 py-2 font-mono text-sm" /></label>
          </div>
          <div className="space-y-3 rounded-sm border border-[#543724]/15 bg-[#F5EDE1]/70 p-5 lg:col-span-5">
            <div className="text-xs uppercase text-[#543724]/60">Biên lợi nhuận gộp</div>
            <div className="font-mono text-3xl font-semibold text-[#35483D]">{r.grossMarginPct}%</div>
            <div className="text-xs">Lãi gộp/sp: <strong className="font-mono">{formatVnd(r.grossProfitVnd, locale)}</strong> · Markup: <strong className="font-mono">{r.markupPct}%</strong></div>
            <QuickActions summaryText={summary} onReset={() => setT23({ sellingPriceVnd: 75000, cogsVnd: 27000 })} />
          </div>
        </div>
      );
    }

    case 'contribution-margin': {
      const r = calculateContributionMargin(t24.priceVnd, t24.variableCostVnd, t24.channelFeePct);
      const summary = `Số dư đảm phí: ${formatVnd(r.contributionVnd, locale)} (${r.ratioPct}%)`;
      return (
        <div className="grid gap-6 lg:grid-cols-12">
          <div className="grid gap-3 sm:grid-cols-3 lg:col-span-7">
            <label className="block text-xs"><span>Giá bán (₫)</span><input type="number" value={t24.priceVnd} onChange={(e) => setT24((p) => ({ ...p, priceVnd: Math.max(0, Number(e.target.value)) }))} className="mt-1 w-full rounded-sm border border-[#543724]/20 bg-[#FFFDF8] px-3 py-2 font-mono text-sm" /></label>
            <label className="block text-xs"><span>Biến phí (₫)</span><input type="number" value={t24.variableCostVnd} onChange={(e) => setT24((p) => ({ ...p, variableCostVnd: Math.max(0, Number(e.target.value)) }))} className="mt-1 w-full rounded-sm border border-[#543724]/20 bg-[#FFFDF8] px-3 py-2 font-mono text-sm" /></label>
            <label className="block text-xs"><span>Phí kênh (%)</span><input type="number" value={t24.channelFeePct} onChange={(e) => setT24((p) => ({ ...p, channelFeePct: Math.max(0, Number(e.target.value)) }))} className="mt-1 w-full rounded-sm border border-[#543724]/20 bg-[#FFFDF8] px-3 py-2 font-mono text-sm" /></label>
          </div>
          <div className="space-y-3 rounded-sm border border-[#543724]/15 bg-[#F5EDE1]/70 p-5 lg:col-span-5">
            <div className="text-xs uppercase text-[#543724]/60">Số dư đảm phí / sản phẩm</div>
            <div className="font-mono text-2xl font-semibold text-[#543724]">{formatVnd(r.contributionVnd, locale)}</div>
            <div className="text-xs">Tỷ suất đảm phí: <strong className="font-mono">{r.ratioPct}%</strong> · Phí kênh: <strong className="font-mono">{formatVnd(r.feeVnd, locale)}</strong></div>
            <QuickActions summaryText={summary} onReset={() => setT24({ priceVnd: 85000, variableCostVnd: 31000, channelFeePct: 12 })} />
          </div>
        </div>
      );
    }

    case 'markup-calculator': {
      const r = calculateMarkupPrice(t25.costVnd, t25.markupPct);
      const summary = `Giá bán: ${formatVnd(r.priceVnd, locale)} | Markup ${t25.markupPct}% = Gross Margin ${r.equivalentMarginPct}%`;
      return (
        <div className="grid gap-6 lg:grid-cols-12">
          <div className="grid gap-3 sm:grid-cols-2 lg:col-span-7">
            <label className="block text-xs"><span>Giá vốn đơn vị (₫)</span><input type="number" value={t25.costVnd} onChange={(e) => setT25((p) => ({ ...p, costVnd: Math.max(0, Number(e.target.value)) }))} className="mt-1 w-full rounded-sm border border-[#543724]/20 bg-[#FFFDF8] px-3 py-2 font-mono text-sm" /></label>
            <label className="block text-xs"><span>Hệ số cộng thêm Markup (%)</span><input type="number" value={t25.markupPct} onChange={(e) => setT25((p) => ({ ...p, markupPct: Math.max(0, Number(e.target.value)) }))} className="mt-1 w-full rounded-sm border border-[#543724]/20 bg-[#FFFDF8] px-3 py-2 font-mono text-sm" /></label>
          </div>
          <div className="space-y-3 rounded-sm border border-[#543724]/15 bg-[#F5EDE1]/70 p-5 lg:col-span-5">
            <div className="text-xs uppercase text-[#543724]/60">Giá bán theo Markup</div>
            <div className="font-mono text-2xl font-semibold text-[#543724]">{formatVnd(r.priceVnd, locale)}</div>
            <div className="text-xs">Lãi gộp: <strong className="font-mono">{formatVnd(r.profitVnd, locale)}</strong> · Gross Margin tương đương: <strong className="font-mono text-[#35483D]">{r.equivalentMarginPct}%</strong></div>
            <QuickActions summaryText={summary} onReset={() => setT25({ costVnd: 32000, markupPct: 150 })} />
          </div>
        </div>
      );
    }

    case 'discount-impact': {
      const r = calculateDiscountImpact(t26.currentMarginPct, t26.discountPct);
      const summary = `Biên sau giảm: ${r.newMarginPct}% | Cần tăng sản lượng: +${Number.isFinite(r.requiredVolumeIncreasePct) ? r.requiredVolumeIncreasePct : '∞'}%`;
      return (
        <div className="grid gap-6 lg:grid-cols-12">
          <div className="grid gap-3 sm:grid-cols-2 lg:col-span-7">
            <label className="block text-xs"><span>Biên lợi nhuận gộp hiện tại (%)</span><input type="number" value={t26.currentMarginPct} onChange={(e) => setT26((p) => ({ ...p, currentMarginPct: Number(e.target.value) }))} className="mt-1 w-full rounded-sm border border-[#543724]/20 bg-[#FFFDF8] px-3 py-2 font-mono text-sm" /></label>
            <label className="block text-xs"><span>Mức giảm giá khuyến mãi (%)</span><input type="number" value={t26.discountPct} onChange={(e) => setT26((p) => ({ ...p, discountPct: Math.max(0, Number(e.target.value)) }))} className="mt-1 w-full rounded-sm border border-[#543724]/20 bg-[#FFFDF8] px-3 py-2 font-mono text-sm" /></label>
          </div>
          <div className="space-y-3 rounded-sm border border-[#543724]/15 bg-[#F5EDE1]/70 p-5 lg:col-span-5">
            <div className="text-xs uppercase text-[#543724]/60">Sản lượng cần tăng để giữ lợi nhuận</div>
            <div className={`font-mono text-3xl font-semibold ${r.profitable ? 'text-[#543724]' : 'text-[#9E3C26]'}`}>
              {r.profitable ? `+${r.requiredVolumeIncreasePct}%` : 'LỖ TRÊN MỖI ĐƠN'}
            </div>
            <div className="text-xs">Biên lợi nhuận còn lại: <strong className="font-mono">{r.newMarginPct}%</strong></div>
            <QuickActions summaryText={summary} onReset={() => setT26({ currentMarginPct: 58, discountPct: 15 })} />
          </div>
        </div>
      );
    }

    case 'wholesale-pricing': {
      const r = calculateWholesalePricing(t27.unitCostVnd, t27.targetMarginPct, t27.moq);
      const summary = `Giá sỉ B2B: ${formatVnd(r.wholesaleUnitPriceVnd, locale)} | Đơn MOQ (${t27.moq}): ${formatVnd(r.orderMinTotalVnd, locale)}`;
      return (
        <div className="grid gap-6 lg:grid-cols-12">
          <div className="grid gap-3 sm:grid-cols-3 lg:col-span-7">
            <label className="block text-xs"><span>Giá vốn đơn vị (₫)</span><input type="number" value={t27.unitCostVnd} onChange={(e) => setT27((p) => ({ ...p, unitCostVnd: Math.max(0, Number(e.target.value)) }))} className="mt-1 w-full rounded-sm border border-[#543724]/20 bg-[#FFFDF8] px-3 py-2 font-mono text-sm" /></label>
            <label className="block text-xs"><span>Biên sỉ mục tiêu (%)</span><input type="number" value={t27.targetMarginPct} onChange={(e) => setT27((p) => ({ ...p, targetMarginPct: Number(e.target.value) }))} className="mt-1 w-full rounded-sm border border-[#543724]/20 bg-[#FFFDF8] px-3 py-2 font-mono text-sm" /></label>
            <label className="block text-xs"><span>MOQ (cái)</span><input type="number" min={1} value={t27.moq} onChange={(e) => setT27((p) => ({ ...p, moq: Math.max(1, Number(e.target.value)) }))} className="mt-1 w-full rounded-sm border border-[#543724]/20 bg-[#FFFDF8] px-3 py-2 font-mono text-sm" /></label>
          </div>
          <div className="space-y-3 rounded-sm border border-[#543724]/15 bg-[#F5EDE1]/70 p-5 lg:col-span-5">
            <div className="text-xs uppercase text-[#543724]/60">Đơn giá sỉ B2B đề xuất</div>
            <div className="font-mono text-2xl font-semibold text-[#543724]">{formatVnd(r.wholesaleUnitPriceVnd, locale)}</div>
            <div className="text-xs">Tổng đơn tối thiểu (MOQ): <strong className="font-mono">{formatVnd(r.orderMinTotalVnd, locale)}</strong></div>
            <QuickActions summaryText={summary} onReset={() => setT27({ unitCostVnd: 22000, targetMarginPct: 38, moq: 60 })} />
          </div>
        </div>
      );
    }

    case 'marketplace-commission': {
      const r = calculateMarketplaceCommission(t28.menuPriceVnd, t28.commissionPct, t28.paymentFeePct);
      const summary = `Thực nhận: ${formatVnd(r.netPayoutVnd, locale)} | Giá niêm yết bù phí: ${formatVnd(r.grossedUpPriceVnd, locale)}`;
      return (
        <div className="grid gap-6 lg:grid-cols-12">
          <div className="grid gap-3 sm:grid-cols-3 lg:col-span-7">
            <label className="block text-xs"><span>Giá tại cửa hàng (₫)</span><input type="number" value={t28.menuPriceVnd} onChange={(e) => setT28((p) => ({ ...p, menuPriceVnd: Math.max(0, Number(e.target.value)) }))} className="mt-1 w-full rounded-sm border border-[#543724]/20 bg-[#FFFDF8] px-3 py-2 font-mono text-sm" /></label>
            <label className="block text-xs"><span>Chiết khấu sàn (%)</span><input type="number" value={t28.commissionPct} onChange={(e) => setT28((p) => ({ ...p, commissionPct: Math.max(0, Number(e.target.value)) }))} className="mt-1 w-full rounded-sm border border-[#543724]/20 bg-[#FFFDF8] px-3 py-2 font-mono text-sm" /></label>
            <label className="block text-xs"><span>Phí cổng thanh toán (%)</span><input type="number" value={t28.paymentFeePct} onChange={(e) => setT28((p) => ({ ...p, paymentFeePct: Math.max(0, Number(e.target.value)) }))} className="mt-1 w-full rounded-sm border border-[#543724]/20 bg-[#FFFDF8] px-3 py-2 font-mono text-sm" /></label>
          </div>
          <div className="space-y-3 rounded-sm border border-[#543724]/15 bg-[#F5EDE1]/70 p-5 lg:col-span-5">
            <div className="text-xs uppercase text-[#543724]/60">Thực nhận sau phí</div>
            <div className="font-mono text-2xl font-semibold text-[#543724]">{formatVnd(r.netPayoutVnd, locale)}</div>
            <div className="text-xs">Giá cần niêm yết trên app để giữ nguyên doanh thu: <strong className="font-mono text-[#B98246]">{formatVnd(r.grossedUpPriceVnd, locale)}</strong></div>
            <QuickActions summaryText={summary} onReset={() => setT28({ menuPriceVnd: 85000, commissionPct: 22, paymentFeePct: 2 })} />
          </div>
        </div>
      );
    }

    case 'cash-flow-planner': {
      const netCash = t29.monthlyInflowVnd - t29.monthlyOutflowVnd;
      const ending = t29.openingCashVnd + netCash;
      const runway = netCash < 0 ? Number((t29.openingCashVnd / Math.abs(netCash)).toFixed(1)) : null;
      const summary = `Dòng tiền ròng: ${formatVnd(netCash, locale)} | Tiền mặt cuối kỳ: ${formatVnd(ending, locale)}`;
      return (
        <div className="grid gap-6 lg:grid-cols-12">
          <div className="grid gap-3 sm:grid-cols-3 lg:col-span-7">
            <label className="block text-xs"><span>Tiền mặt đầu kỳ (₫)</span><input type="number" step={5000000} value={t29.openingCashVnd} onChange={(e) => setT29((p) => ({ ...p, openingCashVnd: Number(e.target.value) }))} className="mt-1 w-full rounded-sm border border-[#543724]/20 bg-[#FFFDF8] px-3 py-2 font-mono text-sm" /></label>
            <label className="block text-xs"><span>Tổng thu tháng (₫)</span><input type="number" step={5000000} value={t29.monthlyInflowVnd} onChange={(e) => setT29((p) => ({ ...p, monthlyInflowVnd: Number(e.target.value) }))} className="mt-1 w-full rounded-sm border border-[#543724]/20 bg-[#FFFDF8] px-3 py-2 font-mono text-sm" /></label>
            <label className="block text-xs"><span>Tổng chi tháng (₫)</span><input type="number" step={5000000} value={t29.monthlyOutflowVnd} onChange={(e) => setT29((p) => ({ ...p, monthlyOutflowVnd: Number(e.target.value) }))} className="mt-1 w-full rounded-sm border border-[#543724]/20 bg-[#FFFDF8] px-3 py-2 font-mono text-sm" /></label>
          </div>
          <div className="space-y-3 rounded-sm border border-[#543724]/15 bg-[#F5EDE1]/70 p-5 lg:col-span-5">
            <div className="text-xs uppercase text-[#543724]/60">Số dư tiền mặt cuối tháng</div>
            <div className="font-mono text-2xl font-semibold text-[#543724]">{formatVnd(ending, locale)}</div>
            <div className="text-xs">Dòng tiền ròng: <strong className="font-mono">{formatVnd(netCash, locale)}</strong> · {runway ? `Runway: ${runway} tháng` : 'Dòng tiền dương bền vững'}</div>
            <QuickActions summaryText={summary} onReset={() => setT29({ openingCashVnd: 240000000, monthlyInflowVnd: 310000000, monthlyOutflowVnd: 265000000 })} />
          </div>
        </div>
      );
    }

    case 'monthly-sales-target': {
      const unitsNeeded = Math.ceil((t30.fixedCostsVnd + t30.targetProfitVnd) / Math.max(1, t30.avgContributionVnd));
      const dailyUnits = Math.ceil(unitsNeeded / Math.max(1, t30.operatingDays));
      const summary = `Cần bán ${unitsNeeded} sp/tháng (~${dailyUnits} sp/ngày)`;
      return (
        <div className="grid gap-6 lg:grid-cols-12">
          <div className="grid gap-3 sm:grid-cols-2 lg:col-span-7">
            <label className="block text-xs"><span>Lợi nhuận mục tiêu / tháng (₫)</span><input type="number" step={1000000} value={t30.targetProfitVnd} onChange={(e) => setT30((p) => ({ ...p, targetProfitVnd: Number(e.target.value) }))} className="mt-1 w-full rounded-sm border border-[#543724]/20 bg-[#FFFDF8] px-3 py-2 font-mono text-sm" /></label>
            <label className="block text-xs"><span>Định phí hàng tháng (₫)</span><input type="number" step={1000000} value={t30.fixedCostsVnd} onChange={(e) => setT30((p) => ({ ...p, fixedCostsVnd: Number(e.target.value) }))} className="mt-1 w-full rounded-sm border border-[#543724]/20 bg-[#FFFDF8] px-3 py-2 font-mono text-sm" /></label>
            <label className="block text-xs"><span>Lãi gộp bình quân / đơn (₫)</span><input type="number" value={t30.avgContributionVnd} onChange={(e) => setT30((p) => ({ ...p, avgContributionVnd: Math.max(1, Number(e.target.value)) }))} className="mt-1 w-full rounded-sm border border-[#543724]/20 bg-[#FFFDF8] px-3 py-2 font-mono text-sm" /></label>
            <label className="block text-xs"><span>Số ngày bán / tháng</span><input type="number" min={1} max={31} value={t30.operatingDays} onChange={(e) => setT30((p) => ({ ...p, operatingDays: Math.max(1, Number(e.target.value)) }))} className="mt-1 w-full rounded-sm border border-[#543724]/20 bg-[#FFFDF8] px-3 py-2 font-mono text-sm" /></label>
          </div>
          <div className="space-y-3 rounded-sm border border-[#543724]/15 bg-[#F5EDE1]/70 p-5 lg:col-span-5">
            <div className="text-xs uppercase text-[#543724]/60">Mục tiêu bán hàng mỗi ngày</div>
            <div className="font-mono text-3xl font-semibold text-[#543724]">{dailyUnits} đơn / ngày</div>
            <div className="text-xs">Tổng mục tiêu cả tháng: <strong className="font-mono">{unitsNeeded} đơn</strong></div>
            <QuickActions summaryText={summary} onReset={() => setT30({ targetProfitVnd: 45000000, fixedCostsVnd: 68000000, avgContributionVnd: 42000, operatingDays: 28 })} />
          </div>
        </div>
      );
    }

    case 'oven-batch-planning': {
      const traysNeeded = Math.ceil(t31.orderQty / Math.max(1, t31.unitsPerTray));
      const batches = Math.ceil(traysNeeded / Math.max(1, t31.traysPerBake));
      const totalHours = Number(((batches * (t31.minutesPerBake + 8)) / 60).toFixed(1));
      const summary = `${traysNeeded} khay | ${batches} mẻ nướng | ~${totalHours} giờ chiếm lò`;
      return (
        <div className="grid gap-6 lg:grid-cols-12">
          <div className="grid gap-3 sm:grid-cols-2 lg:col-span-7">
            <label className="block text-xs"><span>Tổng số bánh cần nướng</span><input type="number" value={t31.orderQty} onChange={(e) => setT31((p) => ({ ...p, orderQty: Math.max(1, Number(e.target.value)) }))} className="mt-1 w-full rounded-sm border border-[#543724]/20 bg-[#FFFDF8] px-3 py-2 font-mono text-sm" /></label>
            <label className="block text-xs"><span>Số bánh / khay</span><input type="number" value={t31.unitsPerTray} onChange={(e) => setT31((p) => ({ ...p, unitsPerTray: Math.max(1, Number(e.target.value)) }))} className="mt-1 w-full rounded-sm border border-[#543724]/20 bg-[#FFFDF8] px-3 py-2 font-mono text-sm" /></label>
            <label className="block text-xs"><span>Số khay / mẻ lò</span><input type="number" value={t31.traysPerBake} onChange={(e) => setT31((p) => ({ ...p, traysPerBake: Math.max(1, Number(e.target.value)) }))} className="mt-1 w-full rounded-sm border border-[#543724]/20 bg-[#FFFDF8] px-3 py-2 font-mono text-sm" /></label>
            <label className="block text-xs"><span>Thời gian nướng / mẻ (phút)</span><input type="number" value={t31.minutesPerBake} onChange={(e) => setT31((p) => ({ ...p, minutesPerBake: Math.max(1, Number(e.target.value)) }))} className="mt-1 w-full rounded-sm border border-[#543724]/20 bg-[#FFFDF8] px-3 py-2 font-mono text-sm" /></label>
          </div>
          <div className="space-y-3 rounded-sm border border-[#543724]/15 bg-[#F5EDE1]/70 p-5 lg:col-span-5">
            <div className="text-xs uppercase text-[#543724]/60">Kế hoạch mẻ nướng</div>
            <div className="font-mono text-3xl font-semibold text-[#543724]">{batches} mẻ lò</div>
            <div className="text-xs">Tổng khay: <strong className="font-mono">{traysNeeded} khay</strong> · Thời gian lò (gồm hồi nhiệt): <strong className="font-mono">{totalHours} giờ</strong></div>
            <QuickActions summaryText={summary} onReset={() => setT31({ orderQty: 240, unitsPerTray: 12, traysPerBake: 6, minutesPerBake: 32 })} />
          </div>
        </div>
      );
    }

    case 'equipment-utilization': {
      const pct = Number(((t32.actualBakeHours / Math.max(0.5, t32.scheduledHours)) * 100).toFixed(1));
      const summary = `Hiệu suất khai thác thiết bị: ${pct}% (${t32.actualBakeHours}h / ${t32.scheduledHours}h)`;
      return (
        <div className="grid gap-6 lg:grid-cols-12">
          <div className="grid gap-3 sm:grid-cols-2 lg:col-span-7">
            <label className="block text-xs"><span>Giờ chạy thực tế trong ca</span><input type="number" step={0.2} value={t32.actualBakeHours} onChange={(e) => setT32((p) => ({ ...p, actualBakeHours: Math.max(0, Number(e.target.value)) }))} className="mt-1 w-full rounded-sm border border-[#543724]/20 bg-[#FFFDF8] px-3 py-2 font-mono text-sm" /></label>
            <label className="block text-xs"><span>Tổng giờ ca vận hành</span><input type="number" step={0.5} value={t32.scheduledHours} onChange={(e) => setT32((p) => ({ ...p, scheduledHours: Math.max(0.5, Number(e.target.value)) }))} className="mt-1 w-full rounded-sm border border-[#543724]/20 bg-[#FFFDF8] px-3 py-2 font-mono text-sm" /></label>
          </div>
          <div className="space-y-3 rounded-sm border border-[#543724]/15 bg-[#F5EDE1]/70 p-5 lg:col-span-5">
            <div className="text-xs uppercase text-[#543724]/60">Tỷ lệ khai thác thiết bị</div>
            <div className={`font-mono text-3xl font-semibold ${pct > 85 ? 'text-[#9E3C26]' : 'text-[#35483D]'}`}>{pct}%</div>
            <div className="text-xs">{pct > 85 ? 'Cảnh báo quá tải: cần chia ca hoặc bổ sung thiết bị.' : 'Nằm trong ngưỡng vận hành an toàn (≤85%).'}</div>
            <QuickActions summaryText={summary} onReset={() => setT32({ actualBakeHours: 6.4, scheduledHours: 8 })} />
          </div>
        </div>
      );
    }

    case 'inventory-reorder': {
      const r = calculateInventoryReorder(t33.dailyUsageKg, t33.leadTimeDays, t33.safetyDays);
      const summary = `Reorder Point: ${r.reorderPoint} kg | Tồn kho an toàn: ${r.safetyStock} kg`;
      return (
        <div className="grid gap-6 lg:grid-cols-12">
          <div className="grid gap-3 sm:grid-cols-3 lg:col-span-7">
            <label className="block text-xs"><span>Tiêu thụ / ngày (kg)</span><input type="number" value={t33.dailyUsageKg} onChange={(e) => setT33((p) => ({ ...p, dailyUsageKg: Math.max(0, Number(e.target.value)) }))} className="mt-1 w-full rounded-sm border border-[#543724]/20 bg-[#FFFDF8] px-3 py-2 font-mono text-sm" /></label>
            <label className="block text-xs"><span>Thời gian giao NCC (ngày)</span><input type="number" value={t33.leadTimeDays} onChange={(e) => setT33((p) => ({ ...p, leadTimeDays: Math.max(0, Number(e.target.value)) }))} className="mt-1 w-full rounded-sm border border-[#543724]/20 bg-[#FFFDF8] px-3 py-2 font-mono text-sm" /></label>
            <label className="block text-xs"><span>Dự phòng an toàn (ngày)</span><input type="number" value={t33.safetyDays} onChange={(e) => setT33((p) => ({ ...p, safetyDays: Math.max(0, Number(e.target.value)) }))} className="mt-1 w-full rounded-sm border border-[#543724]/20 bg-[#FFFDF8] px-3 py-2 font-mono text-sm" /></label>
          </div>
          <div className="space-y-3 rounded-sm border border-[#543724]/15 bg-[#F5EDE1]/70 p-5 lg:col-span-5">
            <div className="text-xs uppercase text-[#543724]/60">Điểm đặt hàng lại (ROP)</div>
            <div className="font-mono text-3xl font-semibold text-[#543724]">{r.reorderPoint} kg</div>
            <div className="text-xs">Tồn kho an toàn tối thiểu: <strong className="font-mono">{r.safetyStock} kg</strong></div>
            <QuickActions summaryText={summary} onReset={() => setT33({ dailyUsageKg: 18, leadTimeDays: 3, safetyDays: 2 })} />
          </div>
        </div>
      );
    }

    case 'ingredient-purchase-planner': {
      const packs = Math.ceil(t34.neededKg / Math.max(0.5, t34.packSizeKg));
      const totalCost = packs * t34.packPriceVnd;
      const surplus = Number((packs * t34.packSizeKg - t34.neededKg).toFixed(1));
      const summary = `Đặt ${packs} bao (${packs * t34.packSizeKg}kg) | Tổng tiền: ${formatVnd(totalCost, locale)}`;
      return (
        <div className="grid gap-6 lg:grid-cols-12">
          <div className="grid gap-3 sm:grid-cols-3 lg:col-span-7">
            <label className="block text-xs"><span>Nhu cầu sản xuất (kg)</span><input type="number" value={t34.neededKg} onChange={(e) => setT34((p) => ({ ...p, neededKg: Math.max(0, Number(e.target.value)) }))} className="mt-1 w-full rounded-sm border border-[#543724]/20 bg-[#FFFDF8] px-3 py-2 font-mono text-sm" /></label>
            <label className="block text-xs"><span>Quy cách bao/thùng (kg)</span><input type="number" value={t34.packSizeKg} onChange={(e) => setT34((p) => ({ ...p, packSizeKg: Math.max(0.5, Number(e.target.value)) }))} className="mt-1 w-full rounded-sm border border-[#543724]/20 bg-[#FFFDF8] px-3 py-2 font-mono text-sm" /></label>
            <label className="block text-xs"><span>Giá 1 bao/thùng (₫)</span><input type="number" value={t34.packPriceVnd} onChange={(e) => setT34((p) => ({ ...p, packPriceVnd: Math.max(0, Number(e.target.value)) }))} className="mt-1 w-full rounded-sm border border-[#543724]/20 bg-[#FFFDF8] px-3 py-2 font-mono text-sm" /></label>
          </div>
          <div className="space-y-3 rounded-sm border border-[#543724]/15 bg-[#F5EDE1]/70 p-5 lg:col-span-5">
            <div className="text-xs uppercase text-[#543724]/60">Ngân sách đơn PO</div>
            <div className="font-mono text-2xl font-semibold text-[#543724]">{formatVnd(totalCost, locale)}</div>
            <div className="text-xs">Số kiện đặt: <strong className="font-mono">{packs} kiện</strong> · Dư tồn kho sau sản xuất: <strong className="font-mono">{surplus} kg</strong></div>
            <QuickActions summaryText={summary} onReset={() => setT34({ neededKg: 62, packSizeKg: 25, packPriceVnd: 685000 })} />
          </div>
        </div>
      );
    }

    case 'packaging-cost': {
      const total = t35.boxVnd + t35.boardVnd + t35.ribbonStickerVnd + t35.cutleryCandleVnd + t35.thermalBagVnd;
      const summary = `Tổng chi phí bao bì / đơn: ${formatVnd(total, locale)}`;
      return (
        <div className="grid gap-6 lg:grid-cols-12">
          <div className="grid gap-3 sm:grid-cols-2 lg:col-span-7">
            {[
              ['Hộp bánh (₫)', 'boxVnd', t35.boxVnd],
              ['Đế bánh (₫)', 'boardVnd', t35.boardVnd],
              ['Ruy băng & Tem nhãn (₫)', 'ribbonStickerVnd', t35.ribbonStickerVnd],
              ['Dao, nĩa & Nến (₫)', 'cutleryCandleVnd', t35.cutleryCandleVnd],
              ['Túi giữ nhiệt / Đá gel (₫)', 'thermalBagVnd', t35.thermalBagVnd],
            ].map(([label, key, val]) => (
              <label key={String(key)} className="block text-xs"><span>{label}</span><input type="number" value={Number(val)} onChange={(e) => setT35((p) => ({ ...p, [key as string]: Math.max(0, Number(e.target.value)) }))} className="mt-1 w-full rounded-sm border border-[#543724]/20 bg-[#FFFDF8] px-3 py-2 font-mono text-sm" /></label>
            ))}
          </div>
          <div className="space-y-3 rounded-sm border border-[#543724]/15 bg-[#F5EDE1]/70 p-5 lg:col-span-5">
            <div className="text-xs uppercase text-[#543724]/60">Tổng chi phí bao bì / bánh</div>
            <div className="font-mono text-3xl font-semibold text-[#543724]">{formatVnd(total, locale)}</div>
            <QuickActions summaryText={summary} onReset={() => setT35({ boxVnd: 16500, boardVnd: 6000, ribbonStickerVnd: 3500, cutleryCandleVnd: 4500, thermalBagVnd: 8500 })} />
          </div>
        </div>
      );
    }

    case 'cake-deposit': {
      const grand = t36.cakeTotalVnd + t36.deliveryFeeVnd;
      const deposit = Math.round((t36.cakeTotalVnd * t36.depositPct) / 100);
      const balance = grand - deposit;
      const summary = `Đặt cọc (${t36.depositPct}%): ${formatVnd(deposit, locale)} | Còn lại khi giao: ${formatVnd(balance, locale)}`;
      return (
        <div className="grid gap-6 lg:grid-cols-12">
          <div className="grid gap-3 sm:grid-cols-3 lg:col-span-7">
            <label className="block text-xs"><span>Giá bánh đặt (₫)</span><input type="number" step={50000} value={t36.cakeTotalVnd} onChange={(e) => setT36((p) => ({ ...p, cakeTotalVnd: Math.max(0, Number(e.target.value)) }))} className="mt-1 w-full rounded-sm border border-[#543724]/20 bg-[#FFFDF8] px-3 py-2 font-mono text-sm" /></label>
            <label className="block text-xs"><span>Tỷ lệ đặt cọc (%)</span><input type="number" min={10} max={100} value={t36.depositPct} onChange={(e) => setT36((p) => ({ ...p, depositPct: Math.min(100, Math.max(0, Number(e.target.value))) }))} className="mt-1 w-full rounded-sm border border-[#543724]/20 bg-[#FFFDF8] px-3 py-2 font-mono text-sm" /></label>
            <label className="block text-xs"><span>Phí giao lạnh (₫)</span><input type="number" step={5000} value={t36.deliveryFeeVnd} onChange={(e) => setT36((p) => ({ ...p, deliveryFeeVnd: Math.max(0, Number(e.target.value)) }))} className="mt-1 w-full rounded-sm border border-[#543724]/20 bg-[#FFFDF8] px-3 py-2 font-mono text-sm" /></label>
          </div>
          <div className="space-y-3 rounded-sm border border-[#543724]/15 bg-[#F5EDE1]/70 p-5 lg:col-span-5">
            <div className="text-xs uppercase text-[#543724]/60">Tiền cọc cần thu trước</div>
            <div className="font-mono text-2xl font-semibold text-[#543724]">{formatVnd(deposit, locale)}</div>
            <div className="text-xs">Tổng đơn: <strong className="font-mono">{formatVnd(grand, locale)}</strong> · Còn lại: <strong className="font-mono text-[#B98246]">{formatVnd(balance, locale)}</strong></div>
            <QuickActions summaryText={summary} onReset={() => setT36({ cakeTotalVnd: 1450000, depositPct: 40, deliveryFeeVnd: 55000 })} />
          </div>
        </div>
      );
    }

    case 'event-cake-qty': {
      const pieces = Math.ceil(t37.guests * t37.piecesPerGuest * 1.1);
      const budget = pieces * t37.unitPriceVnd + t37.centerpieceVnd;
      const summary = `Tiệc ${t37.guests} khách: ${pieces} bánh ngọt (gồm +10% dự phòng) | Ngân sách: ${formatVnd(budget, locale)}`;
      return (
        <div className="grid gap-6 lg:grid-cols-12">
          <div className="grid gap-3 sm:grid-cols-2 lg:col-span-7">
            <label className="block text-xs"><span>Số lượng khách</span><input type="number" value={t37.guests} onChange={(e) => setT37((p) => ({ ...p, guests: Math.max(1, Number(e.target.value)) }))} className="mt-1 w-full rounded-sm border border-[#543724]/20 bg-[#FFFDF8] px-3 py-2 font-mono text-sm" /></label>
            <label className="block text-xs"><span>Số bánh / khách</span><input type="number" step={0.5} value={t37.piecesPerGuest} onChange={(e) => setT37((p) => ({ ...p, piecesPerGuest: Math.max(0.5, Number(e.target.value)) }))} className="mt-1 w-full rounded-sm border border-[#543724]/20 bg-[#FFFDF8] px-3 py-2 font-mono text-sm" /></label>
            <label className="block text-xs"><span>Đơn giá bánh tea-break (₫)</span><input type="number" value={t37.unitPriceVnd} onChange={(e) => setT37((p) => ({ ...p, unitPriceVnd: Math.max(0, Number(e.target.value)) }))} className="mt-1 w-full rounded-sm border border-[#543724]/20 bg-[#FFFDF8] px-3 py-2 font-mono text-sm" /></label>
            <label className="block text-xs"><span>Bánh trung tâm sự kiện (₫)</span><input type="number" value={t37.centerpieceVnd} onChange={(e) => setT37((p) => ({ ...p, centerpieceVnd: Math.max(0, Number(e.target.value)) }))} className="mt-1 w-full rounded-sm border border-[#543724]/20 bg-[#FFFDF8] px-3 py-2 font-mono text-sm" /></label>
          </div>
          <div className="space-y-3 rounded-sm border border-[#543724]/15 bg-[#F5EDE1]/70 p-5 lg:col-span-5">
            <div className="text-xs uppercase text-[#543724]/60">Tổng ngân sách tiệc bánh</div>
            <div className="font-mono text-2xl font-semibold text-[#543724]">{formatVnd(budget, locale)}</div>
            <div className="text-xs">Tổng số bánh cần chuẩn bị (+10% dự phòng): <strong className="font-mono">{pieces} chiếc</strong></div>
            <QuickActions summaryText={summary} onReset={() => setT37({ guests: 120, piecesPerGuest: 2.5, unitPriceVnd: 38000, centerpieceVnd: 1850000 })} />
          </div>
        </div>
      );
    }

    case 'bakery-staffing': {
      const bakers = Math.max(2, Math.ceil(t38.dailyOrders / 45));
      const counter = Math.max(1, Math.ceil(t38.dailyOrders / 65));
      const totalStaff = bakers + counter;
      const payroll = totalStaff * t38.avgStaffSalaryVnd;
      const ratioPct = t38.monthlyRevenueVnd > 0 ? Number(((payroll / t38.monthlyRevenueVnd) * 100).toFixed(1)) : 0;
      const summary = `Đề xuất ${totalStaff} nhân sự (${bakers} bếp + ${counter} quầy) | Quỹ lương: ${formatVnd(payroll, locale)} (${ratioPct}% doanh thu)`;
      return (
        <div className="grid gap-6 lg:grid-cols-12">
          <div className="grid gap-3 sm:grid-cols-3 lg:col-span-7">
            <label className="block text-xs"><span>Số đơn / ngày</span><input type="number" value={t38.dailyOrders} onChange={(e) => setT38((p) => ({ ...p, dailyOrders: Math.max(1, Number(e.target.value)) }))} className="mt-1 w-full rounded-sm border border-[#543724]/20 bg-[#FFFDF8] px-3 py-2 font-mono text-sm" /></label>
            <label className="block text-xs"><span>Doanh thu tháng (₫)</span><input type="number" step={10000000} value={t38.monthlyRevenueVnd} onChange={(e) => setT38((p) => ({ ...p, monthlyRevenueVnd: Math.max(1, Number(e.target.value)) }))} className="mt-1 w-full rounded-sm border border-[#543724]/20 bg-[#FFFDF8] px-3 py-2 font-mono text-sm" /></label>
            <label className="block text-xs"><span>Lương TB / người (₫)</span><input type="number" step={500000} value={t38.avgStaffSalaryVnd} onChange={(e) => setT38((p) => ({ ...p, avgStaffSalaryVnd: Math.max(0, Number(e.target.value)) }))} className="mt-1 w-full rounded-sm border border-[#543724]/20 bg-[#FFFDF8] px-3 py-2 font-mono text-sm" /></label>
          </div>
          <div className="space-y-3 rounded-sm border border-[#543724]/15 bg-[#F5EDE1]/70 p-5 lg:col-span-5">
            <div className="text-xs uppercase text-[#543724]/60">Định biên nhân sự đề xuất</div>
            <div className="font-mono text-2xl font-semibold text-[#543724]">{totalStaff} nhân sự ({bakers} bếp · {counter} quầy)</div>
            <div className="text-xs">Quỹ lương tháng: <strong className="font-mono">{formatVnd(payroll, locale)}</strong> ({ratioPct}% doanh thu)</div>
            <QuickActions summaryText={summary} onReset={() => setT38({ dailyOrders: 140, monthlyRevenueVnd: 360000000, avgStaffSalaryVnd: 10500000 })} />
          </div>
        </div>
      );
    }

    case 'product-profitability': {
      const unitProfit = t39.priceVnd - t39.cogsVnd;
      const monthlyProfit = unitProfit * t39.monthlyUnits;
      const margin = t39.priceVnd > 0 ? Number(((unitProfit / t39.priceVnd) * 100).toFixed(1)) : 0;
      const tier = margin >= 55 && t39.monthlyUnits >= 300 ? 'STAR (Chủ lực)' : margin >= 55 ? 'PUZZLE (Cần đẩy bán)' : t39.monthlyUnits >= 300 ? 'PLOWHORSE (Cần tối ưu COGS)' : 'REVIEW (Xem xét lại)';
      const summary = `Lãi gộp tháng: ${formatVnd(monthlyProfit, locale)} | Biên ${margin}% | Phân loại: ${tier}`;
      return (
        <div className="grid gap-6 lg:grid-cols-12">
          <div className="grid gap-3 sm:grid-cols-3 lg:col-span-7">
            <label className="block text-xs"><span>Sản lượng / tháng</span><input type="number" value={t39.monthlyUnits} onChange={(e) => setT39((p) => ({ ...p, monthlyUnits: Math.max(0, Number(e.target.value)) }))} className="mt-1 w-full rounded-sm border border-[#543724]/20 bg-[#FFFDF8] px-3 py-2 font-mono text-sm" /></label>
            <label className="block text-xs"><span>Giá bán (₫)</span><input type="number" value={t39.priceVnd} onChange={(e) => setT39((p) => ({ ...p, priceVnd: Math.max(0, Number(e.target.value)) }))} className="mt-1 w-full rounded-sm border border-[#543724]/20 bg-[#FFFDF8] px-3 py-2 font-mono text-sm" /></label>
            <label className="block text-xs"><span>Giá vốn COGS (₫)</span><input type="number" value={t39.cogsVnd} onChange={(e) => setT39((p) => ({ ...p, cogsVnd: Math.max(0, Number(e.target.value)) }))} className="mt-1 w-full rounded-sm border border-[#543724]/20 bg-[#FFFDF8] px-3 py-2 font-mono text-sm" /></label>
          </div>
          <div className="space-y-3 rounded-sm border border-[#543724]/15 bg-[#F5EDE1]/70 p-5 lg:col-span-5">
            <div className="text-xs uppercase text-[#543724]/60">Đóng góp lợi nhuận / tháng</div>
            <div className="font-mono text-2xl font-semibold text-[#543724]">{formatVnd(monthlyProfit, locale)}</div>
            <div className="text-xs">Phân loại Menu Engineering: <strong className="font-mono text-[#35483D]">{tier}</strong> ({margin}%)</div>
            <QuickActions summaryText={summary} onReset={() => setT39({ monthlyUnits: 620, priceVnd: 68000, cogsVnd: 24500 })} />
          </div>
        </div>
      );
    }

    case 'investment-payback':
    default: {
      const r = calculateInvestmentPayback(t40.investmentVnd, t40.monthlyNetProfitVnd);
      const summary = `Hoàn vốn: ${r.paybackMonths ? `${r.paybackMonths} tháng` : 'N/A'} | ROI năm: ${r.annualRoiPct}%`;
      return (
        <div className="grid gap-6 lg:grid-cols-12">
          <div className="grid gap-3 sm:grid-cols-2 lg:col-span-7">
            <label className="block text-xs"><span>Tổng vốn đầu tư thiết bị / chi nhánh (₫)</span><input type="number" step={5000000} value={t40.investmentVnd} onChange={(e) => setT40((p) => ({ ...p, investmentVnd: Math.max(1, Number(e.target.value)) }))} className="mt-1 w-full rounded-sm border border-[#543724]/20 bg-[#FFFDF8] px-3 py-2 font-mono text-sm" /></label>
            <label className="block text-xs"><span>Lợi nhuận ròng tăng thêm / tháng (₫)</span><input type="number" step={1000000} value={t40.monthlyNetProfitVnd} onChange={(e) => setT40((p) => ({ ...p, monthlyNetProfitVnd: Math.max(0, Number(e.target.value)) }))} className="mt-1 w-full rounded-sm border border-[#543724]/20 bg-[#FFFDF8] px-3 py-2 font-mono text-sm" /></label>
          </div>
          <div className="space-y-3 rounded-sm border border-[#543724]/15 bg-[#F5EDE1]/70 p-5 lg:col-span-5">
            <div className="text-xs uppercase text-[#543724]/60">Thời gian hoàn vốn (Payback)</div>
            <div className="font-mono text-3xl font-semibold text-[#543724]">{r.paybackMonths ? `${r.paybackMonths} tháng` : 'Chưa hòa vốn'}</div>
            <div className="text-xs">Tỷ suất sinh lời ROI hàng năm: <strong className="font-mono text-[#35483D]">{r.annualRoiPct}%</strong></div>
            <QuickActions summaryText={summary} onReset={() => setT40({ investmentVnd: 180000000, monthlyNetProfitVnd: 22500000 })} />
          </div>
        </div>
      );
    }
  }
};
