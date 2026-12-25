import React, { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Briefcase,
  CalendarHeart,
  Clock,
  Info,
  Leaf,
  MapPin,
  PartyPopper,
  RefreshCw,
  Repeat,
  Store,
  Tag,
  X,
} from 'lucide-react';
import { SafeImage } from '../components/SafeImage.tsx';
import { ProductCardV2, type ProductCardV2Item } from '../components/ProductCardV2.tsx';
import { LazySection } from '../components/LazySection.tsx';
import { HomepageHeroFold } from '../components/home/HomepageHeroFold.tsx';
import { useApp } from '../context/AppContext.tsx';
import { useCapabilities } from '../context/CapabilityContext.tsx';
import { formatVnd } from '../domain/i18n.ts';
import {
  getCakeDesignTemplates,
  getOccasionCollections,
  getOfficeCombos,
  getPromoPrograms,
  MOMENT_OCCASIONS,
} from '../domain/consumerCollections.ts';
import {
  isSectionVisibleForContext,
  loadHomepageSections,
  type HomepageSectionConfig,
} from '../domain/homepageConfig.ts';
import { fetchPublicJson } from '../lib/apiClient.ts';
import { trackEvent } from '../lib/analytics.ts';

interface OrgSummary {
  id: number;
  slug: string;
  name: string;
  city: string;
  district: string;
  coverImage: string;
  description: string;
}

const PROMO_HIGHLIGHTS = getPromoPrograms().slice(0, 4);
const OFFICE_HIGHLIGHTS = getOfficeCombos().slice(0, 3);
const COLLECTION_HIGHLIGHTS = getOccasionCollections().slice(0, 4);
const CAKE_TEMPLATE_HIGHLIGHTS = getCakeDesignTemplates().slice(0, 4);

