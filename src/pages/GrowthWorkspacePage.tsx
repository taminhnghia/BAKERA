import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowDown, ArrowUp, BarChart3, LayoutPanelTop, Menu, Network, Plus, RefreshCw, RotateCcw, Sparkles } from 'lucide-react';
import { SeoHead } from '../components/SeoHead.tsx';
import { useApp } from '../context/AppContext.tsx';
import { clearAnalyticsEvents, computeSessionBiKpis, type SessionBiKpis } from '../lib/analytics.ts';
import type { CommerceGraphEdge } from '../domain/commerceGraph.ts';
import {
  DEFAULT_HOMEPAGE_SECTIONS,
  loadHomepageSections,
  saveHomepageSections,
  type HomepageSectionConfig,
} from '../domain/homepageConfig.ts';
import {
  getDefaultMegaMenuGroups,
  loadMegaMenuGroups,
  saveMegaMenuOverrides,
  type MegaMenuGroup,
} from '../domain/navigationConfig.ts';

export const GrowthWorkspacePage: React.FC = () => {
  const { showToast } = useApp();
  const [edges, setEdges] = useState<CommerceGraphEdge[]>([]);
  const [experiments, setExperiments] = useState<any[]>([]);
  const [mode, setMode] = useState('EXPERIENCE');
  const [kpis, setKpis] = useState<SessionBiKpis>(() => computeSessionBiKpis());

  const [fromId, setFromId] = useState('Celebration Cakes');
  const [toId, setToId] = useState('Party Accessories');
  const [relation, setRelation] = useState<CommerceGraphEdge['relation']>('COMPLEMENTS');
  const [labelVi, setLabelVi] = useState('Gợi ý kết hợp sinh nhật');
  const [weight, setWeight] = useState(90);
  const [isSponsored, setIsSponsored] = useState(false);

  const [homepageSections, setHomepageSections] = useState<HomepageSectionConfig[]>(() => loadHomepageSections());
  const [megaMenuGroups, setMegaMenuGroups] = useState<MegaMenuGroup[]>(() => loadMegaMenuGroups());

  const persistSections = (next: HomepageSectionConfig[], message?: string) => {
    const normalized = next.map((sec, idx) => ({ ...sec, order: idx + 1 }));
    setHomepageSections(normalized);
    saveHomepageSections(normalized);
    if (message) showToast(message, 'success');
  };

  const toggleSection = (id: HomepageSectionConfig['id']) => {
    persistSections(homepageSections.map((s) => (s.id === id ? { ...s, enabled: !s.enabled } : s)));
  };

  const moveSection = (index: number, delta: -1 | 1) => {
    const target = index + delta;
    if (target < 0 || target >= homepageSections.length) return;
    const next = [...homepageSections];
    const [item] = next.splice(index, 1);
    next.splice(target, 0, item);
    persistSections(next);
  };

  const updateSectionField = (
    id: HomepageSectionConfig['id'],
    patch: Partial<Pick<HomepageSectionConfig, 'regionFilter' | 'startDate' | 'endDate'>>,
  ) => {
    persistSections(homepageSections.map((s) => (s.id === id ? { ...s, ...patch } : s)));
  };

  const resetHomepageSections = () => {
    persistSections(
      DEFAULT_HOMEPAGE_SECTIONS.map((s) => ({ ...s })),
      'Đã khôi phục bố cục Trang chủ mặc định.',
    );
  };

  const persistMenuGroups = (next: MegaMenuGroup[], message?: string) => {
    const normalized = next.map((g, idx) => ({ ...g, order: idx + 1 }));
    setMegaMenuGroups(normalized);
    saveMegaMenuOverrides(normalized);
    if (message) showToast(message, 'success');
  };

  const toggleMenuGroup = (id: MegaMenuGroup['id']) => {
    persistMenuGroups(megaMenuGroups.map((g) => (g.id === id ? { ...g, enabled: !g.enabled } : g)));
  };

  const moveMenuGroup = (index: number, delta: -1 | 1) => {
    const target = index + delta;
    if (target < 0 || target >= megaMenuGroups.length) return;
    const next = [...megaMenuGroups];
    const [item] = next.splice(index, 1);
    next.splice(target, 0, item);
    persistMenuGroups(next);
  };

  const resetMenuGroups = () => {
    persistMenuGroups(getDefaultMegaMenuGroups(), 'Đã khôi phục Mega Menu mặc định.');
  };

  const loadOverview = () => {
    fetch('/api/growth/overview')
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (d) {
          setEdges(d.edges || []);
          setExperiments(d.experiments || []);
          setMode(d.mode || 'EXPERIENCE');
        }
      })
      .catch(() => {});
    setKpis(computeSessionBiKpis());
  };

  useEffect(() => {
    loadOverview();
  }, []);

  const handleCreateRule = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch('/api/growth/rules', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          fromType: 'Category',
          fromId,
          relation,
          toType: 'Category',
          toId,
          labelVi,
          weight: Number(weight) || 80,
          isSponsored,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        showToast(data.error || 'Không thể lưu liên kết.', 'error');
        return;
      }
      setEdges((prev) => [data.edge, ...prev]);
      showToast('Đã thêm liên kết Commerce Graph mới.', 'success');
    } catch {
      showToast('Lỗi kết nối máy chủ.', 'error');
    }
  };

  return (
    <div className="space-y-8">
      <SeoHead title="Tăng trưởng & Commerce Graph — BAKERA Workspace" description="Quản trị liên kết sản phẩm, gợi ý upsell/cross-sell, A/B testing và KPI tăng trưởng." noIndex />

      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-[11px] font-mono uppercase tracking-wider text-[#B88635]">
            GROWTH MANAGEMENT · MODE {mode}
          </p>
          <h1 className="font-serif text-2xl sm:text-3xl font-semibold text-[#543724]">
            Quản trị Tăng trưởng, Commerce Graph & BI
          </h1>
        </div>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={loadOverview}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-[#543724]/20 bg-white text-xs text-[#543724] cursor-pointer"
          >
            <RefreshCw className="w-3.5 h-3.5" /> Làm mới
          </button>
          <Link to="/experience" className="px-3.5 py-2 rounded-lg bg-[#543724] text-[#FFFDF8] text-xs font-semibold">
            Trung tâm Trải nghiệm & Config
          </Link>
        </div>
      </div>

      {/* Session Demo BI KPIs */}
      <section className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-sm font-semibold text-[#543724] inline-flex items-center gap-1.5">
            <BarChart3 className="w-4 h-4 text-[#B88635]" /> Chỉ số hành vi phiên hiện tại (Nguồn: Demo Telemetry cục bộ)
          </h2>
          <button
            type="button"
            onClick={() => {
              clearAnalyticsEvents();
              setKpis(computeSessionBiKpis([]));
              showToast('Đã xóa dữ liệu tracking cục bộ.', 'info');
            }}
            className="text-xs underline text-[#8B261D] cursor-pointer"
          >
            Xóa log sự kiện phiên
          </button>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
          {[
            { label: 'Lượt xem SP', value: String(kpis.productViews) },
            { label: 'CTR Đề xuất', value: `${kpis.recommendationCtrPct}%` },
            { label: 'Attach Rate', value: `${kpis.attachRatePct}%` },
            { label: 'Chuyển đổi phiên', value: `${kpis.conversionRatePct}%` },
            { label: 'Tìm kiếm 0 kết quả', value: `${kpis.searchExitRatePct}%` },
          ].map((stat) => (
            <div key={stat.label} className="rounded-xl border border-[#543724]/15 bg-white p-4">
              <p className="text-[11px] text-[#543724]/65">{stat.label}</p>
              <p className="font-mono text-2xl font-semibold text-[#2A1C12] mt-1">{stat.value}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Manual Graph Edge Builder */}
      <section className="rounded-xl border border-[#543724]/15 bg-white p-5 space-y-4">
        <h2 className="text-sm font-semibold text-[#543724] inline-flex items-center gap-1.5">
          <Network className="w-4 h-4 text-[#B88635]" /> Thêm quy tắc liên kết Commerce Graph thủ công
        </h2>
        <form onSubmit={handleCreateRule} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3 items-end">
          <label className="text-xs space-y-1">
            <span className="text-[#543724]/75">Từ danh mục</span>
            <input value={fromId} onChange={(e) => setFromId(e.target.value)} className="w-full px-3 py-2 rounded-lg border border-[#543724]/20 text-xs" />
          </label>
          <label className="text-xs space-y-1">
            <span className="text-[#543724]/75">Loại quan hệ</span>
            <select value={relation} onChange={(e) => setRelation(e.target.value as CommerceGraphEdge['relation'])} className="w-full px-3 py-2 rounded-lg border border-[#543724]/20 text-xs bg-white">
              <option value="COMPLEMENTS">COMPLEMENTS</option>
              <option value="SIMILAR_TO">SIMILAR_TO</option>
              <option value="UPGRADE_TO">UPGRADE_TO</option>
              <option value="RELATED_TO">RELATED_TO</option>
              <option value="PART_OF_BUNDLE">PART_OF_BUNDLE</option>
              <option value="SUBSCRIBE_TO">SUBSCRIBE_TO</option>
            </select>
          </label>
          <label className="text-xs space-y-1">
            <span className="text-[#543724]/75">Tới danh mục</span>
            <input value={toId} onChange={(e) => setToId(e.target.value)} className="w-full px-3 py-2 rounded-lg border border-[#543724]/20 text-xs" />
          </label>
          <label className="text-xs space-y-1">
            <span className="text-[#543724]/75">Nhãn hiển thị</span>
            <input value={labelVi} onChange={(e) => setLabelVi(e.target.value)} className="w-full px-3 py-2 rounded-lg border border-[#543724]/20 text-xs" />
          </label>
          <label className="text-xs space-y-1">
            <span className="text-[#543724]/75">Trọng số (1-100)</span>
            <input type="number" min={1} max={100} value={weight} onChange={(e) => setWeight(Number(e.target.value))} className="w-full px-3 py-2 rounded-lg border border-[#543724]/20 text-xs font-mono" />
          </label>
          <button type="submit" className="inline-flex items-center justify-center gap-1 px-4 py-2 rounded-lg bg-[#543724] text-[#FFFDF8] text-xs font-semibold cursor-pointer h-[34px]">
            <Plus className="w-3.5 h-3.5" /> Lưu rule
          </button>
          <label className="sm:col-span-2 lg:col-span-6 inline-flex items-center gap-2 text-xs text-[#543724]/80 cursor-pointer">
            <input type="checkbox" checked={isSponsored} onChange={(e) => setIsSponsored(e.target.checked)} className="accent-[#B88635]" />
            Đánh dấu nội dung được tài trợ (hiển thị nhãn minh bạch cho người tiêu dùng)
          </label>
        </form>
      </section>

      {/* Graph Edges Table */}
      <section className="overflow-x-auto rounded-xl border border-[#543724]/15 bg-white">
        <table className="w-full text-xs text-left">
          <thead className="bg-[#F5EDE1]/70 text-[#543724]">
            <tr>
              <th className="py-2.5 px-4">Nguồn</th>
              <th className="py-2.5 px-4">Quan hệ</th>
              <th className="py-2.5 px-4">Đích</th>
              <th className="py-2.5 px-4">Nhãn / Ghi chú</th>
              <th className="py-2.5 px-4 text-right">Trọng số</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#543724]/10">
            {edges.map((e) => (
              <tr key={e.id}>
                <td className="py-2.5 px-4 font-medium">{e.fromType}: {e.fromId}</td>
                <td className="py-2.5 px-4 font-mono text-[11px] text-[#35483D]">{e.relation}</td>
                <td className="py-2.5 px-4">{e.toType}: {e.toId}</td>
                <td className="py-2.5 px-4">
                  {e.labelVi}
                  {e.isSponsored && <span className="ml-2 px-1.5 py-0.5 rounded bg-[#FFF6E5] text-[#8A5A19] text-[10px]">Tài trợ</span>}
                </td>
                <td className="py-2.5 px-4 text-right font-mono">{e.weight}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      {/* Active A/B Experiments */}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {experiments.map((exp) => (
          <div key={exp.id} className="rounded-xl border border-[#543724]/15 bg-white p-4 space-y-1.5 text-xs">
            <p className="font-semibold text-[#2A1C12] inline-flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-[#B88635]" /> {exp.name}
            </p>
            <p className="text-[#543724]/75">A: {exp.variantA} · B: {exp.variantB}</p>
            <p className="font-mono text-[11px] text-[#35483D]">Trạng thái: {exp.status} ({exp.dataSource})</p>
          </div>
        ))}
      </section>

      {/* Dynamic Homepage Section Manager */}
      <section className="rounded-2xl border border-[#543724]/15 bg-[#FFFDF8] p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-sm font-semibold text-[#543724] inline-flex items-center gap-1.5">
              <LayoutPanelTop className="w-4 h-4 text-[#B88635]" /> Quản lý Homepage Sections động
            </h2>
            <p className="text-xs text-[#543724]/65 mt-0.5">
              Bật/tắt, sắp xếp thứ tự, lọc khu vực & lịch hiển thị trực tiếp (lưu cục bộ, áp dụng ngay không cần deploy lại).
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Link
              to="/"
              className="px-3 py-1.5 rounded-full border border-[#543724]/20 text-xs font-medium text-[#543724] hover:bg-[#F5EDE1]"
            >
              Xem trang chủ
            </Link>
            <button
              type="button"
              onClick={resetHomepageSections}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-[#543724]/20 bg-white text-xs text-[#543724] hover:bg-[#F5EDE1] cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" /> Khôi phục mặc định
            </button>
          </div>
        </div>

        <div className="divide-y divide-[#543724]/10 border border-[#543724]/10 rounded-xl bg-white overflow-hidden">
          {homepageSections.map((sec, idx) => (
            <div key={sec.id} className="p-3.5 flex flex-col lg:flex-row lg:items-center gap-3">
              <div className="flex items-center gap-3 min-w-0 flex-1">
                <span className="font-mono text-[11px] w-6 text-center text-[#543724]/50">
                  {String(idx + 1).padStart(2, '0')}
                </span>
                <button
                  type="button"
                  onClick={() => toggleSection(sec.id)}
                  aria-pressed={sec.enabled}
                  className={`shrink-0 px-2.5 py-1 rounded-full text-[11px] font-semibold cursor-pointer transition-colors ${
                    sec.enabled
                      ? 'bg-[#543724] text-[#FFFDF8]'
                      : 'bg-[#F5EDE1] text-[#543724]/60'
                  }`}
                >
                  {sec.enabled ? 'Đang bật' : 'Đã ẩn'}
                </button>
                <div className="min-w-0">
                  <p className={`text-xs font-semibold truncate ${sec.enabled ? 'text-[#2A1C12]' : 'text-[#543724]/50 line-through'}`}>
                    {sec.titleVi}
                  </p>
                  <p className="text-[11px] text-[#543724]/60 truncate">
                    {sec.descriptionVi} · Đối tượng: <span className="font-mono">{sec.audience}</span>
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2 pl-9 lg:pl-0">
                <input
                  type="text"
                  value={sec.regionFilter || ''}
                  onChange={(e) => updateSectionField(sec.id, { regionFilter: e.target.value })}
                  placeholder="Khu vực (trống = tất cả)"
                  aria-label={`Lọc khu vực cho ${sec.titleVi}`}
                  className="px-2.5 py-1.5 rounded-lg border border-[#543724]/15 text-[11px] w-40 bg-[#FFFDF8]"
                />
                <input
                  type="date"
                  value={sec.startDate || ''}
                  onChange={(e) => updateSectionField(sec.id, { startDate: e.target.value })}
                  aria-label={`Ngày bắt đầu cho ${sec.titleVi}`}
                  className="px-2 py-1.5 rounded-lg border border-[#543724]/15 text-[11px] font-mono bg-[#FFFDF8]"
                />
                <input
                  type="date"
                  value={sec.endDate || ''}
                  onChange={(e) => updateSectionField(sec.id, { endDate: e.target.value })}
                  aria-label={`Ngày kết thúc cho ${sec.titleVi}`}
                  className="px-2 py-1.5 rounded-lg border border-[#543724]/15 text-[11px] font-mono bg-[#FFFDF8]"
                />
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    disabled={idx === 0}
                    onClick={() => moveSection(idx, -1)}
                    aria-label={`Đưa ${sec.titleVi} lên`}
                    className="p-1.5 rounded-lg border border-[#543724]/15 text-[#543724] hover:bg-[#F5EDE1] disabled:opacity-30 cursor-pointer disabled:cursor-not-allowed"
                  >
                    <ArrowUp className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    disabled={idx === homepageSections.length - 1}
                    onClick={() => moveSection(idx, 1)}
                    aria-label={`Đưa ${sec.titleVi} xuống`}
                    className="p-1.5 rounded-lg border border-[#543724]/15 text-[#543724] hover:bg-[#F5EDE1] disabled:opacity-30 cursor-pointer disabled:cursor-not-allowed"
                  >
                    <ArrowDown className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Dynamic Mega Menu Manager */}
      <section className="rounded-2xl border border-[#543724]/15 bg-[#FFFDF8] p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-sm font-semibold text-[#543724] inline-flex items-center gap-1.5">
              <Menu className="w-4 h-4 text-[#B88635]" /> Quản lý Mega Menu động (7 nhóm chính)
            </h2>
            <p className="text-xs text-[#543724]/65 mt-0.5">
              Đồng bộ tức thì giữa Mega Menu máy tính và Menu trượt trên điện thoại.
            </p>
          </div>
          <button
            type="button"
            onClick={resetMenuGroups}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-[#543724]/20 bg-white text-xs text-[#543724] hover:bg-[#F5EDE1] cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" /> Khôi phục mặc định
          </button>
        </div>

        <div className="divide-y divide-[#543724]/10 border border-[#543724]/10 rounded-xl bg-white overflow-hidden">
          {megaMenuGroups.map((group, idx) => (
            <div key={group.id} className="p-3.5 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-3 min-w-0">
                <span className="font-mono text-[11px] w-6 text-center text-[#543724]/50">
                  {String(idx + 1).padStart(2, '0')}
                </span>
                <button
                  type="button"
                  onClick={() => toggleMenuGroup(group.id)}
                  aria-pressed={group.enabled}
                  className={`shrink-0 px-2.5 py-1 rounded-full text-[11px] font-semibold cursor-pointer transition-colors ${
                    group.enabled
                      ? 'bg-[#B88635] text-[#FFFDF8]'
                      : 'bg-[#F5EDE1] text-[#543724]/60'
                  }`}
                >
                  {group.enabled ? 'Hiển thị' : 'Đã ẩn'}
                </button>
                <div className="min-w-0">
                  <p className={`text-xs font-semibold flex items-center gap-2 ${group.enabled ? 'text-[#2A1C12]' : 'text-[#543724]/50 line-through'}`}>
                    <span>{group.labelVi}</span>
                    {group.badge && (
                      <span className="px-1.5 py-0.5 rounded-full bg-[#F5EDE1] text-[#8A5A19] text-[10px]">
                        {group.badge}
                      </span>
                    )}
                  </p>
                  <p className="text-[11px] text-[#543724]/60 font-mono truncate">
                    {group.to} · {group.children.length} mục con
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-1">
                <button
                  type="button"
                  disabled={idx === 0}
                  onClick={() => moveMenuGroup(idx, -1)}
                  aria-label={`Đưa nhóm ${group.labelVi} lên`}
                  className="p-1.5 rounded-lg border border-[#543724]/15 text-[#543724] hover:bg-[#F5EDE1] disabled:opacity-30 cursor-pointer disabled:cursor-not-allowed"
                >
                  <ArrowUp className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  disabled={idx === megaMenuGroups.length - 1}
                  onClick={() => moveMenuGroup(idx, 1)}
                  aria-label={`Đưa nhóm ${group.labelVi} xuống`}
                  className="p-1.5 rounded-lg border border-[#543724]/15 text-[#543724] hover:bg-[#F5EDE1] disabled:opacity-30 cursor-pointer disabled:cursor-not-allowed"
                >
                  <ArrowDown className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};
