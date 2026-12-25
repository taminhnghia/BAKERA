import React, { useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { CalendarHeart, Users, ArrowRight, CheckCircle2, Palette, Sparkles } from 'lucide-react';
import { SafeImage } from '../components/SafeImage.tsx';
import { useApp } from '../context/AppContext.tsx';
import { formatVnd } from '../domain/i18n.ts';
import { getOccasionCollections, MOMENT_OCCASIONS } from '../domain/consumerCollections.ts';

export const MomentsPage: React.FC = () => {
  const { occasion } = useParams();
  const { locale, showToast } = useApp();
  const [selectedSlug, setSelectedSlug] = useState<string>(occasion || 'all');
  const [deliveryDate, setDeliveryDate] = useState(() => {
    const d = new Date();
    d.setDate(d.getDate() + 2);
    return d.toISOString().slice(0, 10);
  });
  const [guestCount, setGuestCount] = useState(12);
  const [budgetMax, setBudgetMax] = useState(1500000);
  const [selectedColor, setSelectedColor] = useState('Kem vàng');
  const [selectedAddons, setSelectedAddons] = useState<string[]>([]);

  const activeOccasion = useMemo(
    () => MOMENT_OCCASIONS.find((o) => o.slug === (occasion || selectedSlug)) || null,
    [occasion, selectedSlug],
  );

  const allCollections = useMemo(() => getOccasionCollections(), []);
  const visibleCollections = useMemo(() => {
    const slug = occasion || selectedSlug;
    return slug === 'all' ? allCollections : allCollections.filter((c) => c.occasionSlug === slug);
  }, [allCollections, occasion, selectedSlug]);

  const toggleAddon = (a: string) => {
    setSelectedAddons((prev) => (prev.includes(a) ? prev.filter((x) => x !== a) : [...prev, a]));
  };

  return (
    <div className="max-w-[1320px] mx-auto px-4 sm:px-6 py-8 space-y-10">
      <div className="bg-cream-luminous border border-[#D4A657]/30 rounded-2xl p-6 sm:p-10 flex flex-col lg:flex-row lg:items-end justify-between gap-6">
        <div className="space-y-3 max-w-2xl">
          <p className="text-xs font-semibold text-[#B88635] flex items-center gap-1.5">
            <CalendarHeart className="w-4 h-4" /> BAKERA MOMENTS · 20 DỊP LỄ & 50 BỘ SƯU TẬP
          </p>
          <h1 className="font-editorial text-3xl sm:text-4xl font-semibold text-[#2A1C12]">
            {activeOccasion ? activeOccasion.labelVi : 'Đặt bánh trọn vẹn cho mọi khoảnh khắc'}
          </h1>
          <p className="text-sm text-[#4A2F1D]/80 leading-relaxed">
            {activeOccasion
              ? activeOccasion.summary
              : 'Chọn dịp đặc biệt của bạn, điều chỉnh số khách, ngày giao và phụ kiện đi kèm để tìm ngay mẫu bánh và bộ sưu tập phù hợp.'}
          </p>
        </div>
        <div className="flex flex-wrap gap-3">
          <Link to="/party-planner" className="px-4 py-2.5 rounded-lg gold-cta text-xs sm:text-sm font-medium whitespace-nowrap">
            Tính toán tiệc chi tiết
          </Link>
          <Link to="/cake-studio" className="px-4 py-2.5 rounded-lg border border-[#543724]/25 bg-white text-[#543724] text-xs sm:text-sm font-medium whitespace-nowrap">
            Tự thiết kế 3D
          </Link>
        </div>
      </div>

      {/* 20 Occasion Selector Grid */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="font-editorial text-xl font-semibold text-[#543724]">20 dịp đặc biệt</h2>
          {(occasion || selectedSlug !== 'all') && (
            <Link
              to="/moments"
              onClick={() => setSelectedSlug('all')}
              className="text-xs font-medium text-[#B88635] underline"
            >
              Xem tất cả 20 dịp
            </Link>
          )}
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-5 gap-3">
          {MOMENT_OCCASIONS.map((occ) => {
            const isSelected = (occasion || selectedSlug) === occ.slug;
            return (
              <Link
                key={occ.slug}
                to={`/moments/${occ.slug}`}
                onClick={() => {
                  setSelectedSlug(occ.slug);
                  setSelectedColor(occ.themeColors[0] || 'Kem vàng');
                  setSelectedAddons([]);
                }}
                className={`p-3 rounded-xl border transition-colors ${
                  isSelected
                    ? 'border-[#B88635] bg-[#FFF6E5]'
                    : 'border-[#543724]/12 bg-white hover:border-[#B88635]/60'
                }`}
              >
                <p className="text-xs font-semibold text-[#2A1C12]">{occ.labelVi}</p>
                <p className="text-[11px] text-[#543724]/65 mt-0.5">{occ.typicalGuests}</p>
              </Link>
            );
          })}
        </div>
      </section>

      {/* Interactive Occasion Configurator */}
      {activeOccasion && (
        <section className="rounded-2xl border border-[#D4A657]/35 bg-white p-6 space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-[#543724]/10 pb-4">
            <h2 className="font-editorial text-2xl font-semibold text-[#543724]">
              Tùy chỉnh gói {activeOccasion.labelVi}
            </h2>
            <span className="text-xs text-[#543724]/65">
              Ngân sách gợi ý từ <strong className="font-mono">{formatVnd(activeOccasion.budgetFromVnd, locale)}</strong>
            </span>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
            <label className="space-y-1.5">
              <span className="font-medium text-[#543724]">Ngày giao dự kiến</span>
              <input
                type="date"
                value={deliveryDate}
                onChange={(e) => setDeliveryDate(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-[#543724]/20 bg-[#FFFDF8]"
              />
            </label>
            <label className="space-y-1.5">
              <span className="font-medium text-[#543724] flex items-center gap-1"><Users className="w-3.5 h-3.5" /> Số lượng khách ({guestCount})</span>
              <input
                type="range"
                min={2}
                max={150}
                value={guestCount}
                onChange={(e) => setGuestCount(Number(e.target.value))}
                className="w-full accent-[#B88635]"
              />
            </label>
            <label className="space-y-1.5">
              <span className="font-medium text-[#543724]">Ngân sách tối đa ({formatVnd(budgetMax, locale)})</span>
              <input
                type="range"
                min={200000}
                max={10000000}
                step={100000}
                value={budgetMax}
                onChange={(e) => setBudgetMax(Number(e.target.value))}
                className="w-full accent-[#B88635]"
              />
            </label>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2 text-xs">
            <div className="space-y-2">
              <p className="font-medium text-[#543724] flex items-center gap-1"><Palette className="w-3.5 h-3.5" /> Tông màu chủ đề</p>
              <div className="flex flex-wrap gap-2">
                {activeOccasion.themeColors.map((c) => (
                  <button
                    key={c}
                    type="button"
                    onClick={() => setSelectedColor(c)}
                    className={`px-3 py-1.5 rounded-lg border cursor-pointer ${
                      selectedColor === c ? 'bg-[#543724] text-white border-[#543724]' : 'bg-[#FFFDF8] text-[#543724] border-[#543724]/20'
                    }`}
                  >
                    {c}
                  </button>
                ))}
              </div>
            </div>
            <div className="space-y-2">
              <p className="font-medium text-[#543724] flex items-center gap-1"><Sparkles className="w-3.5 h-3.5" /> Phụ kiện & dịch vụ kèm</p>
              <div className="flex flex-wrap gap-2">
                {activeOccasion.suggestedAddons.map((a) => (
                  <button
                    key={a}
                    type="button"
                    onClick={() => toggleAddon(a)}
                    className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border cursor-pointer ${
                      selectedAddons.includes(a) ? 'bg-[#35483D] text-white border-[#35483D]' : 'bg-[#FFFDF8] text-[#543724] border-[#543724]/20'
                    }`}
                  >
                    {selectedAddons.includes(a) && <CheckCircle2 className="w-3 h-3" />}
                    {a}
                  </button>
                ))}
              </div>
            </div>
          </div>
          <div className="pt-3 flex flex-wrap items-center gap-3 border-t border-[#543724]/10">
            <Link
              to={`/market/${encodeURIComponent(activeOccasion.recommendedCategory)}`}
              className="px-5 py-2.5 rounded-lg gold-cta text-xs font-semibold inline-flex items-center gap-1.5"
            >
              Xem bánh phù hợp <ArrowRight className="w-3.5 h-3.5" />
            </Link>
            <Link
              to="/cake-request"
              onClick={() => showToast(`Đã chuẩn bị thông tin ${activeOccasion.labelVi} (${guestCount} khách, tone ${selectedColor})`, 'info')}
              className="px-4 py-2.5 rounded-lg border border-[#543724]/25 text-xs font-medium text-[#543724] hover:bg-[#F5EDE1]"
            >
              Gửi yêu cầu báo giá riêng
            </Link>
          </div>
        </section>
      )}

      {/* Curated Occasion Collections */}
      <section className="space-y-4">
        <h2 className="font-editorial text-2xl font-semibold text-[#543724]">
          Bộ sưu tập gợi ý ({visibleCollections.length})
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {visibleCollections.map((col) => (
            <div key={col.id} className="rounded-xl overflow-hidden border border-[#543724]/12 bg-white flex flex-col">
              <div className="aspect-[4/3] bg-[#F5EDE1] overflow-hidden">
                <SafeImage src={col.imageUrl} alt={col.titleVi} className="w-full h-full object-cover" />
              </div>
              <div className="p-4 flex-1 flex flex-col justify-between gap-3">
                <div className="space-y-1">
                  <p className="text-[11px] text-[#B88635]">{col.code} · {col.productCount} sản phẩm</p>
                  <h3 className="text-sm font-semibold text-[#2A1C12]">{col.titleVi}</h3>
                  <p className="text-xs text-[#543724]/70 line-clamp-2">{col.subtitle}</p>
                </div>
                <div className="flex items-center justify-between pt-2 border-t border-[#543724]/10 text-xs">
                  <span className="font-mono font-semibold text-[#543724]">Từ {formatVnd(col.priceFromVnd, locale)}</span>
                  <Link to={`/market?occasion=${col.occasionSlug}`} className="font-semibold text-[#B88635] underline">
                    Khám phá
                  </Link>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};
