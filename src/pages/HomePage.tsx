import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  MapPin,
  Search,
  Sparkles,
  Heart,
  Info,
  Clock,
  Store,
  CalendarHeart,
  Repeat,
  PartyPopper,
  Briefcase,
  Leaf,
  Tag,
} from 'lucide-react';
import { SafeImage } from '../components/SafeImage.tsx';
import { useApp } from '../context/AppContext.tsx';
import { formatVnd } from '../domain/i18n.ts';
import { MARKETPLACE_GROUPS_32, VIETNAM_PROVINCES_34 } from '../domain/taxonomy.ts';
import {
  getCakeDesignTemplates,
  getOccasionCollections,
  getOfficeCombos,
  getPromoPrograms,
  MOMENT_OCCASIONS,
} from '../domain/consumerCollections.ts';
import { trackEvent } from '../lib/analytics.ts';

interface ProductCardItem {
  id: number;
  organizationId: number;
  slug: string;
  name: string;
  nameEn: string;
  category: string;
  priceVnd: number;
  rescuePriceVnd?: number | null;
  unit: string;
  bakeryName: string;
  bakeryCity: string;
  rating: number;
  stockQty: number;
  imageUrl: string;
  sameDayEligible: boolean;
  isDemoFallback?: boolean;
}

interface OrgSummary {
  id: number;
  slug: string;
  name: string;
  businessType: string;
  city: string;
  district: string;
  rating: number;
  reviewCount: number;
  coverImage: string;
  description: string;
  sameDayEligible?: boolean;
}

const CONSUMER_GROUPS = MARKETPLACE_GROUPS_32.filter((g) => g.audience === 'consumer').slice(0, 12);
const QUICK_CATEGORIES = MARKETPLACE_GROUPS_32.filter((g) => g.audience === 'consumer').slice(0, 6);
const PROMO_HIGHLIGHTS = getPromoPrograms().slice(0, 4);
const OFFICE_HIGHLIGHTS = getOfficeCombos().slice(0, 3);
const COLLECTION_HIGHLIGHTS = getOccasionCollections().slice(0, 4);
const CAKE_TEMPLATE_HIGHLIGHTS = getCakeDesignTemplates().slice(0, 4);

const ProductMiniCard: React.FC<{
  item: ProductCardItem;
  checkoutDisabled: boolean;
  isRescueView?: boolean;
}> = ({ item, checkoutDisabled, isRescueView }) => {
  const { locale, addToCart, isFavorite, toggleFavorite } = useApp();
  const displayPrice = isRescueView && item.rescuePriceVnd ? item.rescuePriceVnd : item.priceVnd;
  const saved = isFavorite(item.slug);

  return (
    <article className="group flex flex-col gold-card rounded-xl overflow-hidden bg-[#FFFDF8]">
      <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#F5EDE1]">
        <Link to={`/products/${item.slug}`} className="block w-full h-full">
          <SafeImage
            src={item.imageUrl}
            alt={item.name}
            className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
          />
        </Link>
        <button
          type="button"
          onClick={() =>
            toggleFavorite({
              id: item.id,
              organizationId: item.organizationId,
              slug: item.slug,
              name: item.name,
              bakeryName: item.bakeryName,
              category: item.category,
              priceVnd: displayPrice,
              unit: item.unit,
              imageUrl: item.imageUrl,
              bakeryCity: item.bakeryCity,
            })
          }
          aria-label="Lưu yêu thích"
          className="absolute top-2.5 right-2.5 p-2 rounded-full bg-[#FFFDF8]/90 hover:bg-white text-[#543724] shadow-sm cursor-pointer transition-colors"
        >
          <Heart className={`w-3.5 h-3.5 ${saved ? 'fill-[#B88635] text-[#B88635]' : ''}`} />
        </button>
      </div>
      <div className="p-4 flex-1 flex flex-col justify-between gap-3">
        <div className="space-y-1">
          <p className="text-[11px] text-[#543724]/65 truncate">
            {item.category} · {item.bakeryCity}
          </p>
          <Link
            to={`/products/${item.slug}`}
            className="block text-sm font-semibold text-[#2A1C12] hover:text-[#B88635] leading-snug line-clamp-2"
          >
            {locale === 'en' ? item.nameEn : item.name}
          </Link>
          <p className="text-[11px] text-[#543724]/65 truncate">
            {item.bakeryName} · ★ {item.rating.toFixed(1)}
          </p>
        </div>
        <div className="flex items-center justify-between pt-2.5 border-t border-[#543724]/10 gap-2">
          <div className="min-w-0">
            <span className="font-mono text-sm font-semibold text-[#543724] tabular-nums block">
              {formatVnd(displayPrice, locale)}
            </span>
            {isRescueView && item.rescuePriceVnd && (
              <span className="font-mono text-[11px] text-[#543724]/45 line-through tabular-nums">
                {formatVnd(item.priceVnd, locale)}
              </span>
            )}
          </div>
          <button
            type="button"
            disabled={checkoutDisabled || item.stockQty <= 0}
            onClick={() =>
              addToCart({
                productId: item.id,
                organizationId: item.organizationId,
                name: locale === 'en' ? item.nameEn : item.name,
                bakeryName: item.bakeryName,
                variantSummary: isRescueView ? 'Giải cứu cuối ngày' : `Tiêu chuẩn (${item.unit})`,
                unitPriceVnd: displayPrice,
                imageUrl: item.imageUrl,
                isRescue: isRescueView,
              })
            }
            className="px-3 py-1.5 rounded-lg bg-[#F5EDE1] text-[#543724] text-xs font-semibold hover:bg-[#543724] hover:text-[#FFFDF8] disabled:opacity-45 transition-colors cursor-pointer whitespace-nowrap"
          >
            {checkoutDisabled ? 'Xem' : 'Thêm'}
          </button>
        </div>
      </div>
    </article>
  );
};

