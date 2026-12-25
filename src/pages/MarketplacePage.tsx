import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  Search,
  Leaf,
  Building2,
  ShoppingBag,
  RefreshCw,
  AlertTriangle,
  WifiOff,
  ChevronLeft,
  ChevronRight,
  Info,
  MapPin,
  BookOpen,
} from 'lucide-react';
import { SafeImage } from '../components/SafeImage.tsx';
import { SeoHead } from '../components/SeoHead.tsx';
import { useApp } from '../context/AppContext.tsx';
import { useCapabilities } from '../context/CapabilityContext.tsx';
import { formatVnd } from '../domain/i18n.ts';
import { MARKETPLACE_CATEGORIES, VIETNAM_PROVINCES_34 } from '../domain/taxonomy.ts';
import { trackEvent } from '../lib/analytics.ts';

interface ProductItem {
  id: number;
  organizationId: number;
  slug: string;
  sku: string;
  name: string;
  nameEn: string;
  category: string;
  subCategory: string;
  description: string;
  priceVnd: number;
  wholesalePriceVnd: number;
  moq: number;
  unit: string;
  servings: number;
  stockQty: number;
  imageUrl: string;
  rating: number;
  bakeryName: string;
  bakerySlug: string;
  bakeryCity: string;
  allergens: string[];
  dietary: string[];
  isRescueEligible: boolean;
  rescuePriceVnd: number | null;
  rescuePickupWindow: string | null;
  isDemoFallback?: boolean;
}

type FetchState = 'loading' | 'success' | 'api_error' | 'network_error';

const SORT_OPTIONS = [
  { value: 'featured', label: 'Nổi bật nhất' },
  { value: 'rating', label: 'Đánh giá cao' },
  { value: 'price_asc', label: 'Giá thấp đến cao' },
  { value: 'price_desc', label: 'Giá cao đến thấp' },
  { value: 'newest', label: 'Mới nhất' },
];

