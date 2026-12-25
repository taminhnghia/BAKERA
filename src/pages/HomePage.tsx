import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, MapPin, Sparkles, ShieldCheck, Factory, Leaf } from 'lucide-react';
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
const KITCHEN_IMG = '/src/assets/images/bakery_workshop_kitchen_1798177946578.jpg';

export const HomePage: React.FC = () => {
  const { t, locale, addToCart } = useApp();
  const [featuredProducts, setFeaturedProducts] = useState<ProductCardItem[]>([]);
  const [bakeries, setBakeries] = useState<OrgSummary[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    Promise.all([
      fetch('/api/products?featured=true').then((r) => r.json()),
      fetch('/api/organizations').then((r) => r.json()),
    ])
      .then(([prodData, orgData]) => {
        if (!active) return;
        setFeaturedProducts((prodData.products || []).slice(0, 6));
        setBakeries((orgData.organizations || []).slice(0, 4));
      })
      .catch((err) => console.error('Failed to load homepage data:', err))
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  return (
    <div className="pb-12">
      {/* 1. Storefront Editorial Hero — Premium Champagne Gold & Cream Glow */}
      <section className="bg-cream-luminous border-b border-[#D4A657]/25">
        <div className="max-w-[1320px] mx-auto px-4 sm:px-6 pt-8 lg:pt-12 pb-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
          <div className="lg:col-span-5 flex flex-col justify-between py-4 lg:py-8">
            <div className="space-y-6">
              <div className="flex items-center gap-3">
                <img
                  src="/brand/bakera-logo-cream.jpg"
                  alt="BAKERA emblem"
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
                alt="BAKERA signature gold-lit croissants, sourdough, and cream celebration cake"
                className="w-full h-full object-cover"
              />
            </div>
          </div>
        </div>

        {/* Full-Width 4-Pillar Ecosystem Strip below hero split */}
        <div className="mt-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 border-t border-[#D4A657]/30 pt-6">
          <Link to="/cake-request" className="group flex items-start gap-3 p-3 rounded-lg hover:bg-[#FFF6E5] transition-colors">
            <Sparkles className="w-5 h-5 text-[#B98246] shrink-0 mt-0.5" />
            <div>
              <p className="text-sm font-semibold text-[#543724] group-hover:text-[#B98246]">Cake Request Hub</p>
              <p className="text-xs text-[#543724]/70 mt-0.5">Nhận báo giá bảo mật từ nhiều tiệm bánh đạt chuẩn</p>
            </div>
          </Link>
          <Link to="/fresh" className="group flex items-start gap-3 p-3 rounded-lg hover:bg-[#F5EDE1]/70 transition-colors">
            <Leaf className="w-5 h-5 text-[#35483D] shrink-0 mt-0.5" />
            <div>
              <p className="text-sm font-semibold text-[#543724] group-hover:text-[#35483D]">BAKERA Fresh Rescue</p>
              <p className="text-xs text-[#543724]/70 mt-0.5">Giải cứu bánh tươi trong ngày đạt chuẩn an toàn</p>
            </div>
          </Link>
          <Link to="/workspace/dashboard" className="group flex items-start gap-3 p-3 rounded-lg hover:bg-[#F5EDE1]/70 transition-colors">
            <Factory className="w-5 h-5 text-[#543724] shrink-0 mt-0.5" />
            <div>
              <p className="text-sm font-semibold text-[#543724] group-hover:text-[#B98246]">Bakery ERP & POS</p>
              <p className="text-xs text-[#543724]/70 mt-0.5">POS, công thức BOM, sản xuất 12 công đoạn & FEFO</p>
            </div>
          </Link>
          <Link to="/passport/FP-SGL-261225-01" className="group flex items-start gap-3 p-3 rounded-lg hover:bg-[#F5EDE1]/70 transition-colors">
            <ShieldCheck className="w-5 h-5 text-[#35483D] shrink-0 mt-0.5" />
            <div>
              <p className="text-sm font-semibold text-[#543724] group-hover:text-[#35483D]">Food Passport QR</p>
              <p className="text-xs text-[#543724]/70 mt-0.5">Truy xuất lô nguyên liệu, dị ứng & lịch sử QC</p>
            </div>
          </Link>
        </div>
        </div>
      </section>

      {/* 2. Featured Artisan Collection (3-Column Uniform Grid) */}
      <section className="max-w-[1320px] mx-auto px-4 sm:px-6 pt-16">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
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

        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
            {[1, 2, 3].map((n) => (
              <div key={n} className="rounded-xl bg-[#F5EDE1]/60 h-[380px] animate-pulse" />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
            {featuredProducts.map((item) => (
              <article
                key={item.id}
                className="group flex flex-col gold-card rounded-xl overflow-hidden"
              >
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
                      className="px-3.5 py-2 rounded-lg bg-[#F5EDE1] text-[#543724] text-xs font-semibold hover:bg-[#543724] hover:text-[#FFFDF8] transition-colors cursor-pointer whitespace-nowrap"
                    >
                      {t.addToCart}
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      {/* 3. Craftsmanship & Unified Value Chain Showcase */}
      <section className="max-w-[1320px] mx-auto px-4 sm:px-6 pt-20">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch bg-[#F5EDE1] rounded-2xl overflow-hidden">
          <div className="lg:col-span-6 min-h-[300px]">
            <SafeImage
              src={KITCHEN_IMG}
              alt="BAKERA Smart Factory artisan bakery kitchen"
              className="w-full h-full object-cover"
            />
          </div>
          <div className="lg:col-span-6 p-8 lg:p-12 flex flex-col justify-between gap-6">
            <div className="space-y-4">
              <p className="text-xs font-semibold tracking-wider text-[#35483D]">
                UNIFIED BAKERY VALUE CHAIN
              </p>
              <h2 className="font-editorial text-2xl sm:text-3xl font-semibold text-[#543724] leading-tight">
                Từ bao bột T65 đến chiếc bánh trao tay khách hàng trên một nền tảng duy nhất
              </h2>
              <p className="text-sm text-[#543724]/80 leading-relaxed">
                Không tách rời người tiêu dùng và doanh nghiệp. Chủ tiệm bánh, bếp trưởng, bộ phận QC, kho lạnh và nhà cung cấp B2B cộng tác trực tiếp trên cùng dữ liệu thực tế — tự động đồng bộ giá vốn, lịch lò, hạn sử dụng FEFO và Food Passport.
              </p>
            </div>
            <div className="flex flex-wrap gap-3">
              <Link
                to="/workspace/dashboard"
                className="px-5 py-2.5 rounded-lg bg-[#543724] text-[#FFFDF8] text-sm font-medium hover:bg-[#3F281A]"
              >
                Mở không gian vận hành ERP
              </Link>
              <Link
                to="/tools"
                className="px-5 py-2.5 rounded-lg border border-[#543724]/25 text-[#543724] text-sm font-medium hover:bg-[#FFFDF8]"
              >
                Dùng thử 20 công cụ miễn phí
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* 4. Featured Bakeries & Producers */}
      <section className="max-w-[1320px] mx-auto px-4 sm:px-6 pt-16">
        <div className="flex items-end justify-between mb-8">
          <div>
            <h2 className="font-editorial text-2xl sm:text-3xl font-semibold text-[#543724]">
              {t.exploreBakeries}
            </h2>
            <p className="text-sm text-[#543724]/70 mt-1">
              TP. Hồ Chí Minh · Hà Nội · Đà Nẵng · Đà Lạt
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
    </div>
  );
};