export const HomePage: React.FC = () => {
  const navigate = useNavigate();
  const {
    t,
    locale,
    deliveryCity,
    setDeliveryCity,
    searchHistory,
    recordSearchQuery,
    recentlyViewed,
    favorites,
    personalizationOptIn,
    showToast,
  } = useApp();

  const [query, setQuery] = useState('');
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [sameDayProducts, setSameDayProducts] = useState<ProductCardItem[]>([]);
  const [bestSellers, setBestSellers] = useState<ProductCardItem[]>([]);
  const [budgetPicks, setBudgetPicks] = useState<ProductCardItem[]>([]);
  const [newArrivals, setNewArrivals] = useState<ProductCardItem[]>([]);
  const [rescueItems, setRescueItems] = useState<ProductCardItem[]>([]);
  const [accessories, setAccessories] = useState<ProductCardItem[]>([]);
  const [bakeries, setBakeries] = useState<OrgSummary[]>([]);
  const [isDemoFallback, setIsDemoFallback] = useState(false);
  const [checkoutDisabled, setCheckoutDisabled] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    trackEvent('homepage_view', { city: deliveryCity });
  }, [deliveryCity]);

  useEffect(() => {
    let active = true;
    setLoading(true);
    const cityParam = encodeURIComponent(deliveryCity);

    Promise.all([
      fetch(`/api/products?audience=consumer&sameDay=true&city=${cityParam}&limit=6`).then((r) => (r.ok ? r.json() : null)).catch(() => null),
      fetch('/api/products?audience=consumer&sort=rating&limit=6').then((r) => (r.ok ? r.json() : null)).catch(() => null),
      fetch('/api/products?audience=consumer&maxPrice=100000&limit=4').then((r) => (r.ok ? r.json() : null)).catch(() => null),
      fetch('/api/products?audience=consumer&sort=newest&limit=4').then((r) => (r.ok ? r.json() : null)).catch(() => null),
      fetch('/api/products?rescue=true&limit=4').then((r) => (r.ok ? r.json() : null)).catch(() => null),
      fetch('/api/products?category=Party%20Accessories&limit=4').then((r) => (r.ok ? r.json() : null)).catch(() => null),
      fetch(`/api/organizations?mode=consumer&city=${cityParam}&limit=6`).then((r) => (r.ok ? r.json() : null)).catch(() => null),
    ])
      .then(([sameDay, best, budget, newest, rescue, acc, orgs]) => {
        if (!active) return;
        const primary = best || sameDay || newest;
        setIsDemoFallback(Boolean(primary?.isDemoFallback));
        setCheckoutDisabled(Boolean(primary?.checkoutDisabled));
        setSameDayProducts((sameDay?.products?.length ? sameDay.products : best?.products || []).slice(0, 6));
        setBestSellers((best?.products || []).slice(0, 6));
        setBudgetPicks((budget?.products || []).slice(0, 4));
        setNewArrivals((newest?.products || []).slice(0, 4));
        setRescueItems((rescue?.products || []).slice(0, 4));
        setAccessories((acc?.products || []).slice(0, 4));
        setBakeries((orgs?.organizations || []).slice(0, 4));
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [deliveryCity]);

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

  const handleCopyPromo = (code: string) => {
    navigator.clipboard?.writeText(code).catch(() => {});
    showToast(`Đã sao chép mã ưu đãi ${code}`, 'success');
  };

  const personalizedPicks = personalizationOptIn && (favorites.length > 0 || recentlyViewed.length > 0)
    ? bestSellers.slice(0, 4)
    : sameDayProducts.slice(0, 4);

  return (
    <div className="pb-16">
      {/* 1 & 2. Consumer Smart Search + Delivery Location Bar (Visible immediately in mobile first fold!) */}
      <section className="bg-cream-luminous border-b border-[#D4A657]/25">
        <div className="max-w-[1320px] mx-auto px-4 sm:px-6 pt-4 pb-6 space-y-5">
          <div className="flex flex-col md:flex-row gap-3 items-stretch md:items-center">
            {/* Delivery City Selector */}
            <div className="flex items-center gap-2 px-3 py-2.5 rounded-xl border border-[#D4A657]/40 bg-[#FFFDF8] shrink-0">
              <MapPin className="w-4 h-4 text-[#B88635] shrink-0" />
              <label htmlFor="delivery-city" className="text-xs text-[#543724]/70 whitespace-nowrap">Giao đến:</label>
              <select
                id="delivery-city"
                value={deliveryCity}
                onChange={(e) => setDeliveryCity(e.target.value)}
                className="text-xs font-semibold text-[#2A1C12] bg-transparent focus:outline-none cursor-pointer pr-1"
              >
                {VIETNAM_PROVINCES_34.map((p) => (
                  <option key={p.code} value={p.nameVi}>{p.nameVi}</option>
                ))}
              </select>
            </div>

            {/* Smart Search Bar with History & Suggestions */}
            <form onSubmit={handleSearch} className="relative flex-1">
              <Search className="w-4 h-4 text-[#543724]/50 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="search"
                value={query}
                onFocus={() => setShowSuggestions(true)}
                onBlur={() => window.setTimeout(() => setShowSuggestions(false), 180)}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Tìm bánh sinh nhật, croissant, ít đường, tea break, nến tiệc..."
                className="w-full pl-10 pr-24 py-2.5 rounded-xl border border-[#D4A657]/45 bg-[#FFFDF8] text-sm text-[#2A1C12] focus:outline-none focus:border-[#B88635]"
              />
              <button
                type="submit"
                className="absolute right-1.5 top-1/2 -translate-y-1/2 px-4 py-1.5 rounded-lg gold-cta text-xs font-medium cursor-pointer"
              >
                Tìm bánh
              </button>
              {showSuggestions && (
                <div className="absolute top-full left-0 right-0 mt-1.5 bg-[#FFFDF8] border border-[#D4A657]/35 rounded-xl shadow-lg p-3 z-30 space-y-2">
                  {searchHistory.length > 0 && (
                    <div>
                      <p className="text-[11px] font-medium text-[#543724]/55 mb-1.5">Tìm gần đây</p>
                      <div className="flex flex-wrap gap-1.5">
                        {searchHistory.slice(0, 6).map((h) => (
                          <button
                            key={h}
                            type="button"
                            onMouseDown={() => navigate(`/market?search=${encodeURIComponent(h)}`)}
                            className="px-2.5 py-1 rounded-md bg-[#F5EDE1] text-xs text-[#543724] hover:bg-[#EBD29B]/50 cursor-pointer"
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
                      {['Bánh sinh nhật ít ngọt', 'Croissant bơ Pháp', 'Sourdough nguyên cám', 'Tea break văn phòng', 'Nến & topper'].map((s) => (
                        <button
                          key={s}
                          type="button"
                          onMouseDown={() => {
                            recordSearchQuery(s);
                            navigate(`/market?search=${encodeURIComponent(s)}`);
                          }}
                          className="px-2.5 py-1 rounded-md border border-[#543724]/15 text-xs text-[#543724] hover:border-[#B88635] cursor-pointer"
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

          {/* 3. Seasonal Editorial Hero Banner */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
            <div className="lg:col-span-5 flex flex-col justify-between py-2 lg:py-6">
              <div className="space-y-4">
                <p className="text-xs font-semibold tracking-wider text-[#B88635]">
                  Sàn thương mại ngành bánh · {deliveryCity}
                </p>
                <h1
                  className="font-editorial font-semibold text-[#2A1C12] leading-[1.12] tracking-tight"
                  style={{ fontSize: 'clamp(1.95rem, 3.4vw, 3.1rem)', textWrap: 'balance' }}
                >
                  {t.heroTitle}
                </h1>
                <p className="text-sm sm:text-base text-[#4A2F1D]/82 leading-relaxed max-w-xl">
                  Đặt bánh tươi trong ngày, chọn hộp quà theo dịp lễ, lập kế hoạch tiệc hoặc tự thiết kế chiếc bánh 3D của riêng bạn từ hàng trăm tiệm bánh và nghệ nhân.
                </p>
              </div>
              <div className="pt-6 flex flex-wrap items-center gap-3">
                <Link to="/market" className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg gold-cta text-sm font-medium whitespace-nowrap">
                  Khám phá Chợ bánh
                  <ArrowRight className="w-4 h-4 text-[#EBD29B]" />
                </Link>
                <Link to="/cake-studio" className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg border border-[#D4A657]/55 bg-[#FFF9ED] text-[#2A1C12] text-sm font-medium hover:bg-[#F7EFE0] whitespace-nowrap">
                  <Sparkles className="w-4 h-4 text-[#B88635]" />
                  Thiết kế bánh 3D
                </Link>
              </div>
            </div>

            <div className="lg:col-span-7">
              <div className="w-full h-[220px] sm:h-[340px] lg:h-full min-h-[220px] rounded-xl overflow-hidden bg-[#F7EFE0] border border-[#D4A657]/35 shadow-[0_18px_48px_-22px_rgba(169,121,45,0.35)]">
                <SafeImage
                  src="/images/hero-bakery.jpg"
                  alt="Bánh tươi thủ công BAKERA — Croissant, Sourdough và bánh kem tiệc"
                  className="w-full h-full object-cover"
                />
              </div>
            </div>
          </div>

          {/* 4. Visual Quick Categories (Visible in mobile fold!) */}
          <div className="grid grid-cols-3 sm:grid-cols-6 gap-2.5 sm:gap-4 pt-1">
            {QUICK_CATEGORIES.map((g) => (
              <Link
                key={g.id}
                to={`/market/${encodeURIComponent(g.marketplaceCategory)}`}
                className="group rounded-xl overflow-hidden bg-[#FFFDF8] border border-[#D4A657]/25 hover:border-[#B88635] transition-colors flex flex-col"
              >
                <div className="aspect-[4/3] bg-[#F5EDE1] overflow-hidden">
                  <SafeImage src={g.imageUrl} alt={g.labelVi} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
                </div>
                <span className="px-2 py-2 text-[11px] sm:text-xs font-semibold text-center text-[#2A1C12] line-clamp-1">
                  {g.labelVi}
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {isDemoFallback && (
        <div className="max-w-[1320px] mx-auto px-4 sm:px-6 pt-6">
          <div className="flex items-center gap-2.5 p-3.5 rounded-xl bg-[#FFF6E5] border border-[#D4A657]/50 text-xs text-[#543724]">
            <Info className="w-4 h-4 text-[#B88635] shrink-0" />
            <span>
              Đang hiển thị dữ liệu <strong>Beta Demo chỉ đọc</strong> (500 tiệm bánh & 3.000 sản phẩm mẫu do chưa kết nối DB sản xuất). Thanh toán tạm tắt để bảo toàn dữ liệu.
            </span>
          </div>
        </div>
      )}

      {/* 5. Featured Promotions & Vouchers (Spotlight Consumer Band) */}
      <section className="max-w-[1320px] mx-auto px-4 sm:px-6 pt-10">
        <div className="rounded-2xl bg-gradient-to-br from-[#2A1C12] via-[#3B2617] to-[#4E3320] p-5 sm:p-7 text-[#FFF6E5] border border-[#D4A657]/40 space-y-5">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div className="space-y-1">
              <p className="text-[11px] font-semibold uppercase tracking-widest text-[#EBD29B] inline-flex items-center gap-1.5">
                <Tag className="w-3.5 h-3.5" /> Ưu đãi nổi bật hôm nay
              </p>
              <h2 className="font-editorial text-2xl sm:text-3xl font-semibold text-[#FFFDF8]">
                Săn mã giảm giá & combo hời mỗi ngày
              </h2>
              <p className="text-xs text-[#F5EDE1]/80">
                Điều kiện áp dụng minh bạch theo giá trị đơn hàng — không đồng hồ đếm ngược giả.
              </p>
            </div>
            <Link
              to="/promotions"
              className="px-4 py-2 rounded-lg bg-[#D4A657] text-[#2A1C12] text-xs font-semibold hover:bg-[#EBD29B] whitespace-nowrap transition-colors"
            >
              Khám phá 50 ưu đãi →
            </Link>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
            {PROMO_HIGHLIGHTS.map((p) => (
              <div
                key={p.id}
                className="p-4 rounded-xl border border-[#EBD29B]/30 bg-[#FFFDF8] text-[#2A1C12] flex flex-col justify-between gap-3"
              >
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-mono font-bold px-2 py-0.5 rounded bg-[#FFF6E5] text-[#8A5A19] border border-[#D4A657]/40">
                      {p.code}
                    </span>
                    <span className="text-[11px] font-medium text-[#35483D]">
                      Đơn từ {formatVnd(p.minOrderVnd, locale)}
                    </span>
                  </div>
                  <h3 className="text-sm font-semibold text-[#2A1C12] leading-snug">{p.titleVi}</h3>
                  <p className="text-xs text-[#543724]/75 line-clamp-2">{p.description}</p>
                </div>
                <div className="flex items-center justify-between pt-2 border-t border-[#543724]/10 text-xs">
                  <Link to="/market" className="text-[#543724]/75 hover:text-[#2A1C12]">
                    Dùng ngay
                  </Link>
                  <button
                    type="button"
                    onClick={() => handleCopyPromo(p.code)}
                    className="px-3 py-1 rounded-md bg-[#543724] text-[#FFFDF8] text-[11px] font-semibold hover:bg-[#3F281A] cursor-pointer"
                  >
                    Sao chép mã
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 6. Same-Day Delivery Picks */}
      <section className="max-w-[1320px] mx-auto px-4 sm:px-6 pt-14">
        <div className="flex items-end justify-between mb-5">
          <div>
            <h2 className="font-editorial text-2xl sm:text-3xl font-semibold text-[#543724] flex items-center gap-2">
              <Clock className="w-6 h-6 text-[#B88635]" /> Giao nhanh trong ngày tại {deliveryCity}
            </h2>
            <p className="text-xs sm:text-sm text-[#543724]/70 mt-0.5">Bánh nướng mới sáng nay, mua lẻ từ 1 chiếc</p>
          </div>
          <Link to={`/market?sameDay=true&city=${encodeURIComponent(deliveryCity)}`} className="text-xs sm:text-sm font-medium text-[#543724] hover:text-[#B88635] whitespace-nowrap">
            Xem tất cả →
          </Link>
        </div>
        {loading ? (
          <div className="grid grid-cols-2 lg:grid-cols-3 gap-5">
            {[1, 2, 3].map((n) => <div key={n} className="h-72 rounded-xl bg-[#F5EDE1]/60 animate-pulse" />)}
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-3 gap-4 sm:gap-6">
            {sameDayProducts.map((item) => (
              <ProductMiniCard key={item.id} item={item} checkoutDisabled={checkoutDisabled} />
            ))}
          </div>
        )}
      </section>

      {/* 7. Shop by Occasion (Compact strip) */}
      <section className="max-w-[1320px] mx-auto px-4 sm:px-6 pt-10">
        <div className="flex items-center justify-between mb-3.5 gap-3">
          <h2 className="font-editorial text-xl sm:text-2xl font-semibold text-[#543724] flex items-center gap-2">
            <CalendarHeart className="w-5 h-5 text-[#B88635]" /> Dịp lễ & sự kiện
          </h2>
          <Link to="/moments" className="text-xs font-semibold text-[#543724] hover:text-[#B88635] whitespace-nowrap">
            Xem 20 dịp →
          </Link>
        </div>
        <div className="flex gap-3 overflow-x-auto pb-2 lg:grid lg:grid-cols-6 lg:overflow-visible">
          {MOMENT_OCCASIONS.slice(0, 6).map((occ) => (
            <Link
              key={occ.slug}
              to={`/moments/${occ.slug}`}
              className="group relative min-w-[140px] lg:min-w-0 h-24 rounded-xl overflow-hidden bg-[#F5EDE1] shrink-0"
            >
              <SafeImage src={occ.imageUrl} alt={occ.labelVi} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
              <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/25 to-transparent flex flex-col justify-end p-2.5 text-white">
                <p className="text-xs font-semibold leading-tight truncate">{occ.labelVi}</p>
                <p className="text-[10px] text-white/80">Từ {formatVnd(occ.budgetFromVnd, locale)}</p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* 8. Best Sellers */}
      <section className="max-w-[1320px] mx-auto px-4 sm:px-6 pt-14">
        <div className="flex items-end justify-between mb-5">
          <div>
            <h2 className="font-editorial text-2xl sm:text-3xl font-semibold text-[#543724]">Được yêu thích nhất</h2>
            <p className="text-xs sm:text-sm text-[#543724]/70 mt-0.5">Đánh giá cao từ cộng đồng người mua bánh trên toàn quốc</p>
          </div>
          <Link to="/market?sort=rating" className="text-xs sm:text-sm font-medium text-[#543724] hover:text-[#B88635] whitespace-nowrap">Xem thêm →</Link>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-3 gap-4 sm:gap-6">
          {bestSellers.map((item) => (
            <ProductMiniCard key={`bs-${item.id}`} item={item} checkoutDisabled={checkoutDisabled} />
          ))}
        </div>
      </section>

      {/* 9. Bakeries Near You */}
      <section className="max-w-[1320px] mx-auto px-4 sm:px-6 pt-14">
        <div className="flex items-end justify-between mb-5">
          <div>
            <h2 className="font-editorial text-2xl sm:text-3xl font-semibold text-[#543724]">Tiệm bánh gần {deliveryCity}</h2>
            <p className="text-xs sm:text-sm text-[#543724]/70 mt-0.5">Bao gồm tiệm thủ công, chuỗi thương hiệu và bếp bánh tại gia (che giấu địa chỉ riêng)</p>
          </div>
          <Link to="/map" className="inline-flex items-center gap-1 text-xs sm:text-sm font-medium text-[#543724] hover:text-[#B88635] whitespace-nowrap">
            <MapPin className="w-4 h-4" /> Mở bản đồ →
          </Link>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {bakeries.map((b) => (
            <Link key={b.id} to={`/bakeries/${b.slug}`} className="group border border-[#543724]/12 rounded-xl overflow-hidden bg-white hover:border-[#B88635] transition-colors">
              <div className="aspect-[16/10] bg-[#F5EDE1] overflow-hidden">
                <SafeImage src={b.coverImage} alt={b.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
              </div>
              <div className="p-4 space-y-1">
                <p className="text-[11px] text-[#543724]/65">{b.district}, {b.city} · ★ {b.rating.toFixed(1)}</p>
                <h3 className="text-sm font-semibold text-[#2A1C12] truncate group-hover:text-[#B88635]">{b.name}</h3>
                <p className="text-xs text-[#543724]/70 line-clamp-2">{b.description}</p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* 10 & 11. Budget Picks & New Arrivals (balanced 2-row rhythm) */}
      <section className="max-w-[1320px] mx-auto px-4 sm:px-6 pt-14 grid grid-cols-1 lg:grid-cols-2 gap-10">
        <div className="space-y-4">
          <div className="flex items-end justify-between">
            <h2 className="font-editorial text-2xl font-semibold text-[#543724]">Bánh ngon dưới 100.000đ</h2>
            <Link to="/market?maxPrice=100000" className="text-xs font-medium text-[#543724] hover:text-[#B88635]">Xem hết →</Link>
          </div>
          <div className="grid grid-cols-2 gap-4">
            {budgetPicks.map((item) => (
              <ProductMiniCard key={`bd-${item.id}`} item={item} checkoutDisabled={checkoutDisabled} />
            ))}
          </div>
        </div>
        <div className="space-y-4">
          <div className="flex items-end justify-between">
            <h2 className="font-editorial text-2xl font-semibold text-[#543724]">Mới ra lò gần đây</h2>
            <Link to="/market?sort=newest" className="text-xs font-medium text-[#543724] hover:text-[#B88635]">Xem hết →</Link>
          </div>
          <div className="grid grid-cols-2 gap-4">
            {newArrivals.map((item) => (
              <ProductMiniCard key={`nw-${item.id}`} item={item} checkoutDisabled={checkoutDisabled} />
            ))}
          </div>
        </div>
      </section>

      {/* 12. Office Combos & Tea Break */}
      <section className="max-w-[1320px] mx-auto px-4 sm:px-6 pt-14">
        <div className="rounded-2xl bg-[#F5EDE1] border border-[#D4A657]/30 overflow-hidden grid grid-cols-1 lg:grid-cols-12 items-stretch">
          <div className="lg:col-span-5 min-h-[240px]">
            <SafeImage src="/images/office-teabreak.jpg" alt="Combo Tea Break văn phòng BAKERA" className="w-full h-full object-cover" />
          </div>
          <div className="lg:col-span-7 p-6 sm:p-8 flex flex-col justify-between gap-5">
            <div className="space-y-2">
              <p className="text-xs font-semibold tracking-wider text-[#B88635] flex items-center gap-1.5">
                <Briefcase className="w-4 h-4" /> BAKERA OFFICE · 100+ COMBO DOANH NGHIỆP
              </p>
              <h2 className="font-editorial text-2xl sm:text-3xl font-semibold text-[#2A1C12]">
                Bữa sáng, ăn xế & Tea Break hội nghị giao chuẩn giờ
              </h2>
              <p className="text-xs sm:text-sm text-[#4A2F1D]/80">
                Gói linh hoạt từ 5 đến 100+ khách, hỗ trợ hóa đơn VAT điện tử, giao đa địa chỉ và lịch đặt định kỳ hằng tuần.
              </p>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {OFFICE_HIGHLIGHTS.map((c) => (
                <Link key={c.id} to="/office" className="p-3 rounded-lg bg-[#FFFDF8] border border-[#543724]/10 hover:border-[#B88635]">
                  <p className="text-[11px] text-[#B88635] font-medium">{c.tierLabel} · {c.occasionType}</p>
                  <p className="text-xs font-semibold text-[#2A1C12] line-clamp-1 mt-0.5">{c.titleVi}</p>
                  <p className="text-xs font-mono font-semibold text-[#543724] mt-1">{formatVnd(c.priceVnd, locale)}</p>
                </Link>
              ))}
            </div>
            <div>
              <Link to="/office" className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg gold-cta text-sm font-medium">
                Khám phá BAKERA Office <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* 13. Seasonal Collections */}
      <section className="max-w-[1320px] mx-auto px-4 sm:px-6 pt-14">
        <div className="flex items-end justify-between mb-5">
          <h2 className="font-editorial text-2xl sm:text-3xl font-semibold text-[#543724]">Bộ sưu tập theo mùa & chủ đề</h2>
          <Link to="/moments" className="text-xs sm:text-sm font-medium text-[#543724] hover:text-[#B88635]">50 bộ sưu tập →</Link>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {COLLECTION_HIGHLIGHTS.map((col) => (
            <Link key={col.id} to={`/moments/${col.occasionSlug}`} className="group rounded-xl overflow-hidden border border-[#543724]/12 bg-white hover:border-[#B88635]">
              <div className="aspect-[4/3] bg-[#F5EDE1] overflow-hidden">
                <SafeImage src={col.imageUrl} alt={col.titleVi} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
              </div>
              <div className="p-4 space-y-1">
                <p className="text-[11px] text-[#B88635]">{col.badge} · {col.productCount} mẫu</p>
                <h3 className="text-sm font-semibold text-[#2A1C12] line-clamp-1">{col.titleVi}</h3>
                <p className="text-xs font-mono text-[#543724]/75">Từ {formatVnd(col.priceFromVnd, locale)}</p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* 14. Custom Cake Design Studio 3.0 */}
      <section className="max-w-[1320px] mx-auto px-4 sm:px-6 pt-14">
        <div className="flex items-end justify-between mb-5">
          <div>
            <h2 className="font-editorial text-2xl sm:text-3xl font-semibold text-[#543724]">Thiết kế bánh 3D theo ý riêng</h2>
            <p className="text-xs sm:text-sm text-[#543724]/70 mt-0.5">Chọn từ 200 mẫu gợi ý, tùy biến hình dáng, tầng bánh, kem bắt hoa và phụ kiện</p>
          </div>
          <Link to="/cake-studio" className="text-xs sm:text-sm font-medium text-[#543724] hover:text-[#B88635] whitespace-nowrap">Mở Cake Studio →</Link>
        </div>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
          {CAKE_TEMPLATE_HIGHLIGHTS.map((tpl) => (
            <Link key={tpl.id} to="/cake-studio" className="group rounded-xl overflow-hidden border border-[#D4A657]/25 bg-white hover:border-[#B88635]">
              <div className="aspect-[4/3] bg-[#F5EDE1] overflow-hidden">
                <SafeImage src={tpl.imageUrl} alt={tpl.nameVi} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
              </div>
              <div className="p-3.5 space-y-1">
                <p className="text-[11px] text-[#543724]/65">{tpl.occasion} · {tpl.tiers} tầng · {tpl.servings} phần</p>
                <h3 className="text-xs sm:text-sm font-semibold text-[#2A1C12] line-clamp-1">{tpl.nameVi}</h3>
                <p className="text-xs font-mono text-[#B88635]">Ước tính {formatVnd(tpl.estimatedPriceVnd, locale)}</p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* 15 & 20. Subscriptions & Event Party Planner */}
      <section className="max-w-[1320px] mx-auto px-4 sm:px-6 pt-14 grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="rounded-2xl p-7 bg-[#FFFCF4] border border-[#D4A657]/35 flex flex-col justify-between gap-4">
          <div className="space-y-2">
            <p className="text-xs font-semibold text-[#35483D] flex items-center gap-1.5">
              <Repeat className="w-4 h-4" /> BAKERA SUBSCRIPTION
            </p>
            <h2 className="font-editorial text-2xl font-semibold text-[#2A1C12]">Giao bánh mì sáng & hộp bánh định kỳ</h2>
            <p className="text-xs sm:text-sm text-[#543724]/75">
              Tự chọn ngày giao, khung giờ, thực đơn và tạm hoãn bất cứ lúc nào. Tuyệt đối không tự động trừ tiền khi chưa có xác nhận.
            </p>
          </div>
          <Link to="/subscriptions" className="self-start px-5 py-2.5 rounded-lg bg-[#35483D] text-[#FFFDF8] text-sm font-medium hover:bg-[#27362D]">
            Tạo lịch giao định kỳ
          </Link>
        </div>

        <div className="rounded-2xl p-7 bg-[#F5EDE1] border border-[#D4A657]/35 flex flex-col justify-between gap-4">
          <div className="space-y-2">
            <p className="text-xs font-semibold text-[#B88635] flex items-center gap-1.5">
              <PartyPopper className="w-4 h-4" /> BAKERA PARTY PLANNER
            </p>
            <h2 className="font-editorial text-2xl font-semibold text-[#2A1C12]">Tự tính số lượng bánh & chi phí bữa tiệc</h2>
            <p className="text-xs sm:text-sm text-[#543724]/75">
              Nhập số khách, ngân sách và chế độ ăn — nhận ngay kế hoạch gồm bánh chính, mini cakes, bánh mặn, đồ uống và phụ kiện.
            </p>
          </div>
          <Link to="/party-planner" className="self-start px-5 py-2.5 rounded-lg gold-cta text-sm font-medium">
            Mở công cụ lập tiệc
          </Link>
        </div>
      </section>

      {/* 16. Browse Consumer Categories Directory (32 groups summary) */}
      <section className="max-w-[1320px] mx-auto px-4 sm:px-6 pt-14">
        <div className="flex items-end justify-between mb-5">
          <div>
            <h2 className="font-editorial text-2xl font-semibold text-[#543724]">Khám phá theo nhóm sản phẩm</h2>
            <p className="text-xs sm:text-sm text-[#543724]/70 mt-0.5">32 nhóm hàng & 160 danh mục con (tách riêng nguyên liệu B2B khỏi mua lẻ)</p>
          </div>
          <Link to="/taxonomy" className="text-xs sm:text-sm font-medium text-[#543724] hover:text-[#B88635]">Xem toàn bộ →</Link>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
          {CONSUMER_GROUPS.map((g) => (
            <Link
              key={g.id}
              to={`/market/${encodeURIComponent(g.marketplaceCategory)}`}
              className="p-3.5 rounded-xl border border-[#543724]/12 bg-white hover:border-[#B88635] text-xs font-medium text-[#2A1C12] flex items-center justify-between gap-2"
            >
              <span className="truncate">{g.labelVi}</span>
              <ArrowRight className="w-3.5 h-3.5 text-[#B88635] shrink-0" />
            </Link>
          ))}
        </div>
      </section>

      {/* 17. Fresh Rescue */}
      <section className="max-w-[1320px] mx-auto px-4 sm:px-6 pt-14">
        <div className="flex items-end justify-between mb-5">
          <div>
            <h2 className="font-editorial text-2xl sm:text-3xl font-semibold text-[#35483D] flex items-center gap-2">
              <Leaf className="w-6 h-6" /> Giải cứu bánh tươi cuối ngày
            </h2>
            <p className="text-xs sm:text-sm text-[#543724]/70 mt-0.5">Bánh còn nguyên hạn chuẩn, ưu đãi tiết kiệm 45% khung giờ 18:00–20:30</p>
          </div>
          <Link to="/fresh" className="text-xs sm:text-sm font-medium text-[#35483D] hover:underline whitespace-nowrap">Xem mục Giải cứu →</Link>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 sm:gap-5">
          {rescueItems.map((item) => (
            <ProductMiniCard key={`rs-${item.id}`} item={item} checkoutDisabled={checkoutDisabled} isRescueView />
          ))}
        </div>
      </section>

      {/* 18. Inspiration, Recipes & Academy */}
      <section className="max-w-[1320px] mx-auto px-4 sm:px-6 pt-14">
        <h2 className="font-editorial text-2xl font-semibold text-[#543724] mb-5">Cảm hứng làm bánh & Góc cộng đồng</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          <Link to="/recipes" className="p-5 rounded-xl border border-[#543724]/12 bg-white hover:border-[#B88635] space-y-2">
            <p className="text-xs font-semibold text-[#B88635]">Thư viện công thức</p>
            <h3 className="text-base font-semibold text-[#2A1C12]">Tự nướng sourdough & croissant chuẩn thợ</h3>
            <p className="text-xs text-[#543724]/70">Quy đổi tỷ lệ Baker's percentage trực tiếp và mẹo xử lý bột tại nhà.</p>
          </Link>
          <Link to="/journal" className="p-5 rounded-xl border border-[#543724]/12 bg-white hover:border-[#B88635] space-y-2">
            <p className="text-xs font-semibold text-[#B88635]">Tạp chí nghề bánh</p>
            <h3 className="text-base font-semibold text-[#2A1C12]">Xu hướng bánh ít ngọt & bao bì bền vững</h3>
            <p className="text-xs text-[#543724]/70">Câu chuyện phía sau từng tiệm bánh thủ công Việt Nam.</p>
          </Link>
          <Link to="/academy" className="p-5 rounded-xl border border-[#543724]/12 bg-white hover:border-[#B88635] space-y-2">
            <p className="text-xs font-semibold text-[#B88635]">Học viện & Workshop</p>
            <h3 className="text-base font-semibold text-[#2A1C12]">Lớp làm bánh cuối tuần cùng nghệ nhân</h3>
            <p className="text-xs text-[#543724]/70">Trải nghiệm thực hành tại bếp mở dành cho người mới bắt đầu.</p>
          </Link>
        </div>
      </section>

      {/* 19. Party Accessories */}
      {accessories.length > 0 && (
        <section className="max-w-[1320px] mx-auto px-4 sm:px-6 pt-14">
          <div className="flex items-end justify-between mb-5">
            <div>
              <h2 className="font-editorial text-2xl font-semibold text-[#543724]">Phụ kiện tiệc, nến & topper</h2>
              <p className="text-xs sm:text-sm text-[#543724]/70 mt-0.5">Chọn thêm nến ánh vàng, thiệp viết tay và hoa khô đi kèm bánh</p>
            </div>
            <Link to="/market/Party%20Accessories" className="text-xs sm:text-sm font-medium text-[#543724] hover:text-[#B88635]">Xem thêm →</Link>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 sm:gap-5">
            {accessories.map((item) => (
              <ProductMiniCard key={`ac-${item.id}`} item={item} checkoutDisabled={checkoutDisabled} />
            ))}
          </div>
        </section>
      )}

      {/* 21. Personalized Recommendations */}
      {personalizedPicks.length > 0 && (
        <section className="max-w-[1320px] mx-auto px-4 sm:px-6 pt-14">
          <div className="flex items-end justify-between mb-5">
            <div>
              <h2 className="font-editorial text-2xl font-semibold text-[#543724]">Gợi ý dành riêng cho bạn</h2>
              <p className="text-xs text-[#543724]/65 mt-0.5">
                {personalizationOptIn ? `Dựa trên khu vực ${deliveryCity} và sở thích của bạn` : 'Bạn đang tắt cá nhân hóa — hiển thị sản phẩm phổ biến'}
              </p>
            </div>
            <Link to="/favorites" className="text-xs font-medium text-[#543724] hover:text-[#B88635]">Quản lý sở thích →</Link>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 sm:gap-5">
            {personalizedPicks.map((item) => (
              <ProductMiniCard key={`pr-${item.id}`} item={item} checkoutDisabled={checkoutDisabled} />
            ))}
          </div>
        </section>
      )}

      {/* 22. Recently Viewed */}
      {recentlyViewed.length > 0 && (
        <section className="max-w-[1320px] mx-auto px-4 sm:px-6 pt-14">
          <div className="flex items-end justify-between mb-5">
            <h2 className="font-editorial text-2xl font-semibold text-[#543724]">Sản phẩm bạn vừa xem</h2>
            <Link to="/favorites" className="text-xs font-medium text-[#543724] hover:text-[#B88635]">Xem tất cả →</Link>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-6 gap-4">
            {recentlyViewed.slice(0, 6).map((item) => (
              <Link key={item.slug} to={`/products/${item.slug}`} className="group border border-[#543724]/10 rounded-xl overflow-hidden bg-white">
                <div className="aspect-square bg-[#F5EDE1] overflow-hidden">
                  <SafeImage src={item.imageUrl} alt={item.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform" />
                </div>
                <div className="p-2.5">
                  <p className="text-xs font-medium text-[#2A1C12] line-clamp-1">{item.name}</p>
                  <p className="text-xs font-mono font-semibold text-[#543724] mt-0.5">{formatVnd(item.priceVnd, locale)}</p>
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* Repositioned Seller & B2B Ecosystem Banner (10% space) */}
      <section className="max-w-[1320px] mx-auto px-4 sm:px-6 pt-16">
        <div className="rounded-2xl bg-[#2A1C12] text-[#F7EFE0] p-7 sm:p-9 flex flex-col lg:flex-row lg:items-center justify-between gap-6 border border-[#D4A657]/30">
          <div className="space-y-2 max-w-2xl">
            <p className="text-xs font-semibold tracking-wider text-[#EBD29B] flex items-center gap-1.5">
              <Store className="w-4 h-4" />
              DÀNH CHO TIỆM BÁNH, HOME BAKER & ĐỐI TÁC CUNG ỨNG
            </p>
            <h2 className="font-editorial text-xl sm:text-2xl font-semibold text-[#FFFDF8]">
              Mở gian hàng bán bánh & quản lý vận hành ngay trên cùng một tài khoản
            </h2>
            <p className="text-xs sm:text-sm text-[#F5EDE1]/75 leading-relaxed">
              Nhận đơn lẻ, báo giá bánh thiết kế và truy cập trọn bộ công cụ POS, công thức, kho lạnh, nhà cung cấp B2B và nhượng quyền trong Kênh người bán.
            </p>
          </div>
          <div className="flex flex-wrap gap-3 shrink-0">
            <Link to="/workspace/dashboard" className="px-5 py-2.5 rounded-lg bg-[#D4A657] text-[#23160E] text-sm font-semibold hover:bg-[#EBD29B] whitespace-nowrap">
              Mở Kênh người bán
            </Link>
            <Link to="/suppliers" className="px-5 py-2.5 rounded-lg border border-[#F5EDE1]/30 text-[#FFFDF8] text-sm font-medium hover:bg-white/10 whitespace-nowrap">
              Hệ sinh thái B2B
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
};