export const MarketplacePage: React.FC<{ mode?: 'market' | 'fresh' | 'wholesale' }> = ({ mode = 'market' }) => {
  const { t, locale, addToCart } = useApp();
  const { capabilities } = useCapabilities();
  const { category: routeCategory } = useParams<{ category?: string }>();
  const [products, setProducts] = useState<ProductItem[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [bannerCollapsed, setBannerCollapsed] = useState(false);
  const [apiReadOnly, setApiReadOnly] = useState(false);
  const [apiNotice, setApiNotice] = useState<string | null>(null);
  const effectiveCheckoutDisabled = apiReadOnly || capabilities.checkoutDisabled;

  const [search, setSearch] = useState('');
  const [category, setCategory] = useState(routeCategory || 'all');
  const [city, setCity] = useState('all');
  const [sort, setSort] = useState('featured');
  const [minPrice, setMinPrice] = useState('');
  const [maxPrice, setMaxPrice] = useState('');

  const [fetchState, setFetchState] = useState<FetchState>('loading');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [errorCode, setErrorCode] = useState<string | null>(null);
  const [retryTick, setRetryTick] = useState(0);
  const [cat360, setCat360] = useState<any>(null);

  useEffect(() => {
    setCategory(routeCategory || 'all');
    setPage(1);
  }, [routeCategory, mode]);

  useEffect(() => {
    trackEvent('category_view', { category });
    fetch(`/api/commerce-graph/category/${encodeURIComponent(category)}`)
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => setCat360(d))
      .catch(() => setCat360(null));
  }, [category]);

  useEffect(() => {
    const controller = new AbortController();
    const timer = window.setTimeout(() => {
      setFetchState('loading');
      setErrorMsg(null);
      setErrorCode(null);

      const params = new URLSearchParams();
      if (category !== 'all') params.set('category', category);
      if (city !== 'all') params.set('city', city);
      if (search.trim()) params.set('search', search.trim());
      if (minPrice.trim()) params.set('minPrice', minPrice.trim());
      if (maxPrice.trim()) params.set('maxPrice', maxPrice.trim());
      params.set('sort', sort);
      params.set('page', String(page));
      params.set('limit', '12');
      if (mode === 'fresh') params.set('rescue', 'true');
      if (mode === 'wholesale') params.set('wholesale', 'true');

      fetch(`/api/products?${params.toString()}`, { signal: controller.signal })
        .then(async (r) => {
          const contentType = r.headers.get('content-type') || '';
          const payload = contentType.includes('application/json') ? await r.json() : null;
          if (!r.ok) {
            setProducts([]);
            setTotal(0);
            setFetchState('api_error');
            setErrorCode(payload?.code || `HTTP_${r.status}`);
            setErrorMsg(
              payload?.error ||
                'Dịch vụ sản phẩm hiện tạm gián đoạn. Vui lòng thử lại sau ít phút.',
            );
            return;
          }
          setProducts(Array.isArray(payload?.products) ? payload.products : []);
          setTotal(Number(payload?.total ?? 0));
          setTotalPages(Number(payload?.totalPages ?? 1));
          setApiReadOnly(payload?.transactionMode === 'READ_ONLY_FALLBACK');
          setApiNotice(payload?.readOnlyReason || payload?.notice || null);
          setFetchState('success');
        })
        .catch((err) => {
          if (err?.name === 'AbortError') return;
          console.error('Marketplace network failure:', err);
          setProducts([]);
          setTotal(0);
          setFetchState('network_error');
          setErrorMsg('Không thể kết nối mạng tới máy chủ BAKERA. Vui lòng kiểm tra đường truyền và thử lại.');
        });
    }, 150);

    return () => {
      window.clearTimeout(timer);
      controller.abort();
    };
  }, [category, city, search, minPrice, maxPrice, sort, page, mode, retryTick]);

  const resetFilters = () => {
    setSearch('');
    setCategory('all');
    setCity('all');
    setMinPrice('');
    setMaxPrice('');
    setSort('featured');
    setPage(1);
  };

  const title =
    mode === 'fresh'
      ? t.freshRescueTitle
      : mode === 'wholesale'
        ? t.wholesaleTitle
        : t.navMarket;

  return (
    <div className="max-w-[1320px] mx-auto px-4 sm:px-6 py-10 space-y-6">
      {/* Header & Search */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 border-b border-[#543724]/12 pb-6">
        <div className="space-y-2 max-w-2xl">
          <p className="text-xs font-medium text-[#B98246] flex items-center gap-1.5">
            {mode === 'fresh' && <Leaf className="w-4 h-4 text-[#35483D]" />}
            {mode === 'wholesale' && <Building2 className="w-4 h-4 text-[#543724]" />}
            {mode === 'fresh'
              ? 'An toàn thực phẩm được xác nhận · Chỉ áp dụng cho sản phẩm còn hạn sử dụng hợp lệ'
              : mode === 'wholesale'
                ? 'Giá sỉ theo bậc MOQ · Hợp đồng cung ứng B2B, OEM/ODM & Nhượng quyền'
                : 'Chợ bánh tươi & Bánh đặt theo yêu cầu · Nướng mỗi sáng từ tiệm bánh & nghệ nhân địa phương'}
          </p>
          <h1 className="font-editorial text-3xl sm:text-4xl font-semibold text-[#543724]">{title}</h1>
        </div>

        <div className="relative w-full lg:w-96">
          <Search className="w-4 h-4 text-[#543724]/50 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="search"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            placeholder="Tìm không dấu: banh mi, croissant, sourdough..."
            className="w-full pl-10 pr-4 py-2.5 text-sm rounded-lg border border-[#543724]/20 bg-white focus:outline-none focus:border-[#B98246]"
          />
        </div>
      </div>

      {/* Unified Mode Banner (Experience Mode vs Real Read-Only Fallback) */}
      {(capabilities.transactionMode !== 'PRODUCTION_LIVE' || apiReadOnly) && fetchState === 'success' && !bannerCollapsed && (
        <div
          className={`flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-4 py-3 rounded-2xl border text-[#543724] ${
            apiReadOnly || capabilities.transactionMode === 'READ_ONLY_FALLBACK'
              ? 'bg-[#8B261D]/8 border-[#8B261D]/25'
              : 'bg-[#F5EDE1] border-[#D4A657]/40'
          }`}
        >
          <div className="flex items-start gap-2.5 text-xs leading-relaxed">
            <Info className="w-4 h-4 text-[#B88635] shrink-0 mt-0.5" />
            <span>{apiNotice || capabilities.bannerMessageVi}</span>
          </div>
          <div className="flex items-center gap-3 shrink-0">
            <Link to="/experience" className="text-xs font-semibold text-[#8A5A19] underline whitespace-nowrap">
              Chẩn đoán & Demo
            </Link>
            <button
              type="button"
              onClick={() => setBannerCollapsed(true)}
              className="text-[11px] text-[#543724]/65 hover:text-[#543724] cursor-pointer whitespace-nowrap"
            >
              Thu gọn
            </button>
          </div>
        </div>
      )}

      {/* 18 SMP04.1 Category Pills */}
      {mode === 'market' && (
        <div className="flex items-center gap-1.5 overflow-x-auto pb-2">
          {MARKETPLACE_CATEGORIES.map((c) => (
            <button
              key={c.id}
              type="button"
              onClick={() => {
                setCategory(c.id);
                setPage(1);
              }}
              className={`px-3.5 py-2 text-xs font-medium rounded-lg whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                category === c.id
                  ? 'bg-[#543724] text-[#FFFDF8]'
                  : 'bg-[#F5EDE1] text-[#543724] hover:bg-[#543724]/15'
              }`}
            >
              {locale === 'en' ? c.labelEn : c.labelVi}
            </button>
          ))}
        </div>
      )}

      {/* Advanced Filters Row (Sort, City, Price Range, Result Count) */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-3 items-center bg-[#F5EDE1]/65 p-3.5 rounded-xl border border-[#543724]/10">
        <select
          value={city}
          onChange={(e) => {
            setCity(e.target.value);
            setPage(1);
          }}
          className="px-3 py-2 text-xs rounded-lg border border-[#543724]/15 bg-white text-[#543724]"
          aria-label="Lọc theo tỉnh thành"
        >
          <option value="all">Toàn quốc (34 tỉnh/thành)</option>
          {VIETNAM_PROVINCES_34.map((p) => (
            <option key={p.code} value={p.nameVi}>
              {p.nameVi}
            </option>
          ))}
        </select>

        <select
          value={sort}
          onChange={(e) => {
            setSort(e.target.value);
            setPage(1);
          }}
          className="px-3 py-2 text-xs rounded-lg border border-[#543724]/15 bg-white text-[#543724]"
          aria-label="Sắp xếp sản phẩm"
        >
          {SORT_OPTIONS.map((o) => (
            <option key={o.value} value={o.value}>
              {o.label}
            </option>
          ))}
        </select>

        <input
          type="number"
          min={0}
          step={10000}
          value={minPrice}
          onChange={(e) => {
            setMinPrice(e.target.value);
            setPage(1);
          }}
          placeholder="Giá từ (VND)"
          className="px-3 py-2 text-xs rounded-lg border border-[#543724]/15 bg-white text-[#543724]"
        />

        <input
          type="number"
          min={0}
          step={10000}
          value={maxPrice}
          onChange={(e) => {
            setMaxPrice(e.target.value);
            setPage(1);
          }}
          placeholder="Giá đến (VND)"
          className="px-3 py-2 text-xs rounded-lg border border-[#543724]/15 bg-white text-[#543724]"
        />

        <div className="col-span-2 md:col-span-1 flex items-center justify-between md:justify-end gap-3 text-xs text-[#543724]/80">
          <span className="font-mono tabular-nums">{total} sản phẩm</span>
          <button
            type="button"
            onClick={resetFilters}
            className="underline hover:text-[#B98246] cursor-pointer whitespace-nowrap"
          >
            Đặt lại
          </button>
        </div>
      </div>

      {/* B2B Overview Banner */}
      {mode === 'wholesale' && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 bg-[#F5EDE1] rounded-xl p-6">
          <div>
            <h3 className="font-semibold text-[#543724]">B2B Wholesale & Coffee Pairing</h3>
            <p className="text-xs text-[#543724]/75 mt-1">
              Đặt hàng định kỳ cho quán cà phê, khách sạn, nhà hàng với chiết khấu bậc MOQ và công nợ doanh nghiệp.
            </p>
          </div>
          <div>
            <h3 className="font-semibold text-[#543724]">OEM / ODM Smart Factory</h3>
            <p className="text-xs text-[#543724]/75 mt-1">
              Gia công bột croissant cấp đông sẵn ủ, bánh trung thu và phát triển công thức độc quyền có kiểm soát NDA.
            </p>
          </div>
          <div>
            <h3 className="font-semibold text-[#543724]">Franchise Standards & Audits</h3>
            <p className="text-xs text-[#543724]/75 mt-1">
              Chuẩn hóa công thức phê duyệt, sổ tay vận hành, kiểm định chất lượng và đối soát phí nhượng quyền.
            </p>
          </div>
        </div>
      )}

      {/* 6 DISTINCT MARKETPLACE STATES */}
      {fetchState === 'loading' ? (
        /* State 1: Loading */
        <div className="space-y-4">
          <p className="text-xs text-[#543724]/65">Đang tải danh sách sản phẩm từ hệ thống BAKERA...</p>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
            {[1, 2, 3, 4, 5, 6].map((n) => (
              <div key={n} className="h-[380px] rounded-xl bg-[#F5EDE1]/60 animate-pulse" />
            ))}
          </div>
        </div>
      ) : fetchState === 'api_error' ? (
        /* State 5: Database / API Unavailable */
        <div className="py-16 text-center border border-[#8B261D]/25 bg-[#FFFDF8] rounded-xl space-y-4 px-6">
          <AlertTriangle className="w-10 h-10 text-[#8B261D] mx-auto" />
          <div className="space-y-1">
            <h2 className="text-base font-semibold text-[#8B261D]">
              Cơ sở dữ liệu hoặc API sản phẩm tạm thời không khả dụng
            </h2>
            <p className="text-sm text-[#543724]/80 max-w-lg mx-auto">{errorMsg}</p>
            {errorCode && (
              <p className="text-xs font-mono text-[#543724]/55">Mã trạng thái: {errorCode}</p>
            )}
          </div>
          <button
            type="button"
            onClick={() => setRetryTick((n) => n + 1)}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#543724] text-[#FFFDF8] text-xs font-medium cursor-pointer"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            Thử kết nối lại
          </button>
        </div>
      ) : fetchState === 'network_error' ? (
        /* State 6: Network Error */
        <div className="py-16 text-center border border-[#B98246]/35 bg-[#FFFDF8] rounded-xl space-y-4 px-6">
          <WifiOff className="w-10 h-10 text-[#B98246] mx-auto" />
          <div className="space-y-1">
            <h2 className="text-base font-semibold text-[#543724]">Mất kết nối mạng</h2>
            <p className="text-sm text-[#543724]/80 max-w-lg mx-auto">{errorMsg}</p>
          </div>
          <button
            type="button"
            onClick={() => setRetryTick((n) => n + 1)}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#543724] text-[#FFFDF8] text-xs font-medium cursor-pointer"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            Thử tải lại
          </button>
        </div>
      ) : products.length === 0 ? (
        /* State 4: No Matching Products */
        <div className="py-16 text-center border border-dashed border-[#543724]/25 rounded-xl space-y-4 px-6">
          <h2 className="text-base font-semibold text-[#543724]">
            Không tìm thấy sản phẩm phù hợp với bộ lọc hiện tại
          </h2>
          <p className="text-xs text-[#543724]/70 max-w-md mx-auto">
            Thử tìm kiếm với từ khóa ngắn hơn (ví dụ: &ldquo;croissant&rdquo;, &ldquo;sourdough&rdquo;, &ldquo;banh kem&rdquo;) hoặc đặt lại bộ lọc danh mục / khoảng giá.
          </p>
          <button
            type="button"
            onClick={resetFilters}
            className="px-4 py-2 rounded-lg bg-[#543724] text-[#FFFDF8] text-xs font-medium cursor-pointer"
          >
            Đặt lại tất cả bộ lọc
          </button>
        </div>
      ) : (
        /* State 2 (Live DB) & State 3 (Labeled Beta Demo Fallback) */
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
            {products.map((p) => {
              const displayPrice =
                mode === 'fresh' && p.rescuePriceVnd
                  ? p.rescuePriceVnd
                  : mode === 'wholesale'
                    ? p.wholesalePriceVnd
                    : p.priceVnd;
              const addQty = mode === 'wholesale' ? p.moq : 1;

              return (
                <article
                  key={p.id}
                  className="flex flex-col gold-card rounded-xl overflow-hidden"
                >
                  <Link to={`/products/${p.slug}`} className="aspect-[4/3] bg-[#F5EDE1] overflow-hidden relative">
                    <SafeImage src={p.imageUrl} alt={p.name} className="w-full h-full object-cover" />
                  </Link>
                  <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                    <div className="space-y-1.5">
                      <div className="text-xs text-[#543724]/65 flex items-center gap-1.5">
                        <span className="truncate">{p.category}</span>
                        <span>·</span>
                        <span className="truncate">{p.bakeryCity}</span>
                      </div>
                      <Link
                        to={`/products/${p.slug}`}
                        className="block text-base font-semibold text-[#2A1C12] hover:text-[#B98246]"
                      >
                        {locale === 'en' ? p.nameEn : p.name}
                      </Link>
                      <p className="text-xs text-[#543724]/70">{p.bakeryName}</p>
                      <p className="text-xs text-[#543724]/75 line-clamp-2">{p.description}</p>
                      <p className="text-xs text-[#543724]/60 pt-1">
                        Dị ứng: {p.allergens.join(', ') || 'Chưa khai báo'} · Tồn:{' '}
                        <span className="font-mono">{p.stockQty}</span> · ★ {p.rating.toFixed(1)}
                      </p>
                      {mode === 'fresh' && p.rescuePickupWindow && (
                        <p className="text-xs font-medium text-[#35483D]">
                          Khung nhận giải cứu: {p.rescuePickupWindow}
                        </p>
                      )}
                      {mode === 'wholesale' && (
                        <p className="text-xs font-medium text-[#543724]">
                          MOQ tối thiểu: <span className="font-mono">{p.moq} {p.unit}</span> · Giá lẻ:{' '}
                          <span className="font-mono line-through">{formatVnd(p.priceVnd, locale)}</span>
                        </p>
                      )}
                    </div>

                    <div className="flex items-center justify-between pt-3 border-t border-[#543724]/10 gap-2">
                      <div>
                        <span className="font-mono text-base font-semibold text-[#543724] tabular-nums">
                          {formatVnd(displayPrice, locale)}
                        </span>
                        {mode === 'fresh' && p.rescuePriceVnd && (
                          <span className="ml-2 font-mono text-xs text-[#543724]/50 line-through tabular-nums">
                            {formatVnd(p.priceVnd, locale)}
                          </span>
                        )}
                      </div>
                      <button
                        type="button"
                        disabled={p.stockQty <= 0 || effectiveCheckoutDisabled}
                        onClick={() =>
                          addToCart(
                            {
                              productId: p.id,
                              organizationId: p.organizationId,
                              name:
                                mode === 'fresh'
                                  ? `${locale === 'en' ? p.nameEn : p.name} (Fresh Rescue)`
                                  : locale === 'en'
                                    ? p.nameEn
                                    : p.name,
                              bakeryName: p.bakeryName,
                              variantSummary:
                                mode === 'wholesale' ? `Wholesale MOQ ${p.moq}` : `Tiêu chuẩn (${p.unit})`,
                              unitPriceVnd: displayPrice,
                              imageUrl: p.imageUrl,
                              isRescue: mode === 'fresh',
                            },
                            addQty,
                          )
                        }
                        title={
                          effectiveCheckoutDisabled
                            ? capabilities.readOnlyReason || 'Tạm thời không thể đặt hàng trong trạng thái này.'
                            : undefined
                        }
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-[#543724] text-[#FFFDF8] text-xs font-medium hover:bg-[#3F281A] disabled:opacity-45 cursor-pointer disabled:cursor-not-allowed whitespace-nowrap"
                      >
                        <ShoppingBag className="w-3.5 h-3.5" />
                        {p.stockQty <= 0
                          ? 'Hết hàng'
                          : effectiveCheckoutDisabled
                            ? 'Tạm khóa'
                            : mode === 'wholesale'
                              ? `Đặt ${p.moq} ${p.unit}`
                              : t.addToCart}
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="flex items-center justify-center gap-3 pt-6">
              <button
                type="button"
                disabled={page <= 1}
                onClick={() => {
                  setPage((p) => Math.max(1, p - 1));
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                className="inline-flex items-center gap-1 px-3.5 py-2 rounded-lg border border-[#543724]/20 text-xs font-medium text-[#543724] hover:bg-[#F5EDE1] disabled:opacity-40 cursor-pointer"
              >
                <ChevronLeft className="w-3.5 h-3.5" />
                Trang trước
              </button>
              <span className="text-xs font-mono text-[#543724]">
                Trang {page} / {totalPages}
              </span>
              <button
                type="button"
                disabled={page >= totalPages}
                onClick={() => {
                  setPage((p) => Math.min(totalPages, p + 1));
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                className="inline-flex items-center gap-1 px-3.5 py-2 rounded-lg border border-[#543724]/20 text-xs font-medium text-[#543724] hover:bg-[#F5EDE1] disabled:opacity-40 cursor-pointer"
              >
                Trang sau
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>
          )}
        </>
      )}

      {/* Dynamic SEO & Category Breadcrumb JSON-LD */}
      <SeoHead
        title={category !== 'all' ? `${MARKETPLACE_CATEGORIES.find((c) => c.id === category)?.labelVi || category} — Chợ bánh BAKERA` : 'Chợ bánh tươi BAKERA — Đa thương hiệu'}
        description={`Khám phá ${total} sản phẩm bánh tươi, phụ kiện tiệc và combo giao tận nơi trên chợ bánh đa nhà bán BAKERA.`}
        canonicalPath={category !== 'all' ? `/market/${encodeURIComponent(category)}` : '/market'}
      />

      {/* Category Discovery 360 Footer Exploration Hub */}
      {cat360 && mode === 'market' && (
        <section className="mt-12 pt-8 border-t border-[#D4A657]/35 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-wider text-[#B88635]">Khám phá liên kết 360</p>
              <h2 className="font-editorial text-2xl font-semibold text-[#2A1C12]">
                {cat360.category?.labelVi || 'Khám phá thêm'} — Tiếp tục hành trình chọn bánh
              </h2>
            </div>
            <Link to="/map" className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#543724] underline">
              <MapPin className="w-3.5 h-3.5 text-[#B88635]" /> Xem tiệm bánh trên bản đồ
            </Link>
          </div>

          {cat360.subCategories?.length > 0 && (
            <div className="space-y-2">
              <p className="text-xs font-semibold text-[#543724]">Danh mục con liên quan</p>
              <div className="flex flex-wrap gap-2">
                {cat360.subCategories.slice(0, 10).map((sc: any) => (
                  <button
                    key={sc.code}
                    type="button"
                    onClick={() => {
                      setSearch(sc.nameVi);
                      setPage(1);
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                    className="px-3 py-1.5 rounded-lg bg-[#F5EDE1] text-xs text-[#543724] hover:bg-[#D4A657]/25 cursor-pointer"
                  >
                    {sc.nameVi}
                  </button>
                ))}
              </div>
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            <div className="rounded-xl border border-[#543724]/12 bg-white p-4 space-y-2.5">
              <p className="text-xs font-semibold text-[#543724]">Dịp lễ phù hợp</p>
              <div className="flex flex-wrap gap-1.5">
                {(cat360.occasions || []).map((occ: any) => (
                  <Link key={occ.slug} to={`/moments/${occ.slug}`} className="px-2.5 py-1 rounded bg-[#FFF6E5] text-[11px] font-medium text-[#543724] hover:bg-[#D4A657]/30">
                    {occ.labelVi}
                  </Link>
                ))}
              </div>
            </div>

            <div className="rounded-xl border border-[#543724]/12 bg-white p-4 space-y-2.5">
              <p className="text-xs font-semibold text-[#543724]">Tiệm bánh chuyên biệt</p>
              <div className="space-y-1.5">
                {(cat360.specializedBakeries || []).slice(0, 4).map((b: any) => (
                  <Link key={b.slug} to={`/bakeries/${b.slug}`} className="flex items-center justify-between text-xs text-[#543724] hover:text-[#B88635]">
                    <span className="truncate">{b.name}</span>
                    <span className="font-mono text-[11px] text-[#35483D] shrink-0 ml-2">★ {b.rating.toFixed(1)}</span>
                  </Link>
                ))}
              </div>
            </div>

            <div className="rounded-xl border border-[#543724]/12 bg-white p-4 space-y-2.5">
              <p className="text-xs font-semibold text-[#543724] inline-flex items-center gap-1.5">
                <BookOpen className="w-3.5 h-3.5 text-[#B88635]" /> Cẩm nang liên quan
              </p>
              <div className="space-y-1.5">
                {(cat360.articles || []).slice(0, 3).map((art: any) => (
                  <Link key={art.id} to="/journal" className="block text-xs text-[#543724] hover:text-[#B88635] line-clamp-1">
                    → {art.titleVi}
                  </Link>
                ))}
              </div>
            </div>
          </div>

          {cat360.relatedCategories?.length > 0 && (
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <span className="font-semibold text-[#543724]">Danh mục gợi ý tiếp theo:</span>
              {cat360.relatedCategories.map((rc: any) => (
                <Link key={rc.id} to={`/market/${encodeURIComponent(rc.id)}`} className="underline text-[#543724]/80 hover:text-[#B88635]">
                  {rc.labelVi}
                </Link>
              ))}
            </div>
          )}
        </section>
      )}
    </div>
  );
};
