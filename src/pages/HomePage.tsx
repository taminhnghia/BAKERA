import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  MapPin,
  Sparkles,
  ShieldCheck,
  Leaf,
  Gift,
  Store,
  CalendarHeart,
  Info,
} from 'lucide-react';
import { SafeImage } from '../components/SafeImage.tsx';
import { useApp } from '../context/AppContext.tsx';
import { formatVnd } from '../domain/i18n.ts';

interface ProductCardItem {
  id: number;
  organizationId: number;
  slug: string;
  name: string;
  nameEn: string;
  category: string;
  priceVnd: number;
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
}

const HERO_IMG = '/brand/bakera-thumbnail.jpg';
const GIFT_IMG = '/src/assets/images/product_celebration_cake_1798177944958.jpg';

const CRAVING_CATEGORIES = [
  { id: 'Celebration Cakes', label: 'Bánh kem & Sinh nhật', img: '/src/assets/images/product_celebration_cake_1798177944958.jpg' },
  { id: 'Croissants', label: 'Croissant bơ Pháp', img: '/src/assets/images/product_croissant_viennoiserie_1798177943713.jpg' },
  { id: 'Sourdough', label: 'Bánh mì Sourdough', img: '/src/assets/images/product_sourdough_artisan_1798177945194.jpg' },
  { id: 'Mousse Cakes', label: 'Mousse & Entremet', img: '/src/assets/images/product_mousse_pastry_1798177947044.jpg' },
  { id: 'Gift Boxes', label: 'Hộp quà doanh nghiệp', img: '/brand/bakera-thumbnail.jpg' },
  { id: 'Healthy & Vegan', label: 'Healthy & Ít đường', img: '/src/assets/images/hero_artisan_bakery_1798177944529.jpg' },
];

