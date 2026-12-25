import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, MapPin, Search, Tag } from 'lucide-react';
import { SafeImage } from '../SafeImage.tsx';
import { useApp } from '../../context/AppContext.tsx';
import { MARKETPLACE_GROUPS_32, VIETNAM_PROVINCES_34 } from '../../domain/taxonomy.ts';

const QUICK_CATEGORIES = MARKETPLACE_GROUPS_32.filter((g) => g.audience === 'consumer').slice(0, 8);

/**
 * Mobile-First Above-the-Fold Hero:
 * 1. Delivery location + Search bar
 * 2. Compact featured banner (rounded-[24px]/[28px], LCP priority image)
 * 3. Circular quick categories strip (scrollable on mobile, single row on desktop)
 */
export const HomepageHeroFold: React.FC = () => {
  const navigate = useNavigate();
  const { deliveryCity, setDeliveryCity, searchHistory, recordSearchQuery } = useApp();
  const [query, setQuery] = useState('');
  const [showSuggestions, setShowSuggestions] = useState(false);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const q = query.trim();
    if (!q) {
      navigate('/market');
      return;
    }
    recordSearchQuery(q);
    setShowSuggestions(false);
    navigate(`/market?search=${encodeURIComponent(q)}`);
  };

  return (
    <section className="bg-[#FAF5EC] border-b border-[#543724]/8">
      <div className="max-w-[1320px] mx-auto px-3.5 sm:px-6 pt-3 pb-5 sm:py-5 space-y-4">
        {/* Compact Location + Search Row */}
        <div className="flex flex-col sm:flex-row gap-2 sm:gap-3 items-stretch sm:items-center">
          <div className="flex items-center gap-1.5 px-3 py-2 rounded-full border border-[#543724]/15 bg-[#FFFDF8] shrink-0">
            <MapPin className="w-4 h-4 text-[#B88635] shrink-0" />
            <label htmlFor="home-delivery-city" className="text-[11px] text-[#543724]/65 whitespace-nowrap">
              Giao tới
            </label>
            <select
              id="home-delivery-city"
              value={deliveryCity}
              onChange={(e) => setDeliveryCity(e.target.value)}
              className="text-xs font-semibold text-[#2A1C12] bg-transparent focus:outline-none cursor-pointer pr-1"
            >
              {VIETNAM_PROVINCES_34.map((p) => (
                <option key={p.code} value={p.nameVi}>{p.nameVi}</option>
              ))}
            </select>
          </div>

          <form onSubmit={handleSearch} className="relative flex-1">
            <Search className="w-4 h-4 text-[#543724]/45 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              value={query}
              onFocus={() => setShowSuggestions(true)}
              onBlur={() => window.setTimeout(() => setShowSuggestions(false), 180)}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Tìm bánh sinh nhật, croissant, ít đường, combo tiệc..."
              className="w-full pl-10 pr-20 py-2.5 rounded-full border border-[#543724]/15 bg-[#FFFDF8] text-xs sm:text-sm text-[#2A1C12] focus:outline-none focus:border-[#B88635]"
            />
            <button
              type="submit"
              className="absolute right-1 top-1/2 -translate-y-1/2 px-3.5 py-1.5 rounded-full bg-[#543724] text-[#FFFDF8] text-xs font-semibold hover:bg-[#3E281A] cursor-pointer transition-colors"
            >
              Tìm
            </button>
            {showSuggestions && (
              <div className="absolute top-full left-0 right-0 mt-1.5 bg-[#FFFDF8] border border-[#543724]/15 rounded-2xl shadow-lg p-3 z-30 space-y-2.5 bakera-fade-up">
                {searchHistory.length > 0 && (
                  <div>
                    <p className="text-[11px] font-medium text-[#543724]/55 mb-1.5">Tìm gần đây</p>
                    <div className="flex flex-wrap gap-1.5">
                      {searchHistory.slice(0, 6).map((h) => (
                        <button
                          key={h}
                          type="button"
                          onMouseDown={() => navigate(`/market?search=${encodeURIComponent(h)}`)}
                          className="px-3 py-1 rounded-full bg-[#F5EDE1] text-xs text-[#543724] hover:bg-[#D4A657]/35 cursor-pointer"
                        >
                          {h}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
                <div>
                  <p className="text-[11px] font-medium text-[#543724]/55 mb-1.5">Gợi ý phổ biến</p>
                  <div className="flex flex-wrap gap-1.5">
                    {['Bánh sinh nhật', 'Croissant bơ Pháp', 'Sourdough', 'Tea break văn phòng', 'Nến & phụ kiện'].map((s) => (
                      <button
                        key={s}
                        type="button"
                        onMouseDown={() => {
                          recordSearchQuery(s);
                          navigate(`/market?search=${encodeURIComponent(s)}`);
                        }}
                        className="px-3 py-1 rounded-full border border-[#543724]/15 text-xs text-[#543724] hover:border-[#B88635] cursor-pointer"
                      >
                        {s}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </form>
        </div>

        {/* Compact Featured Banner (flat luxury, rounded-[24px]/28px, priority LCP image) */}
        <div className="bk-banner overflow-hidden bg-[#2A1C12] text-[#FFFDF8] grid grid-cols-1 lg:grid-cols-12 items-stretch">
          <div className="lg:col-span-5 p-5 sm:p-7 flex flex-col justify-between gap-4">
            <div className="space-y-2">
              <p className="text-[11px] font-semibold text-[#D4A657]">
                Chợ bánh đa thương hiệu · {deliveryCity}
              </p>
              <h1
                className="font-editorial font-semibold leading-[1.15] tracking-tight text-[#FFFDF8]"
                style={{ fontSize: 'clamp(1.45rem, 2.8vw, 2.4rem)', textWrap: 'balance' }}
              >
                Bánh tươi nướng mỗi sáng, giao lạnh tận cửa trong ngày
              </h1>
            </div>
            <div className="flex flex-wrap items-center gap-2.5">
              <Link
                to="/market"
                className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full bg-[#D4A657] text-[#2A1C12] text-xs sm:text-sm font-semibold hover:bg-[#E0B569] transition-colors whitespace-nowrap"
              >
                Mua bánh ngay <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                to="/promotions"
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full border border-[#FFFDF8]/25 text-[#FFFDF8] text-xs sm:text-sm font-medium hover:bg-white/10 transition-colors whitespace-nowrap"
              >
                <Tag className="w-3.5 h-3.5 text-[#D4A657]" /> Săn ưu đãi
              </Link>
            </div>
          </div>

          <div className="lg:col-span-7 h-[155px] sm:h-[220px] lg:h-[260px] bg-[#3E281A]">
            <SafeImage
              src="/images/hero-bakery.jpg"
              alt="Bánh tươi thủ công BAKERA — Croissant, Sourdough và bánh kem tiệc"
              priority
              className="w-full h-full object-cover"
            />
          </div>
        </div>

        {/* Circular Quick Categories Strip (1-hand horizontal scroll on mobile) */}
        <div className="flex gap-3 sm:gap-4 overflow-x-auto no-scrollbar pb-1 lg:grid lg:grid-cols-8 lg:overflow-visible">
          {QUICK_CATEGORIES.map((g) => (
            <Link
              key={g.id}
              to={`/market/${encodeURIComponent(g.marketplaceCategory)}`}
              className="group flex flex-col items-center gap-1.5 shrink-0 w-[68px] sm:w-[76px] lg:w-auto"
            >
              <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-full overflow-hidden bg-[#F5EDE1] border border-[#543724]/12 group-hover:border-[#B88635] transition-colors">
                <SafeImage
                  src={g.imageUrl}
                  alt={g.labelVi}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                />
              </div>
              <span className="text-[11px] font-medium text-center text-[#2A1C12] leading-tight line-clamp-2 group-hover:text-[#B88635]">
                {g.labelVi}
              </span>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
};
