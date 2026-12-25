import React, { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Sparkles,
  Save,
  Send,
  Layers,
  AlertCircle,
  Eye,
  EyeOff,
  Plus,
  Trash2,
  Pipette,
  Sliders,
  Shapes,
  CheckCircle2,
  Scissors,
  Palette,
  Download,
  ImagePlus,
} from 'lucide-react';
import { Cake3DViewer } from '../components/Cake3DViewer.tsx';
import { estimateCakeDesign } from '../domain/engines.ts';
import { formatVnd } from '../domain/i18n.ts';
import { useApp } from '../context/AppContext.tsx';
import { authFetch } from '../lib/firebase.ts';
import { trackEvent } from '../lib/analytics.ts';
import {
  CAKE_SHAPE_PRESETS,
  deriveDietaryAndAllergens,
  FILLING_OPTIONS,
  FROSTING_OPTIONS,
  PIPING_PRESETS,
  SPONGE_OPTIONS,
  validateCakeStructure,
  type CakeTierConfig,
} from '../domain/cakeStudioEngine.ts';

const PALETTES = [
  { label: 'Champagne Gold', colorHex: '#F7EFE0', accentHex: '#C9963F' },
  { label: 'Cacao Velvet', colorHex: '#543724', accentHex: '#D8B27A' },
  { label: 'Matcha Olive', colorHex: '#DCE2D5', accentHex: '#35483D' },
  { label: 'Blush Rose', colorHex: '#F3E0DC', accentHex: '#9C5C57' },
];

type ToolTab = 'shapes' | 'structure' | 'piping' | 'layers';
type CanvasMode = '3d' | '2d' | 'cross';
type StudioMode = 'quick' | 'pro';

function makeTier(index: number, diameterCm: number, colorHex = '#F7EFE0', accentHex = '#C9963F'): CakeTierConfig {
  return {
    id: `tier-${index + 1}`,
    label: `Tầng ${index + 1}`,
    diameterCm,
    heightCm: 11,
    spongeLayers: 3,
    spacingCm: 0,
    colorHex,
    accentHex,
    sponge: 'vanilla_bean',
    filling: 'salted_caramel_fig',
    frosting: 'swiss_meringue',
    pipingId: 'PIP-022', // Classic Pearl
    visible: true,
  };
}

