import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Search, Leaf, Building2, ShoppingBag, RefreshCw } from 'lucide-react';
import { SafeImage } from '../components/SafeImage.tsx';
import { useApp } from '../context/AppContext.tsx';
import { formatVnd } from '../domain/i18n.ts';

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
}

const CATEGORIES = [
  { id: 'all', label: 'Tất cả' },
  { id: 'Celebration Cakes', label: 'Bánh kem' },
  { id: 'Croissants', label: 'Croissant' },
  { id: 'Sourdough', label: 'Sourdough' },
  { id: 'Mousse Cakes', label: 'Mousse & Entremet' },
  { id: 'Tarts', label: 'Tart' },
  { id: 'Baguettes', label: 'Baguette' },
  { id: 'Frozen Bakery Products', label: 'OEM Đông lạnh' },
  { id: 'Flour', label: 'Nguyên liệu' },
];

export const MarketplacePage: React.FC<{ mode?: 'market' | 'fresh' | 'wholesale' }> = ({ mode = 'market' }) => {
  const { t, locale, addToCart } = useApp();
  const { category: routeCategory } = useParams<{ category?: string }>();
  const [products, setProducts] = useState<ProductItem[]>([]);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState(routeCategory || 'all');
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [retryTick, setRetryTick] = useState(0);

  useEffect(() => {
    setCategory(routeCategory || 'all');
  }, [routeCategory]);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setLoading(true);
      setErrorMsg(null);
      const params = new URLSearchParams();
      if (category !== 'all') params.set('category', category);
      if (search.trim()) params.set('search', search.trim());
      if (mode === 'fresh') params.set('rescue', 'true');
      if (mode === 'wholesale') params.set('wholesale', 'true');

      fetch(`/api/products?${params.toString()}`)
        .then(async (r) => {
          if (!r.ok) {
            throw new Error(`API ${r.status}`);
          }
          const data = await r.json();
          setProducts(Array.isArray(data.products) ? data.products : []);
        })
        .catch((err) => {
          console.error('Failed to load marketplace products:', err);
          setProducts([]);
          setErrorMsg('Không thể tải danh sách sản phẩm từ máy chủ API. Vui lòng thử lại hoặc kiểm tra kết nối cơ sở dữ liệu.');
        })
        .finally(() => setLoading(false));
    }, 150);
    return () => window.clearTimeout(timer);
  }, [category, search, mode, retryTick]);

  const title =
    mode === 'fresh'
      ? t.freshRescueTitle
      : mode === 'wholesale'
        ? t.wholesaleTitle
        : t.navMarket;

  return (
    <div className="max-w-[1320px] mx-auto px-4 sm:px-6 py-10 space-y-8">
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 border-b border-[#543724]/12 pb-6">
        <div className="space-y-2 max-w-2xl">
          <p className="text-xs font-medium text-[#B98246] flex items-center gap-1.5">
            {mode === 'fresh' && <Leaf className="w-4 h-4 text-[#35483D]" />}
            {mode === 'wholesale' && <Building2 className="w-4 h-4 text-[#543724]" />}
            {mode === 'fresh'
              ? 'An toàn thực phẩm được xác nhận · Chỉ áp dụng cho sản phẩm còn hạn sử dụng hợp lệ'
              : mode === 'wholesale'
                ? 'Giá sỉ theo bậc MOQ · Hợp đồng cung ứng B2B, OEM/ODM & Nhượng quyền'
                : 'BAKERA Marketplace · Nướng tươi mỗi sáng từ hệ thống tiệm bánh xác thực'}
          </p>
          <h1 className="font-editorial text-3xl sm:text-4xl font-semibold text-[#543724]">{title}</h1>
        </div>

        <div className="relative w-full lg:w-80">
          <Search className="w-4 h-4 text-[#543724]/50 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={t.searchPlaceholder}
            className="w-full pl-10 pr-4 py-2.5 text-sm rounded-lg border border-[#543724]/20 bg-white focus:outline-none focus:border-[#B98246]"
          />
        </div>
      </div>

      {/* Category Filter Buttons */}
      {mode === 'market' && (
        <div className="flex items-center gap-1.5 overflow-x-auto pb-2">
          {CATEGORIES.map((c) => (
            <button
              key={c.id}
              type="button"
              onClick={() => setCategory(c.id)}
              className={`px-3.5 py-2 text-xs font-medium rounded-lg whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                category === c.id
                  ? 'bg-[#543724] text-[#FFFDF8]'
                  : 'bg-[#F5EDE1] text-[#543724] hover:bg-[#543724]/15'
              }`}
            >
              {c.label}
            </button>
          ))}
        </div>
      )}

      {/* B2B OEM / Franchise Overview Banner for wholesale mode */}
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

      {/* Product Grid */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
          {[1, 2, 3, 4, 5, 6].map((n) => (
            <div key={n} className="h-[380px] rounded-xl bg-[#F5EDE1]/60 animate-pulse" />
          ))}
        </div>
      ) : errorMsg ? (
        <div className="py-16 text-center border border-[#8B261D]/25 bg-[#FFFDF8] rounded-xl space-y-4 px-6">
          <p className="text-sm font-medium text-[#8B261D]">{errorMsg}</p>
          <button
            type="button"
            onClick={() => setRetryTick((n) => n + 1)}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#543724] text-[#FFFDF8] text-xs font-medium cursor-pointer"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            Thử tải lại
          </button>
        </div>
      ) : products.length === 0 ? (
        <div className="py-16 text-center border border-dashed border-[#543724]/20 rounded-xl space-y-3">
          <p className="text-sm text-[#543724]/75">Không tìm thấy sản phẩm phù hợp với bộ lọc hiện tại.</p>
          <button
            type="button"
            onClick={() => {
              setSearch('');
              setCategory('all');
            }}
            className="px-4 py-2 rounded-lg bg-[#543724] text-[#FFFDF8] text-xs font-medium cursor-pointer"
          >
            {t.reset}
          </button>
        </div>
      ) : (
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
                className="flex flex-col bg-[#FFFDF8] border border-[#543724]/12 rounded-xl overflow-hidden"
              >
                <Link to={`/products/${p.slug}`} className="aspect-[4/3] bg-[#F5EDE1] overflow-hidden">
                  <SafeImage src={p.imageUrl} alt={p.name} className="w-full h-full object-cover" />
                </Link>
                <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                  <div className="space-y-1.5">
                    <div className="text-xs text-[#543724]/65 flex items-center gap-1.5">
                      <span>{p.category}</span>
                      <span>·</span>
                      <Link to={`/bakeries/${p.bakerySlug}`} className="hover:underline truncate">
                        {p.bakeryName}
                      </Link>
                    </div>
                    <Link
                      to={`/products/${p.slug}`}
                      className="block text-base font-semibold text-[#2A1C12] hover:text-[#B98246]"
                    >
                      {locale === 'en' ? p.nameEn : p.name}
                    </Link>
                    <p className="text-xs text-[#543724]/75 line-clamp-2">{p.description}</p>
                    <p className="text-xs text-[#543724]/60 pt-1">
                      Dị ứng: {p.allergens.join(', ') || 'Chưa khai báo'} · Tồn: <span className="font-mono">{p.stockQty}</span>
                    </p>
                    {mode === 'fresh' && p.rescuePickupWindow && (
                      <p className="text-xs font-medium text-[#35483D]">
                        Khung nhận giải cứu: {p.rescuePickupWindow}
                      </p>
                    )}
                    {mode === 'wholesale' && (
                      <p className="text-xs font-medium text-[#543724]">
                        MOQ tối thiểu: <span className="font-mono">{p.moq} {p.unit}</span> · Giá lẻ: <span className="font-mono line-through">{formatVnd(p.priceVnd, locale)}</span>
                      </p>
                    )}
                  </div>

                  <div className="flex items-center justify-between pt-3 border-t border-[#543724]/10">
                    <div>
                      <span className="font-mono text-base font-semibold text-[#543724] tabular-nums">
                        {formatVnd(displayPrice, locale)}
                      </span>
                      {mode === 'fresh' && (
                        <span className="ml-2 font-mono text-xs text-[#543724]/50 line-through tabular-nums">
                          {formatVnd(p.priceVnd, locale)}
                        </span>
                      )}
                    </div>
                    <button
                      type="button"
                      disabled={p.stockQty <= 0}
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
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#543724] text-[#FFFDF8] text-xs font-medium hover:bg-[#3F281A] disabled:opacity-40 cursor-pointer whitespace-nowrap"
                    >
                      <ShoppingBag className="w-3.5 h-3.5" />
                      {mode === 'wholesale' ? `Đặt ${p.moq} ${p.unit}` : t.addToCart}
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
};