export const HomePage: React.FC = () => {
  const { locale, deliveryCity, recentlyViewed, showToast } = useApp();
  const { capabilities } = useCapabilities();
  const checkoutDisabled = capabilities.checkoutDisabled;

  const [sectionConfigs, setSectionConfigs] = useState<HomepageSectionConfig[]>(() =>
    loadHomepageSections(),
  );
  const [sameDayProducts, setSameDayProducts] = useState<ProductCardV2Item[]>([]);
  const [bestSellers, setBestSellers] = useState<ProductCardV2Item[]>([]);
  const [budgetPicks, setBudgetPicks] = useState<ProductCardV2Item[]>([]);
  const [newArrivals, setNewArrivals] = useState<ProductCardV2Item[]>([]);
  const [rescueItems, setRescueItems] = useState<ProductCardV2Item[]>([]);
  const [accessories, setAccessories] = useState<ProductCardV2Item[]>([]);
  const [bakeries, setBakeries] = useState<OrgSummary[]>([]);
  const [bannerDismissed, setBannerDismissed] = useState(false);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);

  useEffect(() => {
    const sync = () => setSectionConfigs(loadHomepageSections());
    window.addEventListener('bakera-homepage-updated', sync);
    window.addEventListener('storage', sync);
    fetchPublicJson<{ homepageSections?: HomepageSectionConfig[] }>('/api/public/cms/config', { ttlMs: 30_000 })
      .then((cms) => {
        if (cms?.homepageSections?.length) setSectionConfigs(cms.homepageSections);
      })
      .catch(() => {});
    return () => {
      window.removeEventListener('bakera-homepage-updated', sync);
      window.removeEventListener('storage', sync);
    };
  }, []);

  const loadData = useCallback(async (city: string, signal?: AbortSignal) => {
    setLoading(true);
    setLoadError(false);
    const cityParam = encodeURIComponent(city);
    try {
      const [sameDay, best, budget, newest, rescue, acc, orgs] = await Promise.all([
        fetchPublicJson<any>(`/api/products?audience=consumer&sameDay=true&city=${cityParam}&limit=6`, { signal }).catch(() => null),
        fetchPublicJson<any>('/api/products?audience=consumer&sort=rating&limit=6', { signal }).catch(() => null),
        fetchPublicJson<any>('/api/products?audience=consumer&maxPrice=100000&limit=4', { signal }).catch(() => null),
        fetchPublicJson<any>('/api/products?audience=consumer&sort=newest&limit=4', { signal }).catch(() => null),
        fetchPublicJson<any>('/api/products?rescue=true&limit=4', { signal }).catch(() => null),
        fetchPublicJson<any>('/api/products?category=Party%20Accessories&limit=4', { signal }).catch(() => null),
        fetchPublicJson<any>(`/api/organizations?mode=consumer&city=${cityParam}&limit=4`, { signal }).catch(() => null),
      ]);
      if (signal?.aborted) return;
      const primary = best || sameDay || newest;
      if (!primary) {
        setLoadError(true);
      } else {
        setSameDayProducts((sameDay?.products?.length ? sameDay.products : best?.products || []).slice(0, 6));
        setBestSellers((best?.products || []).slice(0, 6));
        setBudgetPicks((budget?.products || []).slice(0, 4));
        setNewArrivals((newest?.products || []).slice(0, 4));
        setRescueItems((rescue?.products || []).slice(0, 4));
        setAccessories((acc?.products || []).slice(0, 4));
        setBakeries((orgs?.organizations || []).slice(0, 4));
      }
    } finally {
      if (!signal?.aborted) setLoading(false);
    }
  }, []);

  useEffect(() => {
    trackEvent('homepage_view', { city: deliveryCity });
    const controller = new AbortController();
    loadData(deliveryCity, controller.signal);
    return () => controller.abort();
  }, [deliveryCity, loadData]);

  const handleCopyPromo = (code: string) => {
    navigator.clipboard?.writeText(code).catch(() => {});
    showToast(`Đã sao chép mã ưu đãi ${code}`, 'success');
  };

  const renderSection = (cfg: HomepageSectionConfig) => {
    switch (cfg.id) {
      case 'promotions':
        return (
          <section key={cfg.id} className="max-w-[1320px] mx-auto px-3.5 sm:px-6 pt-7 sm:pt-9">
            <div className="bk-banner bg-[#543724] p-4 sm:p-6 text-[#FFFDF8] space-y-4">
              <div className="flex flex-wrap items-end justify-between gap-2.5">
                <div className="space-y-0.5">
                  <p className="text-[11px] font-semibold text-[#D4A657] inline-flex items-center gap-1.5">
                    <Tag className="w-3.5 h-3.5" /> Ưu đãi nổi bật hôm nay
                  </p>
                  <h2 className="font-editorial text-xl sm:text-2xl font-semibold text-[#FFFDF8]">
                    Mã giảm giá & combo hời dễ dùng mỗi ngày
                  </h2>
                </div>
                <Link
                  to="/promotions"
                  className="px-4 py-1.5 rounded-full bg-[#D4A657] text-[#2A1C12] text-xs font-semibold hover:bg-[#E0B569] whitespace-nowrap transition-colors"
                >
                  Xem 50 ưu đãi →
                </Link>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                {PROMO_HIGHLIGHTS.map((p) => (
                  <div
                    key={p.id}
                    className="p-3.5 rounded-2xl bg-[#FFFDF8] text-[#2A1C12] flex flex-col justify-between gap-2.5"
                  >
                    <div className="space-y-1">
                      <div className="flex items-center justify-between gap-2 text-[11px]">
                        <span className="font-mono font-bold text-[#8F651D]">{p.code}</span>
                        <span className="text-[#35483D] font-medium">
                          Từ {formatVnd(p.minOrderVnd, locale)}
                        </span>
                      </div>
                      <h3 className="text-sm font-semibold text-[#2A1C12] leading-snug line-clamp-1">
                        {p.titleVi}
                      </h3>
                      <p className="text-xs text-[#543724]/70 line-clamp-2">{p.description}</p>
                    </div>
                    <div className="flex items-center justify-between pt-2 border-t border-[#543724]/10 text-xs">
                      <Link to="/market" className="text-[#543724]/70 hover:text-[#2A1C12]">
                        Dùng ngay
                      </Link>
                      <button
                        type="button"
                        onClick={() => handleCopyPromo(p.code)}
                        className="px-3 py-1 rounded-full bg-[#543724] text-[#FFFDF8] text-[11px] font-semibold hover:bg-[#3E281A] cursor-pointer"
                      >
                        Sao chép
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </section>
        );

      case 'same_day':
        return (
          <section key={cfg.id} className="max-w-[1320px] mx-auto px-3.5 sm:px-6 pt-9 sm:pt-12">
            <div className="flex items-end justify-between gap-3 mb-4">
              <div>
                <h2 className="font-editorial text-xl sm:text-2xl font-semibold text-[#2A1C12] flex items-center gap-2">
                  <Clock className="w-5 h-5 text-[#B88635] shrink-0" /> Giao nhanh tại {deliveryCity}
                </h2>
                <p className="text-xs text-[#543724]/65 mt-0.5">Bánh nướng mới sáng nay, đặt lẻ từ 1 chiếc</p>
              </div>
              <Link to={`/market?sameDay=true&city=${encodeURIComponent(deliveryCity)}`} className="text-xs font-semibold text-[#543724] hover:text-[#B88635] whitespace-nowrap">
                Xem tất cả →
              </Link>
            </div>
            {loading ? (
              <div className="grid grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-5">
                {[1, 2, 3, 4].map((n) => <div key={n} className="h-60 rounded-2xl bakera-skeleton" />)}
              </div>
            ) : loadError ? (
              <div className="p-6 rounded-2xl bg-[#FAF5EC] text-center space-y-2 border border-[#543724]/10">
                <p className="text-sm text-[#543724]">Chưa thể tải danh sách bánh lúc này.</p>
                <button
                  type="button"
                  onClick={() => loadData(deliveryCity)}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#543724] text-[#FFFDF8] text-xs font-semibold cursor-pointer"
                >
                  <RefreshCw className="w-3.5 h-3.5" /> Thử lại
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-5">
                {sameDayProducts.map((item) => (
                  <ProductCardV2 key={item.id} item={item} checkoutDisabled={checkoutDisabled} />
                ))}
              </div>
            )}
          </section>
        );

      case 'occasions_compact':
        return (
          <section key={cfg.id} className="max-w-[1320px] mx-auto px-3.5 sm:px-6 pt-9 sm:pt-11">
            <div className="flex items-center justify-between gap-3 mb-3">
              <h2 className="font-editorial text-lg sm:text-xl font-semibold text-[#2A1C12] flex items-center gap-2">
                <CalendarHeart className="w-5 h-5 text-[#B88635]" /> Dịp lễ & sự kiện
              </h2>
              <Link to="/moments" className="text-xs font-semibold text-[#543724] hover:text-[#B88635] whitespace-nowrap">
                Xem 20 dịp →
              </Link>
            </div>
            <div className="flex gap-2.5 overflow-x-auto no-scrollbar pb-1 lg:grid lg:grid-cols-6 lg:overflow-visible">
              {MOMENT_OCCASIONS.slice(0, 6).map((occ) => (
                <Link
                  key={occ.slug}
                  to={`/moments/${occ.slug}`}
                  className="group relative min-w-[136px] lg:min-w-0 h-[88px] rounded-2xl overflow-hidden bg-[#F5EDE1] shrink-0"
                >
                  <SafeImage src={occ.imageUrl} alt={occ.labelVi} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/25 to-transparent flex flex-col justify-end p-2.5 text-white">
                    <p className="text-xs font-semibold leading-tight truncate">{occ.labelVi}</p>
                    <p className="text-[10px] text-white/85">Từ {formatVnd(occ.budgetFromVnd, locale)}</p>
                  </div>
                </Link>
              ))}
            </div>
          </section>
        );

      case 'best_sellers':
        return (
          <LazySection key={cfg.id} minHeight={280} className="max-w-[1320px] mx-auto px-3.5 sm:px-6 pt-9 sm:pt-12">
            <div className="flex items-end justify-between gap-3 mb-4">
              <h2 className="font-editorial text-xl sm:text-2xl font-semibold text-[#2A1C12]">Được yêu thích nhất</h2>
              <Link to="/market?sort=rating" className="text-xs font-semibold text-[#543724] hover:text-[#B88635] whitespace-nowrap">Xem thêm →</Link>
            </div>
            <div className="grid grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-5">
              {bestSellers.map((item) => (
                <ProductCardV2 key={`bs-${item.id}`} item={item} checkoutDisabled={checkoutDisabled} />
              ))}
            </div>
          </LazySection>
        );

      case 'bakeries_near':
        return (
          <LazySection key={cfg.id} minHeight={220} className="max-w-[1320px] mx-auto px-3.5 sm:px-6 pt-9 sm:pt-12">
            <div className="flex items-end justify-between gap-3 mb-4">
              <h2 className="font-editorial text-xl sm:text-2xl font-semibold text-[#2A1C12]">Tiệm bánh gần {deliveryCity}</h2>
              <Link to="/map" className="inline-flex items-center gap-1 text-xs font-semibold text-[#543724] hover:text-[#B88635] whitespace-nowrap">
                <MapPin className="w-3.5 h-3.5" /> Mở bản đồ →
              </Link>
            </div>
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-5">
              {bakeries.map((b) => (
                <Link key={b.id} to={`/bakeries/${b.slug}`} className="group bk-surface-card overflow-hidden">
                  <div className="aspect-[16/10] bg-[#F5EDE1] overflow-hidden">
                    <SafeImage src={b.coverImage} alt={b.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
                  </div>
                  <div className="p-3 sm:p-3.5 space-y-1">
                    <p className="text-[11px] text-[#543724]/60 truncate">{b.district}, {b.city}</p>
                    <h3 className="text-xs sm:text-sm font-semibold text-[#2A1C12] truncate group-hover:text-[#B88635]">{b.name}</h3>
                  </div>
                </Link>
              ))}
            </div>
          </LazySection>
        );

      case 'budget_and_new':
        return (
          <LazySection key={cfg.id} minHeight={260} className="max-w-[1320px] mx-auto px-3.5 sm:px-6 pt-9 sm:pt-12">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              <div className="space-y-3.5">
                <div className="flex items-end justify-between">
                  <h2 className="font-editorial text-xl font-semibold text-[#2A1C12]">Bánh ngon dưới 100.000đ</h2>
                  <Link to="/market?maxPrice=100000" className="text-xs font-semibold text-[#543724] hover:text-[#B88635]">Xem hết →</Link>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  {budgetPicks.map((item) => (
                    <ProductCardV2 key={`bd-${item.id}`} item={item} checkoutDisabled={checkoutDisabled} />
                  ))}
                </div>
              </div>
              <div className="space-y-3.5">
                <div className="flex items-end justify-between">
                  <h2 className="font-editorial text-xl font-semibold text-[#2A1C12]">Mới ra lò gần đây</h2>
                  <Link to="/market?sort=newest" className="text-xs font-semibold text-[#543724] hover:text-[#B88635]">Xem hết →</Link>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  {newArrivals.map((item) => (
                    <ProductCardV2 key={`nw-${item.id}`} item={item} checkoutDisabled={checkoutDisabled} />
                  ))}
                </div>
              </div>
            </div>
          </LazySection>
        );

      case 'office_combos':
        return (
          <LazySection key={cfg.id} minHeight={260} className="max-w-[1320px] mx-auto px-3.5 sm:px-6 pt-9 sm:pt-12">
            <div className="bk-banner bg-[#F5EDE1] overflow-hidden grid grid-cols-1 lg:grid-cols-12 items-stretch border border-[#543724]/10">
              <div className="lg:col-span-5 min-h-[190px]">
                <SafeImage src="/images/office-teabreak.jpg" alt="Combo Tea Break văn phòng BAKERA" className="w-full h-full object-cover" />
              </div>
              <div className="lg:col-span-7 p-5 sm:p-7 flex flex-col justify-between gap-4">
                <div className="space-y-1.5">
                  <p className="text-xs font-semibold text-[#B88635] flex items-center gap-1.5">
                    <Briefcase className="w-4 h-4" /> Bánh văn phòng & Tea Break
                  </p>
                  <h2 className="font-editorial text-xl sm:text-2xl font-semibold text-[#2A1C12]">
                    Gói linh hoạt từ 5 đến 100+ khách, giao chuẩn giờ
                  </h2>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                  {OFFICE_HIGHLIGHTS.map((c) => (
                    <Link key={c.id} to="/office" className="p-3 rounded-2xl bg-[#FFFDF8] border border-[#543724]/10 hover:border-[#B88635]">
                      <p className="text-[11px] text-[#B88635] font-medium truncate">{c.tierLabel}</p>
                      <p className="text-xs font-semibold text-[#2A1C12] line-clamp-1 mt-0.5">{c.titleVi}</p>
                      <p className="text-xs font-mono font-semibold text-[#543724] mt-1">{formatVnd(c.priceVnd, locale)}</p>
                    </Link>
                  ))}
                </div>
                <div>
                  <Link to="/office" className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full bg-[#543724] text-[#FFFDF8] text-xs sm:text-sm font-semibold hover:bg-[#3E281A]">
                    Khám phá Combo Văn phòng <ArrowRight className="w-4 h-4" />
                  </Link>
                </div>
              </div>
            </div>
          </LazySection>
        );

      case 'rescue':
        return rescueItems.length ? (
          <LazySection key={cfg.id} minHeight={240} className="max-w-[1320px] mx-auto px-3.5 sm:px-6 pt-9 sm:pt-12">
            <div className="flex items-end justify-between gap-3 mb-4">
              <div>
                <h2 className="font-editorial text-xl sm:text-2xl font-semibold text-[#35483D] flex items-center gap-2">
                  <Leaf className="w-5 h-5" /> Giải cứu bánh tươi cuối ngày
                </h2>
                <p className="text-xs text-[#543724]/65 mt-0.5">Bánh còn nguyên hạn chuẩn, ưu đãi tiết kiệm 18:00–20:30</p>
              </div>
              <Link to="/fresh" className="text-xs font-semibold text-[#35483D] hover:underline whitespace-nowrap">Xem tất cả →</Link>
            </div>
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-5">
              {rescueItems.map((item) => (
                <ProductCardV2 key={`rs-${item.id}`} item={item} checkoutDisabled={checkoutDisabled} isRescueView />
              ))}
            </div>
          </LazySection>
        ) : null;

      case 'collections':
        return (
          <LazySection key={cfg.id} minHeight={220} className="max-w-[1320px] mx-auto px-3.5 sm:px-6 pt-9 sm:pt-12">
            <div className="flex items-end justify-between gap-3 mb-4">
              <h2 className="font-editorial text-xl sm:text-2xl font-semibold text-[#2A1C12]">Bộ sưu tập theo mùa</h2>
              <Link to="/moments" className="text-xs font-semibold text-[#543724] hover:text-[#B88635]">50 bộ sưu tập →</Link>
            </div>
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-5">
              {COLLECTION_HIGHLIGHTS.map((col) => (
                <Link key={col.id} to={`/moments/${col.occasionSlug}`} className="group bk-surface-card overflow-hidden">
                  <div className="aspect-[4/3] bg-[#F5EDE1] overflow-hidden">
                    <SafeImage src={col.imageUrl} alt={col.titleVi} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
                  </div>
                  <div className="p-3 sm:p-3.5 space-y-0.5">
                    <p className="text-[11px] text-[#B88635]">{col.productCount} mẫu</p>
                    <h3 className="text-xs sm:text-sm font-semibold text-[#2A1C12] line-clamp-1">{col.titleVi}</h3>
                    <p className="text-xs font-mono text-[#543724]/70">Từ {formatVnd(col.priceFromVnd, locale)}</p>
                  </div>
                </Link>
              ))}
            </div>
          </LazySection>
        );

      case 'services_duo':
        return (
          <LazySection key={cfg.id} minHeight={180} className="max-w-[1320px] mx-auto px-3.5 sm:px-6 pt-9 sm:pt-12">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              <div className="bk-banner p-6 bg-[#FAF5EC] border border-[#543724]/10 flex flex-col justify-between gap-4">
                <div className="space-y-1.5">
                  <p className="text-xs font-semibold text-[#35483D] flex items-center gap-1.5">
                    <Repeat className="w-4 h-4" /> Giao bánh định kỳ
                  </p>
                  <h2 className="font-editorial text-xl font-semibold text-[#2A1C12]">Bánh mì sáng & hộp bánh hàng tuần</h2>
                  <p className="text-xs text-[#543724]/70">Chủ động chọn ngày giao, tạm dừng bất cứ lúc nào.</p>
                </div>
                <Link to="/subscriptions" className="self-start px-5 py-2 rounded-full bg-[#35483D] text-[#FFFDF8] text-xs font-semibold">
                  Tạo lịch giao
                </Link>
              </div>
              <div className="bk-banner p-6 bg-[#F5EDE1] border border-[#543724]/10 flex flex-col justify-between gap-4">
                <div className="space-y-1.5">
                  <p className="text-xs font-semibold text-[#B88635] flex items-center gap-1.5">
                    <PartyPopper className="w-4 h-4" /> Lập kế hoạch tiệc
                  </p>
                  <h2 className="font-editorial text-xl font-semibold text-[#2A1C12]">Tự tính số lượng bánh & chi phí</h2>
                  <p className="text-xs text-[#543724]/70">Nhập số khách để nhận ngay đề xuất combo & phụ kiện.</p>
                </div>
                <Link to="/party-planner" className="self-start px-5 py-2 rounded-full bg-[#543724] text-[#FFFDF8] text-xs font-semibold">
                  Mở công cụ lập tiệc
                </Link>
              </div>
            </div>
          </LazySection>
        );

      case 'cake_studio_secondary':
        return (
          <LazySection key={cfg.id} minHeight={210} className="max-w-[1320px] mx-auto px-3.5 sm:px-6 pt-9 sm:pt-12">
            <div className="rounded-2xl bg-[#FAF5EC] border border-[#543724]/10 p-4 sm:p-6 space-y-4">
              <div className="flex flex-wrap items-end justify-between gap-2">
                <div>
                  <p className="text-[11px] font-semibold text-[#543724]/60">Công cụ phụ trợ đặt bánh riêng</p>
                  <h2 className="font-editorial text-lg sm:text-xl font-semibold text-[#2A1C12]">
                    Thiết kế bánh 3D theo yêu cầu
                  </h2>
                </div>
                <Link to="/cake-studio" className="text-xs font-semibold text-[#543724] hover:text-[#B88635] whitespace-nowrap">
                  Mở Cake Studio →
                </Link>
              </div>
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
                {CAKE_TEMPLATE_HIGHLIGHTS.map((tpl) => (
                  <Link key={tpl.id} to="/cake-studio" className="group rounded-2xl overflow-hidden border border-[#543724]/10 bg-[#FFFDF8]">
                    <div className="aspect-[4/3] bg-[#F5EDE1] overflow-hidden">
                      <SafeImage src={tpl.imageUrl} alt={tpl.nameVi} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
                    </div>
                    <div className="p-3">
                      <p className="text-xs font-semibold text-[#2A1C12] line-clamp-1">{tpl.nameVi}</p>
                      <p className="text-[11px] font-mono text-[#B88635] mt-0.5">{formatVnd(tpl.estimatedPriceVnd, locale)}</p>
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          </LazySection>
        );

      case 'editorial':
        return (
          <LazySection key={cfg.id} minHeight={140} className="max-w-[1320px] mx-auto px-3.5 sm:px-6 pt-9 sm:pt-12">
            <h2 className="font-editorial text-xl sm:text-2xl font-semibold text-[#2A1C12] mb-4">Cảm hứng làm bánh</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
              <Link to="/journal" className="p-5 bk-surface-card space-y-1.5">
                <p className="text-xs font-semibold text-[#B88635]">Tạp chí nghề bánh</p>
                <h3 className="text-sm sm:text-base font-semibold text-[#2A1C12]">Xu hướng bánh ít ngọt & bao bì bền vững</h3>
              </Link>
              <Link to="/recipes" className="p-5 bk-surface-card space-y-1.5">
                <p className="text-xs font-semibold text-[#B88635]">Thư viện công thức</p>
                <h3 className="text-sm sm:text-base font-semibold text-[#2A1C12]">Tự nướng sourdough & croissant chuẩn thợ</h3>
              </Link>
              <Link to="/academy" className="p-5 bk-surface-card space-y-1.5">
                <p className="text-xs font-semibold text-[#B88635]">Học viện & Workshop</p>
                <h3 className="text-sm sm:text-base font-semibold text-[#2A1C12]">Lớp làm bánh cuối tuần cùng nghệ nhân</h3>
              </Link>
            </div>
          </LazySection>
        );

      case 'accessories':
        return accessories.length ? (
          <LazySection key={cfg.id} minHeight={230} className="max-w-[1320px] mx-auto px-3.5 sm:px-6 pt-9 sm:pt-12">
            <div className="flex items-end justify-between gap-3 mb-4">
              <h2 className="font-editorial text-xl sm:text-2xl font-semibold text-[#2A1C12]">Phụ kiện tiệc, nến & topper</h2>
              <Link to="/market/Party%20Accessories" className="text-xs font-semibold text-[#543724] hover:text-[#B88635]">Xem thêm →</Link>
            </div>
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-5">
              {accessories.map((item) => (
                <ProductCardV2 key={`ac-${item.id}`} item={item} checkoutDisabled={checkoutDisabled} />
              ))}
            </div>
          </LazySection>
        ) : null;

      case 'recently_viewed':
        return recentlyViewed.length ? (
          <LazySection key={cfg.id} minHeight={170} className="max-w-[1320px] mx-auto px-3.5 sm:px-6 pt-9 sm:pt-12">
            <div className="flex items-end justify-between gap-3 mb-4">
              <h2 className="font-editorial text-xl font-semibold text-[#2A1C12]">Sản phẩm bạn vừa xem</h2>
              <Link to="/favorites" className="text-xs font-semibold text-[#543724] hover:text-[#B88635]">Xem tất cả →</Link>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
              {recentlyViewed.slice(0, 6).map((item) => (
                <Link key={item.slug} to={`/products/${item.slug}`} className="group bk-surface-card overflow-hidden">
                  <div className="aspect-square bg-[#F5EDE1] overflow-hidden">
                    <SafeImage src={item.imageUrl} alt={item.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
                  </div>
                  <div className="p-2.5">
                    <p className="text-xs font-medium text-[#2A1C12] line-clamp-1">{item.name}</p>
                    <p className="text-xs font-mono font-semibold text-[#543724] mt-0.5 tabular-nums">
                      {formatVnd(item.priceVnd, locale)}
                    </p>
                  </div>
                </Link>
              ))}
            </div>
          </LazySection>
        ) : null;

      case 'partner_cta':
        return (
          <LazySection key={cfg.id} minHeight={150} className="max-w-[1320px] mx-auto px-3.5 sm:px-6 pt-12">
            <div className="bk-banner bg-[#2A1C12] text-[#F5EDE1] p-6 sm:p-8 flex flex-col lg:flex-row lg:items-center justify-between gap-5">
              <div className="space-y-1.5 max-w-2xl">
                <p className="text-xs font-semibold text-[#D4A657] flex items-center gap-1.5">
                  <Store className="w-4 h-4" /> Dành cho tiệm bánh & đối tác cung ứng
                </p>
                <h2 className="font-editorial text-xl sm:text-2xl font-semibold text-[#FFFDF8]">
                  Mở gian hàng & quản lý vận hành trên cùng một tài khoản
                </h2>
              </div>
              <div className="flex flex-wrap gap-2.5 shrink-0">
                <Link to="/workspace/dashboard" className="px-5 py-2.5 rounded-full bg-[#D4A657] text-[#2A1C12] text-xs sm:text-sm font-semibold hover:bg-[#E0B569] whitespace-nowrap">
                  Mở Kênh người bán
                </Link>
                <Link to="/experience" className="px-5 py-2.5 rounded-full border border-[#F5EDE1]/25 text-[#FFFDF8] text-xs sm:text-sm font-medium hover:bg-white/10 whitespace-nowrap">
                  Trung tâm Trải nghiệm
                </Link>
              </div>
            </div>
          </LazySection>
        );

      default:
        return null;
    }
  };

  const visibleSections = sectionConfigs
    .filter((s) => isSectionVisibleForContext(s, deliveryCity))
    .sort((a, b) => a.order - b.order);

  return (
    <div className="pb-10">
      <HomepageHeroFold />

      {capabilities.bannerMessageVi && !bannerDismissed && (
        <div className="max-w-[1320px] mx-auto px-3.5 sm:px-6 pt-3">
          <div className={`flex items-start sm:items-center justify-between gap-2.5 px-3.5 py-2.5 rounded-2xl text-[11px] sm:text-xs ${
            capabilities.checkoutDisabled
              ? 'bg-[#FFF3F1] text-[#8B261D] border border-[#8B261D]/15'
              : 'bg-[#F5EDE1] text-[#543724]'
          }`}>
            <div className="flex items-start sm:items-center gap-2 min-w-0">
              <Info className={`w-4 h-4 shrink-0 mt-0.5 sm:mt-0 ${capabilities.checkoutDisabled ? 'text-[#8B261D]' : 'text-[#B88635]'}`} />
              <span className="leading-snug">
                {capabilities.bannerMessageVi}{' '}
                <Link to="/experience" className="underline font-semibold whitespace-nowrap">
                  Chẩn đoán &amp; Demo →
                </Link>
              </span>
            </div>
            {!capabilities.checkoutDisabled && (
              <button
                type="button"
                onClick={() => setBannerDismissed(true)}
                aria-label="Thu gọn thông báo chế độ"
                className="p-1 rounded-full hover:bg-[#543724]/10 shrink-0 cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>
      )}

      {visibleSections.map((cfg) => renderSection(cfg))}
    </div>
  );
};
