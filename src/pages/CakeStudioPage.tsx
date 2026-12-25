import React, { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Sparkles, Save, Send, Layers, AlertCircle } from 'lucide-react';
import { Cake3DViewer } from '../components/Cake3DViewer.tsx';
import { estimateCakeDesign } from '../domain/engines.ts';
import { formatVnd } from '../domain/i18n.ts';
import { useApp } from '../context/AppContext.tsx';
import { authFetch } from '../lib/firebase.ts';

const PALETTES = [
  { label: 'Ivory & Caramel', colorHex: '#F5EDE1', accentHex: '#B98246' },
  { label: 'Cacao Velvet', colorHex: '#543724', accentHex: '#D8B27A' },
  { label: 'Matcha Olive', colorHex: '#DCE2D5', accentHex: '#35483D' },
  { label: 'Blush Rose', colorHex: '#F3E0DC', accentHex: '#9C5C57' },
];

export const CakeStudioPage: React.FC = () => {
  const { locale, t, showToast } = useApp();
  const navigate = useNavigate();

  const [title, setTitle] = useState('Bánh Kỷ Niệm Kem Bơ Sung & Caramel');
  const [shape, setShape] = useState<'round' | 'square' | 'heart' | 'hexagon'>('round');
  const [sizeCm, setSizeCm] = useState(20);
  const [tiers, setTiers] = useState(2);
  const [sponge, setSponge] = useState('vanilla_bean');
  const [filling, setFilling] = useState('salted_caramel_fig');
  const [frosting, setFrosting] = useState('swiss_meringue');
  const [decoration, setDecoration] = useState('botanical_gold');
  const [colorHex, setColorHex] = useState('#F5EDE1');
  const [accentHex, setAccentHex] = useState('#B98246');
  const [inscription, setInscription] = useState('Happy Birthday');
  const [eventDate, setEventDate] = useState('2026-12-30');
  const [dietaryNotes, setDietaryNotes] = useState('Ít đường 50%');
  const [allergenNotes, setAllergenNotes] = useState('Không đậu phộng');
  const [fulfillmentType, setFulfillmentType] = useState<'delivery' | 'pickup'>('delivery');
  const [viewMode, setViewMode] = useState<'3d' | '2d'>('3d');

  const [aiConcept, setAiConcept] = useState<{ source: string; text: string } | null>(null);
  const [aiLoading, setAiLoading] = useState(false);
  const [saving, setSaving] = useState(false);

  const estimate = useMemo(
    () =>
      estimateCakeDesign({
        shape,
        sizeCm,
        tiers,
        sponge,
        filling,
        frosting,
        decoration,
        dietaryFlags: dietaryNotes ? [dietaryNotes] : [],
        fulfillmentType,
      }),
    [shape, sizeCm, tiers, sponge, filling, frosting, decoration, dietaryNotes, fulfillmentType],
  );

  const handleAiConcept = async () => {
    setAiLoading(true);
    try {
      const res = await fetch('/api/ai/cake-concept', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          shape,
          sizeCm,
          tiers,
          sponge,
          filling,
          frosting,
          decoration,
          dietaryNotes,
          inscription,
          locale,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        showToast(data.error || 'Không thể khởi tạo gợi ý AI lúc này.', 'error');
      } else {
        setAiConcept(data);
      }
    } catch {
      showToast('Lỗi kết nối dịch vụ AI.', 'error');
    } finally {
      setAiLoading(false);
    }
  };

  const handleSaveDesign = async (andRequestQuote: boolean) => {
    setSaving(true);
    try {
      const res = await authFetch('/api/cake-designs', {
        method: 'POST',
        body: JSON.stringify({
          title,
          shape,
          sizeCm,
          tiers,
          sponge,
          filling,
          frosting,
          decoration,
          colorHex,
          accentHex,
          inscription,
          budgetVnd: estimate.estimatedPriceVnd,
          eventDate,
          dietaryNotes,
          allergenNotes,
          fulfillmentType,
          aiConceptNote: aiConcept?.text || '',
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        showToast(data.error || 'Lưu thiết kế thất bại.', 'error');
        return;
      }
      showToast(`Đã lưu thiết kế #${data.design.id} vào cơ sở dữ liệu.`, 'success');

      if (andRequestQuote) {
        const reqRes = await authFetch('/api/cake-requests', {
          method: 'POST',
          body: JSON.stringify({
            customerName: 'Khách thiết kế Cake Studio',
            customerPhone: '0909 888 123',
            title,
            eventDate,
            city: 'TP. Hồ Chí Minh',
            district: 'Quận 1',
            servings: estimate.estimatedServings,
            budgetMinVnd: Math.round(estimate.estimatedPriceVnd * 0.9),
            budgetMaxVnd: Math.round(estimate.estimatedPriceVnd * 1.15),
            designId: data.design.id,
            specifications: { shape, sizeCm, tiers, sponge, filling, frosting, decoration, inscription, dietaryNotes },
          }),
        });
        if (reqRes.ok) {
          showToast('Đã gửi yêu cầu báo giá đến các tiệm bánh phù hợp!', 'success');
          navigate('/cake-request');
        }
      }
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="max-w-[1320px] mx-auto px-4 sm:px-6 py-8 space-y-6">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-[#B98246]">BAKERA DESIGN ENGINE · 3D PBR + AI CONCEPT</p>
          <h1 className="font-editorial text-3xl font-semibold text-[#543724]">{t.cakeStudioTitle}</h1>
          <p className="text-sm text-[#543724]/75 mt-1">{t.cakeStudioSubtitle}</p>
        </div>
        <div className="inline-flex p-1 bg-[#F5EDE1] rounded-lg self-start">
          <button
            type="button"
            onClick={() => setViewMode('3d')}
            className={`px-3.5 py-1.5 text-xs font-semibold rounded-md cursor-pointer ${
              viewMode === '3d' ? 'bg-[#543724] text-[#FFFDF8]' : 'text-[#543724]'
            }`}
          >
            3D Interactive
          </button>
          <button
            type="button"
            onClick={() => setViewMode('2d')}
            className={`px-3.5 py-1.5 text-xs font-semibold rounded-md cursor-pointer ${
              viewMode === '2d' ? 'bg-[#543724] text-[#FFFDF8]' : 'text-[#543724]'
            }`}
          >
            2D Elevation Blueprint
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left: 3D / 2D Stage + Live Quotation Summary */}
        <div className="lg:col-span-7 space-y-5">
          {viewMode === '3d' ? (
            <Cake3DViewer
              config={{ shape, sizeCm, tiers, colorHex, accentHex, decoration, inscription }}
            />
          ) : (
            <div className="h-[480px] rounded-2xl bg-[#F5EDE1] border border-[#543724]/15 flex flex-col items-center justify-center p-6">
              <svg viewBox="0 0 420 340" className="w-full max-w-md h-full">
                {/* Pedestal */}
                <rect x="110" y="290" width="200" height="14" rx="4" fill="#D4C7B4" />
                <rect x="180" y="304" width="60" height="26" rx="4" fill="#C4B49D" />
                {Array.from({ length: tiers }).map((_, idx) => {
                  const w = 180 - idx * 42;
                  const h = 58;
                  const x = 210 - w / 2;
                  const y = 290 - (idx + 1) * h;
                  return (
                    <g key={idx}>
                      <rect x={x} y={y} width={w} height={h} rx={shape === 'round' ? 6 : 2} fill={colorHex} stroke="#543724" strokeWidth="1.5" />
                      <line x1={x} y1={y + 8} x2={x + w} y2={y + 8} stroke={accentHex} strokeWidth="4" />
                      <text x="210" y={y + 34} textAnchor="middle" fontSize="11" fill="#543724" fontFamily="monospace">
                        Tầng {idx + 1} · {Math.max(12, sizeCm - idx * 4)}cm
                      </text>
                    </g>
                  );
                })}
                <text x="210" y="38" textAnchor="middle" fontSize="14" fill="#543724" fontFamily="Georgia, serif">
                  “{inscription || 'BAKERA'}”
                </text>
              </svg>
            </div>
          )}

          {/* Dynamic Price & Feasibility Card */}
          <div className="p-6 rounded-2xl bg-white border border-[#543724]/15 space-y-4">
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              <div>
                <p className="text-xs text-[#543724]/60">Ước tính giá</p>
                <p className="font-mono text-lg font-semibold text-[#543724] tabular-nums">
                  {formatVnd(estimate.estimatedPriceVnd, locale)}
                </p>
              </div>
              <div>
                <p className="text-xs text-[#543724]/60">Đặt cọc (40%)</p>
                <p className="font-mono text-lg font-semibold text-[#B98246] tabular-nums">
                  {formatVnd(estimate.deposit40Vnd, locale)}
                </p>
              </div>
              <div>
                <p className="text-xs text-[#543724]/60">Khẩu phần</p>
                <p className="font-mono text-lg font-semibold text-[#2A1C12] tabular-nums">
                  ~{estimate.estimatedServings} khách
                </p>
              </div>
              <div>
                <p className="text-xs text-[#543724]/60">Thời gian chuẩn bị</p>
                <p className="font-mono text-lg font-semibold text-[#35483D] tabular-nums">
                  {estimate.estimatedLeadHours} giờ
                </p>
              </div>
            </div>

            <div className="p-3.5 rounded-xl bg-[#F5EDE1]/70 text-xs text-[#543724]/85 flex items-start gap-2.5">
              <AlertCircle className="w-4 h-4 text-[#B98246] shrink-0 mt-0.5" />
              <span>{estimate.feasibilityNote}</span>
            </div>

            {aiConcept && (
              <div className="p-4 rounded-xl border border-[#B98246]/35 bg-[#FFFDF8] space-y-1.5">
                <p className="text-xs font-semibold text-[#B98246]">
                  Concept Illustration Note ({aiConcept.source === 'gemini' ? 'Gemini AI' : 'BAKERA Rule Assistant'})
                </p>
                <p className="text-sm text-[#2A1C12] leading-relaxed">{aiConcept.text}</p>
              </div>
            )}
          </div>
        </div>

        {/* Right: Configuration Panel */}
        <div className="lg:col-span-5 p-6 rounded-2xl bg-white border border-[#543724]/15 space-y-5">
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-[#543724]">Tên thiết kế</label>
            <input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full px-3 py-2 text-sm rounded-lg border border-[#543724]/20"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-[#543724]">Hình dáng bánh</label>
              <select
                value={shape}
                onChange={(e) => setShape(e.target.value as any)}
                className="w-full px-3 py-2 text-sm rounded-lg border border-[#543724]/20 bg-white"
              >
                <option value="round">Tròn cổ điển (Round)</option>
                <option value="square">Vuông hiện đại (Square)</option>
                <option value="hexagon">Lục giác (Hexagon)</option>
                <option value="heart">Trái tim (Heart)</option>
              </select>
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-[#543724] flex items-center gap-1">
                <Layers className="w-3.5 h-3.5" /> Số tầng ({tiers})
              </label>
              <div className="grid grid-cols-4 gap-1">
                {[1, 2, 3, 4].map((n) => (
                  <button
                    key={n}
                    type="button"
                    onClick={() => setTiers(n)}
                    className={`py-2 text-xs font-mono font-semibold rounded-lg cursor-pointer ${
                      tiers === n ? 'bg-[#543724] text-[#FFFDF8]' : 'bg-[#F5EDE1] text-[#543724]'
                    }`}
                  >
                    {n}T
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="space-y-1.5">
            <div className="flex justify-between text-xs font-semibold text-[#543724]">
              <span>Đường kính tầng đáy</span>
              <span className="font-mono">{sizeCm} cm</span>
            </div>
            <input
              type="range"
              min={16}
              max={32}
              step={2}
              value={sizeCm}
              onChange={(e) => setSizeCm(Number(e.target.value))}
              className="w-full accent-[#543724]"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-[#543724]">Cốt bánh (Sponge)</label>
              <select value={sponge} onChange={(e) => setSponge(e.target.value)} className="w-full px-3 py-2 text-sm rounded-lg border border-[#543724]/20 bg-white">
                <option value="vanilla_bean">Vani Madagascar</option>
                <option value="daklak_cacao">Cacao Đắk Lắk 72%</option>
                <option value="earl_grey_tea">Trà Bá Tước Earl Grey</option>
                <option value="uji_matcha">Trà xanh Uji Matcha</option>
              </select>
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-[#543724]">Nhân bánh (Filling)</label>
              <select value={filling} onChange={(e) => setFilling(e.target.value)} className="w-full px-3 py-2 text-sm rounded-lg border border-[#543724]/20 bg-white">
                <option value="salted_caramel_fig">Caramel muối & Sung</option>
                <option value="valrhona_ganache">Ganache Cacao Đen</option>
                <option value="pistachio_praline">Praline Hạt dẻ cười</option>
                <option value="mango_passion_compote">Xoài & Chanh dây</option>
                <option value="strawberry_chantilly">Dâu Đà Lạt & Chantilly</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-[#543724]">Phủ kem (Frosting)</label>
              <select value={frosting} onChange={(e) => setFrosting(e.target.value)} className="w-full px-3 py-2 text-sm rounded-lg border border-[#543724]/20 bg-white">
                <option value="swiss_meringue">Kem bơ Thụy Sĩ ít ngọt</option>
                <option value="mascarpone_cream">Kem Mascarpone Ý</option>
                <option value="dark_ganache">Ganache Sô-cô-la</option>
                <option value="artisan_fondant">Fondant Tạo hình</option>
              </select>
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-[#543724]">Trang trí</label>
              <select value={decoration} onChange={(e) => setDecoration(e.target.value)} className="w-full px-3 py-2 text-sm rounded-lg border border-[#543724]/20 bg-white">
                <option value="botanical_gold">Thảo mộc & Vàng lá</option>
                <option value="fresh_berries_fig">Sung & Quả mọng tươi</option>
                <option value="macaron_crown">Vương miện Macaron</option>
                <option value="minimal_ribbon">Tối giản ruy băng</option>
                <option value="sugar_flowers">Hoa đường nghệ nhân</option>
              </select>
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-[#543724]">Bảng màu thương hiệu / tiệc</label>
            <div className="grid grid-cols-2 gap-2">
              {PALETTES.map((p) => (
                <button
                  key={p.label}
                  type="button"
                  onClick={() => {
                    setColorHex(p.colorHex);
                    setAccentHex(p.accentHex);
                  }}
                  className={`flex items-center gap-2 px-3 py-2 rounded-lg border text-xs cursor-pointer ${
                    colorHex === p.colorHex ? 'border-[#543724] bg-[#F5EDE1]/70 font-semibold' : 'border-[#543724]/15'
                  }`}
                >
                  <span className="w-4 h-4 rounded-full border border-black/15" style={{ backgroundColor: p.colorHex }} />
                  <span className="w-3 h-3 rounded-full" style={{ backgroundColor: p.accentHex }} />
                  <span className="truncate">{p.label}</span>
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1">
              <label className="text-xs font-semibold text-[#543724]">Dòng chữ trên bánh</label>
              <input
                value={inscription}
                maxLength={40}
                onChange={(e) => setInscription(e.target.value)}
                className="w-full px-3 py-2 text-sm rounded-lg border border-[#543724]/20"
              />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-semibold text-[#543724]">Ngày tổ chức</label>
              <input
                type="date"
                value={eventDate}
                onChange={(e) => setEventDate(e.target.value)}
                className="w-full px-3 py-2 text-sm font-mono rounded-lg border border-[#543724]/20"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <input
              value={dietaryNotes}
              onChange={(e) => setDietaryNotes(e.target.value)}
              placeholder="Chế độ ăn (ít đường, vegan...)"
              className="w-full px-3 py-2 text-xs rounded-lg border border-[#543724]/20"
            />
            <input
              value={allergenNotes}
              onChange={(e) => setAllergenNotes(e.target.value)}
              placeholder="Lưu ý dị ứng"
              className="w-full px-3 py-2 text-xs rounded-lg border border-[#543724]/20"
            />
          </div>

          <div className="space-y-2.5 pt-2">
            <button
              type="button"
              disabled={aiLoading}
              onClick={handleAiConcept}
              className="w-full py-2.5 rounded-lg border border-[#B98246] text-[#543724] text-xs font-semibold hover:bg-[#F5EDE1] inline-flex items-center justify-center gap-2 cursor-pointer"
            >
              <Sparkles className="w-4 h-4 text-[#B98246]" />
              {aiLoading ? 'Đang khởi tạo mô tả minh họa AI...' : 'Tạo gợi ý Concept Illustration (Gemini AI)'}
            </button>

            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                disabled={saving}
                onClick={() => handleSaveDesign(false)}
                className="py-2.5 rounded-lg bg-[#F5EDE1] text-[#543724] text-xs font-semibold hover:bg-[#543724]/15 inline-flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Save className="w-3.5 h-3.5" /> Lưu thiết kế
              </button>
              <button
                type="button"
                disabled={saving}
                onClick={() => handleSaveDesign(true)}
                className="py-2.5 rounded-lg bg-[#543724] text-[#FFFDF8] text-xs font-semibold hover:bg-[#3F281A] inline-flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Send className="w-3.5 h-3.5" /> Gửi xin báo giá
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