export const HomePage: React.FC = () => {
  const { t, locale, addToCart } = useApp();
  const [featuredProducts, setFeaturedProducts] = useState<ProductCardItem[]>([]);
  const [isDemoFallback, setIsDemoFallback] = useState(false);
  const [checkoutDisabled, setCheckoutDisabled] = useState(false);
  const [bakeries, setBakeries] = useState<OrgSummary[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    Promise.all([
      fetch('/api/products?featured=true&limit=6')
        .then(async (r) => (r.ok ? r.json() : { products: [], isDemoFallback: false }))
        .catch(() => ({ products: [], isDemoFallback: false })),
      fetch('/api/organizations')
        .then(async (r) => (r.ok ? r.json() : { organizations: [] }))
        .catch(() => ({ organizations: [] })),
    ])
      .then(([prodData, orgData]) => {
        if (!active) return;
        setFeaturedProducts((prodData.products || []).slice(0, 6));
        setIsDemoFallback(Boolean(prodData.isDemoFallback));
        setCheckoutDisabled(Boolean(prodData.checkoutDisabled));
        // Consumer storefront prioritizes retail bakeries & home bakers first
        const allOrgs = (orgData.organizations || []) as OrgSummary[];
        const consumerFacing = allOrgs.filter((o) =>
          ['bakery', 'home_baker', 'franchise'].includes(o.businessType),
        );
        setBakeries((consumerFacing.length > 0 ? consumerFacing : allOrgs).slice(0, 4));
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  return (
    <div className="pb-12">
      {/* 1. Consumer-First Editorial Marketplace Hero */}
      <section className="bg-cream-luminous border-b border-[#D4A657]/25">
        <div className="max-w-[1320px] mx-auto px-4 sm:px-6 pt-8 lg:pt-12 pb-6">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
            <div className="lg:col-span-5 flex flex-col justify-between py-4 lg:py-8">
              <div className="space-y-6">
                <div className="flex items-center gap-3">
                  <img
                    src="/brand/bakera-logo-cream.jpg"
                    alt="BAKERA"
                    referrerPolicy="no-referrer"
                    className="w-10 h-10 rounded-full object-cover gold-avatar-ring shrink-0"
                  />
                  <p className="text-sm font-semibold gold-text-foil tracking-wide">
                    BAKERA · {t.tagline}
                  </p>
                </div>
                <h1
                  className="font-editorial font-semibold text-[#2A1C12] leading-[1.12] tracking-tight"
                  style={{ fontSize: 'clamp(2.2rem, 3.6vw, 3.35rem)' }}
                >
                  {t.heroTitle}
                </h1>
                <p className="text-base text-[#4A2F1D]/82 leading-relaxed max-w-xl">
                  {t.heroSubtitle}
                </p>
              </div>

              <div className="pt-8 flex flex-wrap items-center gap-3">
                <Link
                  to="/market"
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-lg gold-cta text-sm font-medium whitespace-nowrap"
                >
                  {t.heroCtaPrimary}
                  <ArrowRight className="w-4 h-4 text-[#EBD29B]" />
                </Link>
                <Link
                  to="/cake-studio"
                  className="inline-flex items-center gap-2 px-5 py-3 rounded-lg border border-[#D4A657]/55 bg-[#FFF9ED]/85 text-[#2A1C12] text-sm font-medium hover:bg-[#F7EFE0] transition-colors whitespace-nowrap"
                >
                  <Sparkles className="w-4 h-4 text-[#B88635]" />
                  {t.heroCtaSecondary}
                </Link>
              </div>
            </div>

            <div className="lg:col-span-7">
              <div className="w-full h-[320px] sm:h-[420px] lg:h-full min-h-[420px] rounded-xl overflow-hidden bg-[#F7EFE0] border border-[#D4A657]/35 shadow-[0_18px_48px_-22px_rgba(169,121,45,0.38)]">
                <SafeImage
                  src={HERO_IMG}
                  alt="BAKERA fresh artisan croissants, sourdough, and gold cream celebration cake"
                  className="w-full h-full object-cover"
                />
              </div>
            </div>
          </div>

          {/* 4 Consumer-First Marketplace Promises */}
          <div className="mt-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 border-t border-[#D4A657]/30 pt-6">
            <Link to="/cake-request" className="group flex items-start gap-3 p-3 rounded-lg hover:bg-[#FFF6E5] transition-colors">
              <CalendarHeart className="w-5 h-5 text-[#B98246] shrink-0 mt-0.5" />
              <div>
                <p className="text-sm font-semibold text-[#543724] group-hover:text-[#B98246]">Đặt bánh theo yêu cầu</p>
                <p className="text-xs text-[#543724]/70 mt-0.5">Nhận báo giá riêng từ nhiều tiệm bánh gần bạn</p>
              </div>
            </Link>
            <Link to="/fresh" className="group flex items-start gap-3 p-3 rounded-lg hover:bg-[#FFF6E5] transition-colors">
              <Leaf className="w-5 h-5 text-[#35483D] shrink-0 mt-0.5" />
              <div>
                <p className="text-sm font-semibold text-[#543724] group-hover:text-[#35483D]">Giải cứu bánh tươi</p>
                <p className="text-xs text-[#543724]/70 mt-0.5">Ưu đãi đến 45% cuối ngày cho bánh còn hạn chuẩn</p>
              </div>
            </Link>
            <Link to="/corporate-gifts" className="group flex items-start gap-3 p-3 rounded-lg hover:bg-[#FFF6E5] transition-colors">
              <Gift className="w-5 h-5 text-[#B88635] shrink-0 mt-0.5" />
              <div>
                <p className="text-sm font-semibold text-[#543724] group-hover:text-[#B88635]">Quà tặng & Tiệc trà</p>
                <p className="text-xs text-[#543724]/70 mt-0.5">Hộp quà doanh nghiệp, khai trương & hội nghị</p>
              </div>
            </Link>
            <Link to="/passport/FP-SGL-261225-01" className="group flex items-start gap-3 p-3 rounded-lg hover:bg-[#FFF6E5] transition-colors">
              <ShieldCheck className="w-5 h-5 text-[#35483D] shrink-0 mt-0.5" />
              <div>
                <p className="text-sm font-semibold text-[#543724] group-hover:text-[#35483D]">An tâm nguồn gốc</p>
                <p className="text-xs text-[#543724]/70 mt-0.5">Minh bạch thành phần, dị ứng & mã QR truy xuất</p>
              </div>
            </Link>
          </div>
        </div>
      </section>

      {/* 2. Shop by Craving / Category */}
      <section className="max-w-[1320px] mx-auto px-4 sm:px-6 pt-14">
        <div className="flex items-end justify-between mb-6">
          <div>
            <h2 className="font-editorial text-2xl sm:text-3xl font-semibold text-[#543724]">
              Bạn muốn thưởng thức gì hôm nay?
            </h2>
            <p className="text-sm text-[#543724]/70 mt-1">18 danh mục bánh tươi, quà tặng và đồ ăn lành mạnh</p>
          </div>
          <Link to="/market" className="text-sm font-medium text-[#543724] hover:text-[#B98246] whitespace-nowrap">
            Tất cả danh mục →
          </Link>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
          {CRAVING_CATEGORIES.map((cat) => (
            <Link
              key={cat.id}
              to={`/market/${encodeURIComponent(cat.id)}`}
              className="group rounded-xl overflow-hidden gold-card flex flex-col"
            >
              <div className="aspect-square bg-[#F5EDE1] overflow-hidden">
                <SafeImage
                  src={cat.img}
                  alt={cat.label}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                />
              </div>
              <div className="p-3 text-center">
                <p className="text-xs font-semibold text-[#2A1C12] group-hover:text-[#B88635] line-clamp-1">
                  {cat.label}
                </p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* 3. Featured Cakes & Pastries */}
      <section className="max-w-[1320px] mx-auto px-4 sm:px-6 pt-16">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6">
          <div>
            <h2 className="font-editorial text-2xl sm:text-3xl font-semibold text-[#543724]">
              {t.featuredCollection}
            </h2>
            <p className="text-sm text-[#543724]/70 mt-1">{t.featuredSub}</p>
          </div>
          <Link
            to="/market"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-[#543724] hover:text-[#B98246] whitespace-nowrap"
          >
            {t.viewAllProducts}
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        {isDemoFallback && (
          <div className="mb-6 flex items-center gap-2.5 p-3.5 rounded-xl bg-[#FFF6E5] border border-[#D4A657]/50 text-xs text-[#543724]">
            <Info className="w-4 h-4 text-[#B88635] shrink-0" />
            <span>
              Đang hiển thị sản phẩm mẫu Beta Demo chỉ đọc (chưa kết nối cơ sở dữ liệu sản xuất). Thanh toán tạm tắt trên bản xem trước này.
            </span>
          </div>
        )}

        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
            {[1, 2, 3].map((n) => (
              <div key={n} className="rounded-xl bg-[#F5EDE1]/60 h-[380px] animate-pulse" />
            ))}
          </div>
        ) : featuredProducts.length === 0 ? (
          <div className="py-12 text-center rounded-xl border border-dashed border-[#543724]/20 space-y-3">
            <p className="text-sm text-[#543724]/75">Chưa thể tải sản phẩm nổi bật ngay lúc này.</p>
            <Link to="/market" className="inline-block px-4 py-2 rounded-lg bg-[#543724] text-[#FFFDF8] text-xs font-medium">
              Mở Chợ bánh
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
            {featuredProducts.map((item) => (
              <article key={item.id} className="group flex flex-col gold-card rounded-xl overflow-hidden">
                <Link to={`/products/${item.slug}`} className="aspect-[4/3] w-full overflow-hidden bg-[#F5EDE1]">
                  <SafeImage
                    src={item.imageUrl}
                    alt={item.name}
                    className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                  />
                </Link>
                <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                  <div className="space-y-1.5">
                    <div className="text-xs text-[#543724]/65 flex items-center gap-1.5 truncate">
                      <span>{item.category}</span>
                      <span aria-hidden="true">·</span>
                      <span className="truncate">{item.bakeryName}</span>
                    </div>
                    <Link
                      to={`/products/${item.slug}`}
                      className="block text-base font-semibold text-[#2A1C12] hover:text-[#B98246] leading-snug"
                    >
                      {locale === 'en' ? item.nameEn : item.name}
                    </Link>
                    <p className="text-xs text-[#543724]/65">
                      {item.bakeryCity} · ★ {item.rating.toFixed(1)} · {item.stockQty > 0 ? t.inStock : 'Hết hàng'}
                    </p>
                  </div>

                  <div className="flex items-center justify-between pt-3 border-t border-[#543724]/10">
                    <span className="font-mono text-base font-semibold text-[#543724] tabular-nums">
                      {formatVnd(item.priceVnd, locale)}
                    </span>
                    <button
                      type="button"
                      disabled={checkoutDisabled || item.stockQty <= 0}
                      onClick={() =>
                        addToCart({
                          productId: item.id,
                          organizationId: item.organizationId,
                          name: locale === 'en' ? item.nameEn : item.name,
                          bakeryName: item.bakeryName,
                          variantSummary: `Tiêu chuẩn (${item.unit})`,
                          unitPriceVnd: item.priceVnd,
                          imageUrl: item.imageUrl,
                        })
                      }
                      className="px-3.5 py-2 rounded-lg bg-[#F5EDE1] text-[#543724] text-xs font-semibold hover:bg-[#543724] hover:text-[#FFFDF8] disabled:opacity-45 transition-colors cursor-pointer whitespace-nowrap"
                    >
                      {checkoutDisabled ? 'Chỉ xem' : t.addToCart}
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      {/* 4. Occasions, Corporate Gifts & Custom Cake Showcase */}
      <section className="max-w-[1320px] mx-auto px-4 sm:px-6 pt-20">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch bg-[#F5EDE1] rounded-2xl overflow-hidden border border-[#D4A657]/25">
          <div className="lg:col-span-6 min-h-[300px]">
            <SafeImage
              src={GIFT_IMG}
              alt="Custom celebration cake and champagne gold gift box"
              className="w-full h-full object-cover"
            />
          </div>
          <div className="lg:col-span-6 p-8 lg:p-12 flex flex-col justify-between gap-6">
            <div className="space-y-4">
              <p className="text-xs font-semibold tracking-wider text-[#B88635]">
                SINH NHẬT · ĐÁM CƯỚI · QUÀ TẶNG DOANH NGHIỆP
              </p>
              <h2 className="font-editorial text-2xl sm:text-3xl font-semibold text-[#2A1C12] leading-tight">
                Tự tay phác thảo chiếc bánh mơ ước hoặc đặt quà tặng số lượng lớn
              </h2>
              <p className="text-sm text-[#4A2F1D]/80 leading-relaxed">
                Chọn hơn 100 hình dáng bánh, 84 kiểu bắt kem cổ điển đến Hàn Quốc, xem mặt cắt nhân bánh trực quan trên bản 3D — sau đó nhận báo giá minh bạch từ các tiệm bánh và nghệ nhân uy tín gần bạn.
              </p>
            </div>
            <div className="flex flex-wrap gap-3">
              <Link to="/cake-studio" className="px-5 py-2.5 rounded-lg gold-cta text-sm font-medium">
                Mở Thiết kế bánh 3D
              </Link>
              <Link
                to="/corporate-gifts"
                className="px-5 py-2.5 rounded-lg border border-[#543724]/25 bg-white/80 text-[#543724] text-sm font-medium hover:bg-white"
              >
                Báo giá quà tặng & Tiệc
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* 5. Featured Local Bakeries & Home Bakers */}
      {bakeries.length > 0 && (
        <section className="max-w-[1320px] mx-auto px-4 sm:px-6 pt-16">
          <div className="flex items-end justify-between mb-8">
            <div>
              <h2 className="font-editorial text-2xl sm:text-3xl font-semibold text-[#543724]">
                {t.exploreBakeries}
              </h2>
              <p className="text-sm text-[#543724]/70 mt-1">
                Phủ sóng mạng lưới tiệm bánh thủ công & bếp bánh tại gia trên toàn quốc
              </p>
            </div>
            <Link to="/map" className="inline-flex items-center gap-1.5 text-sm font-medium text-[#543724] hover:text-[#B98246]">
              <MapPin className="w-4 h-4" />
              {t.navMap}
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {bakeries.map((b) => (
              <Link
                key={b.id}
                to={`/bakeries/${b.slug}`}
                className="group border border-[#543724]/10 rounded-xl overflow-hidden bg-[#FFFDF8] hover:border-[#B98246]/50 transition-colors"
              >
                <div className="aspect-[16/10] bg-[#F5EDE1] overflow-hidden">
                  <SafeImage src={b.coverImage} alt={b.name} className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-300" />
                </div>
                <div className="p-4 space-y-1.5">
                  <p className="text-xs text-[#543724]/65">
                    {b.city} · {b.district}
                  </p>
                  <h3 className="text-sm font-semibold text-[#2A1C12] group-hover:text-[#B98246] truncate">
                    {b.name}
                  </h3>
                  <p className="text-xs text-[#543724]/70 line-clamp-2">{b.description}</p>
                  <p className="text-xs font-mono text-[#35483D] pt-1">
                    ★ {b.rating.toFixed(1)} ({b.reviewCount})
                  </p>
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* 6. Subtle Seller & Ecosystem Partner Invitation (repositioned behind consumer storefront) */}
      <section className="max-w-[1320px] mx-auto px-4 sm:px-6 pt-16">
        <div className="rounded-2xl bg-[#2A1C12] text-[#F7EFE0] p-8 sm:p-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6 border border-[#D4A657]/30">
          <div className="space-y-2 max-w-2xl">
            <p className="text-xs font-semibold tracking-wider text-[#EBD29B] flex items-center gap-1.5">
              <Store className="w-4 h-4" />
              DÀNH CHO TIỆM BÁNH, HOME BAKER & ĐỐI TÁC CUNG ỨNG
            </p>
            <h2 className="font-editorial text-2xl font-semibold text-[#FFFDF8]">
              Mở gian hàng bán bánh & quản lý vận hành ngay trên cùng một tài khoản
            </h2>
            <p className="text-xs sm:text-sm text-[#F5EDE1]/75 leading-relaxed">
              Nhận đơn bánh tươi, báo giá bánh đặt riêng và truy cập trọn bộ công cụ quản lý tiệm bánh (POS, công thức, kho lạnh, nhà cung cấp nguyên liệu & nhượng quyền) trong Kênh người bán.
            </p>
          </div>
          <div className="flex flex-wrap gap-3 shrink-0">
            <Link to="/workspace/dashboard" className="px-5 py-2.5 rounded-lg bg-[#D4A657] text-[#23160E] text-sm font-semibold hover:bg-[#EBD29B] whitespace-nowrap">
              Mở Kênh người bán
            </Link>
            <Link to="/account" className="px-5 py-2.5 rounded-lg border border-[#F5EDE1]/30 text-[#FFFDF8] text-sm font-medium hover:bg-white/10 whitespace-nowrap">
              Đăng ký gian hàng
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
};