export const CakeStudioPage: React.FC = () => {
  const { locale, t, showToast } = useApp();
  const navigate = useNavigate();

  const [studioMode, setStudioMode] = useState<StudioMode>('pro');
  const [canvasMode, setCanvasMode] = useState<CanvasMode>('3d');
  const [toolTab, setToolTab] = useState<ToolTab>('shapes');

  const [title, setTitle] = useState('Bánh Kỷ Niệm Champagne Gold 2 Tầng');
  const [selectedPresetId, setSelectedPresetId] = useState(CAKE_SHAPE_PRESETS[4].id);
  const [tiers, setTiers] = useState<CakeTierConfig[]>([
    makeTier(0, 20, '#F7EFE0', '#C9963F'),
    makeTier(1, 14, '#F7EFE0', '#C9963F'),
  ]);
  const [selectedTierIdx, setSelectedTierIdx] = useState(0);
  const [shapeFamilyFilter, setShapeFamilyFilter] = useState('All');
  const [pipingCategoryFilter, setPipingCategoryFilter] = useState('All');

  const [boardSizeCm, setBoardSizeCm] = useState(28);
  const [standStyle, setStandStyle] = useState<'ceramic' | 'gold' | 'wood' | 'marble'>('gold');
  const [pipingColorHex, setPipingColorHex] = useState('#FFF9F0');
  const [pipingPressure, setPipingPressure] = useState(0.65);
  const [pipingDensity, setPipingDensity] = useState(7);
  const [decoration, setDecoration] = useState('botanical_gold');
  const [inscription, setInscription] = useState('BAKERA Reserve');
  const [eventDate, setEventDate] = useState('2026-12-30');
  const [fulfillmentType, setFulfillmentType] = useState<'delivery' | 'pickup'>('delivery');
  const [contactName, setContactName] = useState('');
  const [contactPhone, setContactPhone] = useState('');

  const [aiConcept, setAiConcept] = useState<{ source: string; text: string } | null>(null);
  const [aiLoading, setAiLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [referencePreview, setReferencePreview] = useState<string | null>(null);
  const [accessories, setAccessories] = useState<string[]>(['Nến ánh vàng']);

  const activePreset = useMemo(
    () => CAKE_SHAPE_PRESETS.find((p) => p.id === selectedPresetId) || CAKE_SHAPE_PRESETS[0],
    [selectedPresetId],
  );

  const activeTier = tiers[Math.min(selectedTierIdx, tiers.length - 1)] || tiers[0];
  const activePiping = useMemo(
    () => PIPING_PRESETS.find((p) => p.id === activeTier.pipingId) || PIPING_PRESETS[0],
    [activeTier.pipingId],
  );

  const shapeFamilies = useMemo(() => ['All', ...Array.from(new Set(CAKE_SHAPE_PRESETS.map((s) => s.family)))], []);
  const pipingCategories = useMemo(() => ['All', ...Array.from(new Set(PIPING_PRESETS.map((p) => p.category)))], []);

  const filteredShapes = useMemo(
    () => (shapeFamilyFilter === 'All' ? CAKE_SHAPE_PRESETS : CAKE_SHAPE_PRESETS.filter((s) => s.family === shapeFamilyFilter)),
    [shapeFamilyFilter],
  );
  const filteredPipings = useMemo(
    () => (pipingCategoryFilter === 'All' ? PIPING_PRESETS : PIPING_PRESETS.filter((p) => p.category === pipingCategoryFilter)),
    [pipingCategoryFilter],
  );

  const validation = useMemo(
    () => validateCakeStructure(tiers, boardSizeCm, activePreset.aspectRatio),
    [tiers, boardSizeCm, activePreset.aspectRatio],
  );
  const dietaryInfo = useMemo(() => deriveDietaryAndAllergens(tiers), [tiers]);

  const estimate = useMemo(
    () =>
      estimateCakeDesign({
        shape: activePreset.apiShape,
        sizeCm: tiers[0]?.diameterCm || 20,
        tiers: tiers.filter((x) => x.visible).length || 1,
        sponge: activeTier.sponge,
        filling: activeTier.filling,
        frosting: activeTier.frosting,
        decoration,
        dietaryFlags: [
          ...(dietaryInfo.isVegan ? ['Vegan'] : []),
          ...(dietaryInfo.isGlutenFree ? ['Gluten-Free'] : []),
          ...(dietaryInfo.isLowSugar ? ['Ít đường'] : []),
        ],
        fulfillmentType,
      }),
    [activePreset.apiShape, tiers, activeTier, decoration, dietaryInfo, fulfillmentType],
  );

  const applyPreset = (presetId: string) => {
    const p = CAKE_SHAPE_PRESETS.find((x) => x.id === presetId);
    if (!p) return;
    setSelectedPresetId(presetId);
    const nextTiers: CakeTierConfig[] = Array.from({ length: p.defaultTiers }).map((_, idx) => ({
      ...makeTier(idx, Math.max(12, p.defaultDiameterCm - idx * 4), activeTier.colorHex, activeTier.accentHex),
      heightCm: p.defaultHeightCm,
    }));
    setTiers(nextTiers);
    setSelectedTierIdx(0);
    setBoardSizeCm(Math.ceil((p.defaultDiameterCm + 6) / 2) * 2);
  };

  const updateTier = (idx: number, patch: Partial<CakeTierConfig>) => {
    setTiers((prev) => prev.map((tier, i) => (i === idx ? { ...tier, ...patch } : tier)));
  };

  const addTier = () => {
    if (tiers.length >= 4) {
      showToast('Hệ thống hỗ trợ tối đa 4 tầng để đảm bảo an toàn vận chuyển.', 'info');
      return;
    }
    const prevD = tiers[tiers.length - 1]?.diameterCm || 20;
    setTiers((prev) => [...prev, makeTier(prev.length, Math.max(12, prevD - 4), activeTier.colorHex, activeTier.accentHex)]);
    setSelectedTierIdx(tiers.length);
  };

  const removeTier = (idx: number) => {
    if (tiers.length <= 1) return;
    setTiers((prev) => prev.filter((_, i) => i !== idx));
    setSelectedTierIdx(0);
  };

  const viewerShape: 'round' | 'square' | 'heart' | 'hexagon' | 'oval' | 'star' | 'flower' | 'dome' =
    activePreset.baseGeometry === 'oval'
      ? 'oval'
      : activePreset.baseGeometry === 'star'
        ? 'star'
        : activePreset.baseGeometry === 'flower'
          ? 'flower'
          : activePreset.baseGeometry === 'dome'
            ? 'dome'
            : activePreset.apiShape;

  const handleAiConcept = async () => {
    setAiLoading(true);
    try {
      const res = await fetch('/api/ai/cake-concept', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          shape: activePreset.apiShape,
          sizeCm: tiers[0]?.diameterCm || 20,
          tiers: tiers.length,
          sponge: activeTier.sponge,
          filling: activeTier.filling,
          frosting: activeTier.frosting,
          decoration,
          dietaryNotes: dietaryInfo.isVegan ? 'Vegan' : dietaryInfo.isLowSugar ? 'Ít đường' : '',
          inscription,
          locale,
        }),
      });
      const data = await res.json();
      if (!res.ok) showToast(data.error || 'Không thể tạo gợi ý AI lúc này.', 'error');
      else setAiConcept(data);
    } catch {
      showToast('Lỗi kết nối dịch vụ AI.', 'error');
    } finally {
      setAiLoading(false);
    }
  };

  const handleSaveDesign = async (andRequestQuote: boolean) => {
    if (andRequestQuote) {
      if (contactName.trim().length < 2) {
        showToast('Vui lòng nhập tên liên hệ để nhận báo giá.', 'error');
        return;
      }
      if (contactPhone.trim().length < 8) {
        showToast('Vui lòng nhập số điện thoại hợp lệ (tối thiểu 8 ký tự).', 'error');
        return;
      }
    }
    setSaving(true);
    try {
      const res = await authFetch('/api/cake-designs', {
        method: 'POST',
        body: JSON.stringify({
          title,
          shape: activePreset.apiShape,
          sizeCm: tiers[0]?.diameterCm || 20,
          tiers: tiers.filter((x) => x.visible).length || 1,
          sponge: activeTier.sponge,
          filling: activeTier.filling,
          frosting: activeTier.frosting,
          decoration,
          colorHex: activeTier.colorHex,
          accentHex: activeTier.accentHex,
          inscription,
          budgetVnd: estimate.estimatedPriceVnd,
          eventDate,
          dietaryNotes: [
            dietaryInfo.isVegan ? 'Thuần chay' : '',
            dietaryInfo.isGlutenFree ? 'Không gluten' : '',
            dietaryInfo.isLowSugar ? 'Ít đường' : '',
          ].filter(Boolean).join(', '),
          allergenNotes: dietaryInfo.allergens.join(', ') || 'Không dị ứng chính',
          fulfillmentType,
          aiConceptNote: aiConcept?.text || '',
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        showToast(data.error || 'Lưu thiết kế thất bại.', 'error');
        return;
      }
      showToast(`Đã lưu thiết kế Cake Studio 3.0 #${data.design.id}.`, 'success');

      if (andRequestQuote) {
        const reqRes = await authFetch('/api/cake-requests', {
          method: 'POST',
          body: JSON.stringify({
            customerName: contactName.trim(),
            customerPhone: contactPhone.trim(),
            title,
            eventDate,
            city: 'TP. Hồ Chí Minh',
            district: 'Trung tâm',
            servings: validation.estimatedServings,
            budgetMinVnd: Math.round(estimate.estimatedPriceVnd * 0.9),
            budgetMaxVnd: Math.round(estimate.estimatedPriceVnd * 1.15),
            designId: data.design.id,
            specifications: {
              preset: activePreset.nameVi,
              piping: activePiping.nameVi,
              standStyle,
              boardSizeCm,
              tiers,
              inscription,
              accessories,
              hasReferenceImage: Boolean(referencePreview),
            },
          }),
        });
        if (reqRes.ok) {
          showToast('Đã gửi yêu cầu báo giá kèm thông số 3D chi tiết!', 'success');
          navigate('/cake-request');
        }
      }
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="max-w-[1440px] mx-auto px-4 sm:px-6 py-6 space-y-5 pb-24 lg:pb-12">
      {/* Top Studio Toolbar */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-[#D4A657]/30 pb-4">
        <div>
          <p className="text-xs font-semibold gold-text-foil tracking-wide">
            BAKERA CAKE STUDIO 3.0 · {CAKE_SHAPE_PRESETS.length} HÌNH DÁNG · {PIPING_PRESETS.length} MẪU BẮT KEM
          </p>
          <h1 className="font-editorial text-2xl sm:text-3xl font-semibold text-[#2A1C12]">{t.cakeStudioTitle}</h1>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex p-1 bg-[#F5EDE1] rounded-lg">
            <button
              type="button"
              onClick={() => setStudioMode('quick')}
              className={`px-3 py-1.5 text-xs font-semibold rounded-md cursor-pointer ${
                studioMode === 'quick' ? 'bg-[#543724] text-[#FFFDF8]' : 'text-[#543724]'
              }`}
            >
              Quick Design
            </button>
            <button
              type="button"
              onClick={() => setStudioMode('pro')}
              className={`px-3 py-1.5 text-xs font-semibold rounded-md cursor-pointer ${
                studioMode === 'pro' ? 'bg-[#543724] text-[#FFFDF8]' : 'text-[#543724]'
              }`}
            >
              Pro Studio
            </button>
          </div>

          <div className="inline-flex p-1 bg-[#F5EDE1] rounded-lg">
            <button
              type="button"
              onClick={() => setCanvasMode('3d')}
              className={`px-3 py-1.5 text-xs font-semibold rounded-md cursor-pointer ${
                canvasMode === '3d' ? 'bg-[#B88635] text-[#FFFDF8]' : 'text-[#543724]'
              }`}
            >
              3D
            </button>
            <button
              type="button"
              onClick={() => setCanvasMode('2d')}
              className={`px-3 py-1.5 text-xs font-semibold rounded-md cursor-pointer ${
                canvasMode === '2d' ? 'bg-[#B88635] text-[#FFFDF8]' : 'text-[#543724]'
              }`}
            >
              2D Elevation
            </button>
            <button
              type="button"
              onClick={() => setCanvasMode('cross')}
              className={`px-3 py-1.5 text-xs font-semibold rounded-md cursor-pointer inline-flex items-center gap-1 ${
                canvasMode === 'cross' ? 'bg-[#B88635] text-[#FFFDF8]' : 'text-[#543724]'
              }`}
            >
              <Scissors className="w-3 h-3" /> Mặt cắt
            </button>
          </div>
        </div>
      </div>

      {/* Main 3-Column Studio Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* LEFT TOOL PANEL */}
        {studioMode === 'pro' && (
          <aside className="lg:col-span-3 gold-card rounded-2xl p-4 space-y-4 order-2 lg:order-1">
            <div className="grid grid-cols-4 gap-1 bg-[#F5EDE1] p-1 rounded-lg">
              {([
                ['shapes', Shapes, 'Hình'],
                ['structure', Sliders, 'Nhân'],
                ['piping', Pipette, 'Kem'],
                ['layers', Layers, 'Tầng'],
              ] as const).map(([id, Icon, label]) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => setToolTab(id)}
                  className={`py-2 px-1 rounded-md text-[11px] font-medium flex flex-col items-center gap-1 cursor-pointer ${
                    toolTab === id ? 'bg-white text-[#543724] shadow-sm font-semibold' : 'text-[#543724]/70'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  {label}
                </button>
              ))}
            </div>

            {toolTab === 'shapes' && (
              <div className="space-y-3">
                <select
                  value={shapeFamilyFilter}
                  onChange={(e) => setShapeFamilyFilter(e.target.value)}
                  className="w-full px-3 py-2 text-xs rounded-lg border border-[#543724]/20 bg-white"
                >
                  {shapeFamilies.map((f) => (
                    <option key={f} value={f}>{f === 'All' ? `Tất cả (${CAKE_SHAPE_PRESETS.length} mẫu)` : f}</option>
                  ))}
                </select>
                <div className="max-h-[420px] overflow-y-auto space-y-1.5 pr-1">
                  {filteredShapes.map((p) => (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => applyPreset(p.id)}
                      className={`w-full text-left px-3 py-2 rounded-lg border text-xs cursor-pointer transition-colors ${
                        selectedPresetId === p.id
                          ? 'border-[#B88635] bg-[#FFF6E5] text-[#2A1C12] font-semibold'
                          : 'border-[#543724]/10 bg-white hover:bg-[#F5EDE1]/60'
                      }`}
                    >
                      <div className="flex justify-between">
                        <span className="truncate">{p.nameVi}</span>
                        <span className="font-mono text-[10px] text-[#B88635] shrink-0 ml-1">{p.defaultTiers}T</span>
                      </div>
                      <p className="text-[10px] text-[#543724]/60">{p.family} · {p.defaultDiameterCm}×{p.defaultHeightCm}cm</p>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {toolTab === 'structure' && (
              <div className="space-y-3 text-xs">
                <p className="font-semibold text-[#543724]">Cấu trúc cho {activeTier.label}</p>
                <div className="space-y-1">
                  <label className="text-[#543724]/70">Cốt bánh (Sponge)</label>
                  <select
                    value={activeTier.sponge}
                    onChange={(e) => updateTier(selectedTierIdx, { sponge: e.target.value })}
                    className="w-full px-2.5 py-2 rounded-lg border border-[#543724]/20 bg-white"
                  >
                    {SPONGE_OPTIONS.map((o) => <option key={o.id} value={o.id}>{o.labelVi}</option>)}
                  </select>
                </div>
                <div className="space-y-1">
                  <label className="text-[#543724]/70">Nhân giữa (Filling)</label>
                  <select
                    value={activeTier.filling}
                    onChange={(e) => updateTier(selectedTierIdx, { filling: e.target.value })}
                    className="w-full px-2.5 py-2 rounded-lg border border-[#543724]/20 bg-white"
                  >
                    {FILLING_OPTIONS.map((o) => <option key={o.id} value={o.id}>{o.labelVi}</option>)}
                  </select>
                </div>
                <div className="space-y-1">
                  <label className="text-[#543724]/70">Lớp phủ ngoài (Frosting)</label>
                  <select
                    value={activeTier.frosting}
                    onChange={(e) => updateTier(selectedTierIdx, { frosting: e.target.value })}
                    className="w-full px-2.5 py-2 rounded-lg border border-[#543724]/20 bg-white"
                  >
                    {FROSTING_OPTIONS.map((o) => <option key={o.id} value={o.id}>{o.labelVi}</option>)}
                  </select>
                </div>
                <div className="space-y-1">
                  <div className="flex justify-between">
                    <span className="text-[#543724]/70">Số lớp cốt bánh</span>
                    <span className="font-mono">{activeTier.spongeLayers} lớp</span>
                  </div>
                  <input
                    type="range"
                    min={2}
                    max={5}
                    value={activeTier.spongeLayers}
                    onChange={(e) => updateTier(selectedTierIdx, { spongeLayers: Number(e.target.value) })}
                    className="w-full accent-[#543724]"
                  />
                </div>
                <div className="p-3 rounded-lg bg-[#F5EDE1]/70 space-y-1">
                  <p className="font-semibold text-[#543724]">Dị ứng thực tế từ nguyên liệu</p>
                  <p className="text-[11px] text-[#543724]/80">
                    {dietaryInfo.allergens.length > 0 ? dietaryInfo.allergens.join(', ') : 'Không chứa dị ứng chính'}
                  </p>
                  <p className="text-[11px] text-[#35483D]">
                    Vegan: {dietaryInfo.isVegan ? 'Có' : 'Không'} · Không gluten: {dietaryInfo.isGlutenFree ? 'Có' : 'Không'}
                  </p>
                </div>
              </div>
            )}

            {toolTab === 'piping' && (
              <div className="space-y-3 text-xs">
                <select
                  value={pipingCategoryFilter}
                  onChange={(e) => setPipingCategoryFilter(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-[#543724]/20 bg-white"
                >
                  {pipingCategories.map((c) => (
                    <option key={c} value={c}>{c === 'All' ? `Tất cả (${PIPING_PRESETS.length} mẫu bắt kem)` : c}</option>
                  ))}
                </select>
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="text-[10px] text-[#543724]/70">Màu kem bắt</label>
                    <input
                      type="color"
                      value={pipingColorHex}
                      onChange={(e) => setPipingColorHex(e.target.value)}
                      className="w-full h-8 rounded border border-[#543724]/20 cursor-pointer"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] text-[#543724]/70">Áp lực ({Math.round(pipingPressure * 100)}%)</label>
                    <input
                      type="range"
                      min={0.2}
                      max={1}
                      step={0.05}
                      value={pipingPressure}
                      onChange={(e) => setPipingPressure(Number(e.target.value))}
                      className="w-full accent-[#B88635] mt-2"
                    />
                  </div>
                </div>
                <div className="max-h-[300px] overflow-y-auto space-y-1.5 pr-1">
                  {filteredPipings.map((p) => (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => updateTier(selectedTierIdx, { pipingId: p.id })}
                      className={`w-full text-left px-3 py-2 rounded-lg border cursor-pointer ${
                        activeTier.pipingId === p.id
                          ? 'border-[#B88635] bg-[#FFF6E5] font-semibold'
                          : 'border-[#543724]/10 bg-white hover:bg-[#F5EDE1]/60'
                      }`}
                    >
                      <div className="flex justify-between">
                        <span className="truncate">{p.nameVi}</span>
                        <span className="font-mono text-[10px] text-[#B88635]">#{p.nozzleCode}</span>
                      </div>
                      <p className="text-[10px] text-[#543724]/60">{p.nozzleType} · {p.strokeWidthMm}mm · mật độ {p.density}</p>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {toolTab === 'layers' && (
              <div className="space-y-3 text-xs">
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-[#543724]">Các tầng bánh ({tiers.length}/4)</span>
                  <button
                    type="button"
                    onClick={addTier}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-[#543724] text-[#FFFDF8] cursor-pointer"
                  >
                    <Plus className="w-3 h-3" /> Thêm tầng
                  </button>
                </div>
                <div className="space-y-2">
                  {tiers.map((tier, idx) => (
                    <div
                      key={tier.id}
                      onClick={() => setSelectedTierIdx(idx)}
                      className={`p-2.5 rounded-lg border cursor-pointer flex items-center justify-between gap-2 ${
                        selectedTierIdx === idx ? 'border-[#B88635] bg-[#FFF6E5]' : 'border-[#543724]/10 bg-white'
                      }`}
                    >
                      <div className="min-w-0">
                        <p className="font-semibold text-[#2A1C12] truncate">{tier.label}</p>
                        <p className="font-mono text-[10px] text-[#543724]/65">
                          Ø{tier.diameterCm}cm · H{tier.heightCm}cm · {tier.spongeLayers} lớp
                        </p>
                      </div>
                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            updateTier(idx, { visible: !tier.visible });
                          }}
                          className="p-1 rounded hover:bg-[#F5EDE1] cursor-pointer"
                          aria-label="Toggle tier visibility"
                        >
                          {tier.visible ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5 opacity-40" />}
                        </button>
                        {tiers.length > 1 && (
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              removeTier(idx);
                            }}
                            className="p-1 rounded hover:bg-[#8B261D]/10 text-[#8B261D] cursor-pointer"
                            aria-label="Remove tier"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </aside>
        )}

        {/* CENTRAL INTERACTIVE CANVAS */}
        <section className={`${studioMode === 'pro' ? 'lg:col-span-6' : 'lg:col-span-8'} space-y-4 order-1 lg:order-2`}>
          {canvasMode === '3d' ? (
            <Cake3DViewer
              config={{
                shape: viewerShape,
                sizeCm: tiers[0]?.diameterCm || 20,
                tiers: tiers.filter((x) => x.visible).length || 1,
                colorHex: activeTier.colorHex,
                accentHex: activeTier.accentHex,
                decoration,
                inscription,
                boardSizeCm,
                standStyle,
                pipingPattern: activePiping.pattern,
                pipingColorHex,
                showCrossSection: false,
                tierConfigs: tiers.map((t) => ({
                  diameterCm: t.diameterCm,
                  heightCm: t.heightCm,
                  spacingCm: t.spacingCm,
                  colorHex: t.colorHex,
                  accentHex: t.accentHex,
                  spongeColorHex: SPONGE_OPTIONS.find((s) => s.id === t.sponge)?.colorHex,
                  fillingColorHex: FILLING_OPTIONS.find((f) => f.id === t.filling)?.colorHex,
                  visible: t.visible,
                })),
              }}
            />
          ) : canvasMode === 'cross' ? (
            /* Structural Cross-Section Visualization */
            <div className="h-[480px] rounded-2xl bg-[#FFFDF8] border border-[#D4A657]/40 p-6 flex flex-col justify-between">
              <div className="flex items-center justify-between text-xs text-[#543724]">
                <span className="font-semibold">Mặt cắt cấu trúc nội bộ ({activeTier.label})</span>
                <span className="font-mono">{activeTier.spongeLayers} lớp cốt · Ø{activeTier.diameterCm}cm × {activeTier.heightCm}cm</span>
              </div>
              <svg viewBox="0 0 420 260" className="w-full h-full max-h-[340px]">
                {/* Frosting outer coat */}
                <rect x="70" y="30" width="280" height="200" rx="10" fill={activeTier.colorHex} stroke="#543724" strokeWidth="2" />
                {/* Internal alternating sponge + filling layers */}
                {Array.from({ length: activeTier.spongeLayers }).map((_, idx) => {
                  const totalH = 176;
                  const unitH = totalH / (activeTier.spongeLayers * 2 - 1);
                  const spongeColor = SPONGE_OPTIONS.find((s) => s.id === activeTier.sponge)?.colorHex || '#F3DFB5';
                  const fillingColor = FILLING_OPTIONS.find((f) => f.id === activeTier.filling)?.colorHex || '#B87B3B';
                  const ySponge = 42 + idx * unitH * 2;
                  return (
                    <g key={idx}>
                      <rect x="86" y={ySponge} width="248" height={unitH} rx="3" fill={spongeColor} stroke="#543724" strokeWidth="0.7" />
                      {idx < activeTier.spongeLayers - 1 && (
                        <rect x="86" y={ySponge + unitH} width="248" height={unitH} fill={fillingColor} />
                      )}
                    </g>
                  );
                })}
                <rect x="45" y="230" width="330" height="14" rx="4" fill="#D4A657" />
                <text x="210" y="256" textAnchor="middle" fontSize="11" fill="#543724" fontFamily="monospace">
                  Đế bánh {boardSizeCm}cm · Stand: {standStyle}
                </text>
              </svg>
              <div className="flex flex-wrap gap-4 text-[11px] text-[#543724]/80">
                <span>Cốt: <strong>{SPONGE_OPTIONS.find((s) => s.id === activeTier.sponge)?.labelVi}</strong></span>
                <span>Nhân: <strong>{FILLING_OPTIONS.find((f) => f.id === activeTier.filling)?.labelVi}</strong></span>
                <span>Phủ: <strong>{FROSTING_OPTIONS.find((f) => f.id === activeTier.frosting)?.labelVi}</strong></span>
              </div>
            </div>
          ) : (
            /* 2D Elevation Blueprint */
            <div className="h-[480px] rounded-2xl bg-[#F5EDE1] border border-[#543724]/15 flex flex-col items-center justify-center p-6">
              <svg viewBox="0 0 420 340" className="w-full max-w-md h-full">
                <rect x="85" y="290" width="250" height="14" rx="4" fill={standStyle === 'gold' ? '#D4A657' : '#C4B49D'} />
                <rect x="180" y="304" width="60" height="26" rx="4" fill="#B6A38A" />
                {tiers.filter((x) => x.visible).map((tier, idx) => {
                  const w = Math.max(90, tier.diameterCm * 8);
                  const h = Math.max(36, tier.heightCm * 4.5);
                  const x = 210 - w / 2;
                  const yOffset = tiers.slice(0, idx).reduce((s, prev) => s + Math.max(36, prev.heightCm * 4.5) + prev.spacingCm * 2, 0);
                  const y = 290 - yOffset - h;
                  return (
                    <g key={tier.id}>
                      <rect x={x} y={y} width={w} height={h} rx={activePreset.apiShape === 'round' ? 6 : 2} fill={tier.colorHex} stroke="#543724" strokeWidth="1.5" />
                      <line x1={x} y1={y + 6} x2={x + w} y2={y + 6} stroke={tier.accentHex} strokeWidth="4" />
                      <text x="210" y={y + h / 2 + 4} textAnchor="middle" fontSize="11" fill="#543724" fontFamily="monospace">
                        {tier.label}: Ø{tier.diameterCm}×{tier.heightCm}cm
                      </text>
                    </g>
                  );
                })}
                <text x="210" y="26" textAnchor="middle" fontSize="13" fill="#543724" fontFamily="Georgia, serif">
                  “{inscription || 'BAKERA'}” · {activePreset.nameVi}
                </text>
              </svg>
            </div>
          )}

          {/* Live Summary & Feasibility Strip */}
          <div className="p-5 rounded-2xl gold-card space-y-3">
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div>
                <p className="text-[11px] text-[#543724]/60">Ước tính giá</p>
                <p className="font-mono text-base font-semibold text-[#543724] tabular-nums">{formatVnd(estimate.estimatedPriceVnd, locale)}</p>
              </div>
              <div>
                <p className="text-[11px] text-[#543724]/60">Đặt cọc (40%)</p>
                <p className="font-mono text-base font-semibold text-[#B88635] tabular-nums">{formatVnd(estimate.deposit40Vnd, locale)}</p>
              </div>
              <div>
                <p className="text-[11px] text-[#543724]/60">Khẩu phần / KL</p>
                <p className="font-mono text-base font-semibold text-[#2A1C12] tabular-nums">
                  ~{validation.estimatedServings} · {validation.estimatedWeightKg}kg
                </p>
              </div>
              <div>
                <p className="text-[11px] text-[#543724]/60">Thời gian làm</p>
                <p className="font-mono text-base font-semibold text-[#35483D] tabular-nums">{estimate.estimatedLeadHours} giờ</p>
              </div>
            </div>

            <div className="p-3 rounded-xl bg-[#F5EDE1]/70 text-xs text-[#543724]/85 space-y-1">
              <div className="flex items-center gap-2 font-semibold">
                {validation.feasible ? (
                  <CheckCircle2 className="w-4 h-4 text-[#35483D]" />
                ) : (
                  <AlertCircle className="w-4 h-4 text-[#8B261D]" />
                )}
                <span>{validation.feasible ? 'Cấu trúc vật lý khả thi' : 'Cần điều chỉnh tỷ lệ các tầng'}</span>
              </div>
              {validation.warnings.map((w, i) => (
                <p key={i} className="text-[11px] pl-6 text-[#543724]/75">• {w}</p>
              ))}
            </div>

            {aiConcept && (
              <div className="p-3.5 rounded-xl border border-[#D4A657]/45 bg-[#FFFDF8] space-y-1">
                <p className="text-xs font-semibold text-[#B88635]">
                  Gợi ý nghệ nhân ({aiConcept.source === 'gemini' ? 'Gemini AI' : 'BAKERA Rule Engine'})
                </p>
                <p className="text-xs text-[#2A1C12] leading-relaxed">{aiConcept.text}</p>
              </div>
            )}
          </div>
        </section>

        {/* RIGHT PROPERTIES & ACTIONS PANEL */}
        <aside className={`${studioMode === 'pro' ? 'lg:col-span-3' : 'lg:col-span-4'} p-5 rounded-2xl gold-card space-y-4 order-3`}>
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-[#543724]">Tên thiết kế</label>
            <input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full px-3 py-2 text-xs rounded-lg border border-[#543724]/20 bg-white"
            />
          </div>

          <div className="space-y-2.5 p-3 rounded-xl bg-[#F5EDE1]/55 border border-[#543724]/10 text-xs">
            <p className="font-semibold text-[#543724]">Chỉnh sửa độc lập: {activeTier.label}</p>
            <div>
              <div className="flex justify-between">
                <span>Đường kính</span>
                <span className="font-mono">{activeTier.diameterCm} cm</span>
              </div>
              <input
                type="range"
                min={12}
                max={36}
                step={2}
                value={activeTier.diameterCm}
                onChange={(e) => updateTier(selectedTierIdx, { diameterCm: Number(e.target.value) })}
                className="w-full accent-[#543724]"
              />
            </div>
            <div>
              <div className="flex justify-between">
                <span>Chiều cao</span>
                <span className="font-mono">{activeTier.heightCm} cm</span>
              </div>
              <input
                type="range"
                min={6}
                max={18}
                step={1}
                value={activeTier.heightCm}
                onChange={(e) => updateTier(selectedTierIdx, { heightCm: Number(e.target.value) })}
                className="w-full accent-[#543724]"
              />
            </div>
            {selectedTierIdx > 0 && (
              <div>
                <div className="flex justify-between">
                  <span>Khoảng trụ tách tầng</span>
                  <span className="font-mono">{activeTier.spacingCm} cm</span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={8}
                  step={1}
                  value={activeTier.spacingCm}
                  onChange={(e) => updateTier(selectedTierIdx, { spacingCm: Number(e.target.value) })}
                  className="w-full accent-[#B88635]"
                />
              </div>
            )}
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-[#543724] flex items-center gap-1.5">
              <Palette className="w-3.5 h-3.5" /> Bảng màu kem
            </label>
            <div className="grid grid-cols-2 gap-1.5">
              {PALETTES.map((p) => (
                <button
                  key={p.label}
                  type="button"
                  onClick={() => updateTier(selectedTierIdx, { colorHex: p.colorHex, accentHex: p.accentHex })}
                  className={`flex items-center gap-1.5 px-2.5 py-2 rounded-lg border text-[11px] cursor-pointer ${
                    activeTier.colorHex === p.colorHex ? 'border-[#B88635] bg-[#FFF6E5] font-semibold' : 'border-[#543724]/15 bg-white'
                  }`}
                >
                  <span className="w-3.5 h-3.5 rounded-full border border-black/15" style={{ backgroundColor: p.colorHex }} />
                  <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: p.accentHex }} />
                  <span className="truncate">{p.label}</span>
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2 text-xs">
            <div>
              <label className="text-[11px] font-semibold text-[#543724]">Chân đế (Stand)</label>
              <select
                value={standStyle}
                onChange={(e) => setStandStyle(e.target.value as 'ceramic' | 'gold' | 'wood' | 'marble')}
                className="w-full mt-1 px-2 py-2 rounded-lg border border-[#543724]/20 bg-white"
              >
                <option value="gold">Vàng Champagne</option>
                <option value="ceramic">Gốm kem</option>
                <option value="marble">Đá cẩm thạch</option>
                <option value="wood">Gỗ óc chó</option>
              </select>
            </div>
            <div>
              <label className="text-[11px] font-semibold text-[#543724]">Đế lót ({boardSizeCm}cm)</label>
              <input
                type="range"
                min={18}
                max={42}
                step={2}
                value={boardSizeCm}
                onChange={(e) => setBoardSizeCm(Number(e.target.value))}
                className="w-full accent-[#543724] mt-3"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2 text-xs">
            <div>
              <label className="text-[11px] font-semibold text-[#543724]">Trang trí</label>
              <select
                value={decoration}
                onChange={(e) => setDecoration(e.target.value)}
                className="w-full mt-1 px-2 py-2 rounded-lg border border-[#543724]/20 bg-white"
              >
                <option value="botanical_gold">Thảo mộc & Vàng lá</option>
                <option value="fresh_berries_fig">Sung & Berry tươi</option>
                <option value="macaron_crown">Vương miện Macaron</option>
                <option value="minimal_ribbon">Tối giản ruy băng</option>
              </select>
            </div>
            <div>
              <label className="text-[11px] font-semibold text-[#543724]">Mật độ kem</label>
              <input
                type="range"
                min={1}
                max={10}
                value={pipingDensity}
                onChange={(e) => setPipingDensity(Number(e.target.value))}
                className="w-full accent-[#B88635] mt-3"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2 text-xs">
            <div>
              <label className="text-[11px] font-semibold text-[#543724]">Chữ trên bánh</label>
              <input
                value={inscription}
                maxLength={36}
                onChange={(e) => setInscription(e.target.value)}
                className="w-full mt-1 px-2.5 py-2 rounded-lg border border-[#543724]/20 bg-white"
              />
            </div>
            <div>
              <label className="text-[11px] font-semibold text-[#543724]">Ngày nhận</label>
              <input
                type="date"
                value={eventDate}
                onChange={(e) => setEventDate(e.target.value)}
                className="w-full mt-1 px-2 py-2 rounded-lg border border-[#543724]/20 bg-white font-mono"
              />
            </div>
          </div>

          <div className="space-y-2 pt-2">
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setFulfillmentType('delivery')}
                className={`py-1.5 text-[11px] font-semibold rounded-lg border cursor-pointer ${
                  fulfillmentType === 'delivery' ? 'border-[#543724] bg-[#543724] text-[#FFFDF8]' : 'border-[#543724]/20 bg-white'
                }`}
              >
                Giao lạnh
              </button>
              <button
                type="button"
                onClick={() => setFulfillmentType('pickup')}
                className={`py-1.5 text-[11px] font-semibold rounded-lg border cursor-pointer ${
                  fulfillmentType === 'pickup' ? 'border-[#543724] bg-[#543724] text-[#FFFDF8]' : 'border-[#543724]/20 bg-white'
                }`}
              >
                Nhận tại tiệm
              </button>
            </div>

            {/* Accessories & Reference Image (Offline-safe) */}
            <div className="pt-2 border-t border-[#543724]/10 space-y-2 text-[11px]">
              <p className="font-semibold text-[#543724]">Phụ kiện đi kèm</p>
              <div className="flex flex-wrap gap-1.5">
                {['Nến ánh vàng', 'Topper Happy Birthday', 'Hoa tươi', 'Trái cây tươi', 'Thiệp viết tay'].map((acc) => {
                  const active = accessories.includes(acc);
                  return (
                    <button
                      key={acc}
                      type="button"
                      onClick={() => setAccessories((prev) => (active ? prev.filter((x) => x !== acc) : [...prev, acc]))}
                      className={`px-2 py-1 rounded border cursor-pointer ${
                        active ? 'bg-[#35483D] text-white border-[#35483D]' : 'bg-white text-[#543724] border-[#543724]/20'
                      }`}
                    >
                      {acc}
                    </button>
                  );
                })}
              </div>
              <div className="flex items-center gap-2 pt-1">
                <label className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-dashed border-[#B88635] text-[#543724] cursor-pointer hover:bg-[#FFF6E5]">
                  <ImagePlus className="w-3.5 h-3.5 text-[#B88635]" />
                  <span>{referencePreview ? 'Đổi ảnh mẫu' : 'Tải ảnh mẫu'}</span>
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (!file) return;
                      const reader = new FileReader();
                      reader.onload = () => setReferencePreview(typeof reader.result === 'string' ? reader.result : null);
                      reader.readAsDataURL(file);
                      trackEvent('cake_design_action', { action: 'upload_reference' });
                    }}
                  />
                </label>
                {referencePreview && (
                  <img src={referencePreview} alt="Ảnh mẫu tham khảo" className="w-9 h-9 rounded object-cover border border-[#D4A657]/50" />
                )}
              </div>
            </div>

            <button
              type="button"
              onClick={() => {
                const payload = {
                  title,
                  preset: activePreset.nameVi,
                  standStyle,
                  boardSizeCm,
                  tiers,
                  decoration,
                  accessories,
                  inscription,
                  eventDate,
                  servings: validation.estimatedServings,
                  estimatedPriceVnd: estimate.estimatedPriceVnd,
                };
                const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
                const url = URL.createObjectURL(blob);
                const a = document.createElement('a');
                a.href = url;
                a.download = `bakera-cake-spec-${Date.now()}.json`;
                a.click();
                URL.revokeObjectURL(url);
                trackEvent('cake_design_action', { action: 'export_spec' });
                showToast('Đã xuất bản vẽ thông số thiết kế bánh (JSON).', 'success');
              }}
              className="w-full py-2 rounded-lg border border-[#543724]/20 bg-white text-[#543724] text-xs font-medium inline-flex items-center justify-center gap-1.5 hover:bg-[#F5EDE1] cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" /> Xuất thông số thiết kế
            </button>

            <button
              type="button"
              disabled={aiLoading}
              onClick={handleAiConcept}
              className="w-full py-2.5 rounded-lg border border-[#D4A657] text-[#543724] text-xs font-semibold hover:bg-[#FFF6E5] inline-flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <Sparkles className="w-3.5 h-3.5 text-[#B88635]" />
              {aiLoading ? 'Đang tạo gợi ý...' : 'Gợi ý Concept AI'}
            </button>

            <div className="grid grid-cols-2 gap-2">
              <input
                type="text"
                value={contactName}
                onChange={(e) => setContactName(e.target.value)}
                placeholder="Tên nhận báo giá"
                aria-label="Tên nhận báo giá"
                className="px-2.5 py-2 rounded-lg border border-[#543724]/20 bg-white text-xs text-[#2A1C12] placeholder:text-[#7A6A5B]/70"
              />
              <input
                type="tel"
                value={contactPhone}
                onChange={(e) => setContactPhone(e.target.value)}
                placeholder="SĐT nhận báo giá"
                aria-label="Số điện thoại nhận báo giá"
                className="px-2.5 py-2 rounded-lg border border-[#543724]/20 bg-white text-xs text-[#2A1C12] placeholder:text-[#7A6A5B]/70"
              />
            </div>

            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                disabled={saving}
                onClick={() => handleSaveDesign(false)}
                className="py-2.5 rounded-lg bg-[#F5EDE1] text-[#543724] text-xs font-semibold hover:bg-[#543724]/15 inline-flex items-center justify-center gap-1 cursor-pointer"
              >
                <Save className="w-3.5 h-3.5" /> Lưu
              </button>
              <button
                type="button"
                disabled={saving}
                onClick={() => handleSaveDesign(true)}
                className="py-2.5 rounded-lg gold-cta text-xs font-semibold inline-flex items-center justify-center gap-1 cursor-pointer"
              >
                <Send className="w-3.5 h-3.5 text-[#EBD29B]" /> Báo giá
              </button>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
};
