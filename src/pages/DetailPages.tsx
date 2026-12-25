import React, { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ShieldCheck,
  AlertTriangle,
  MapPin,
  Clock,
  ArrowLeft,
  QrCode,
  Heart,
  Sparkles,
  Check,
  CalendarClock,
  BookOpen,
  Gift,
  ArrowRight,
  ShoppingBag,
  Store,
  Maximize2,
  Share2,
  Upload,
  X,
} from 'lucide-react';
import { SafeImage } from '../components/SafeImage.tsx';
import { SeoHead } from '../components/SeoHead.tsx';
import { useApp } from '../context/AppContext.tsx';
import { formatVnd } from '../domain/i18n.ts';
import { trackEvent } from '../lib/analytics.ts';
import type { UpsellOption, ContentArticleLink } from '../domain/commerceGraph.ts';
import type { MarketplaceProductDTO, DemoBakeryDTO } from '../domain/demoCatalog.ts';

interface ProductGraphPayload {
  labelVi: string;
  isDemoRecommendation?: boolean;
  similar: Array<MarketplaceProductDTO & { reasonLabelVi?: string }>;
  samePrice: MarketplaceProductDTO[];
  sameBakery: MarketplaceProductDTO[];
  crossSells: MarketplaceProductDTO[];
  upsells: UpsellOption[];
  articles: ContentArticleLink[];
  similarBakeries: DemoBakeryDTO[];
  relatedCombos: Array<{ id: string; titleVi: string; priceVnd: number; tierLabel: string }>;
  activePromos: Array<{ id: string; code: string; titleVi: string; minOrderVnd: number }>;
  subscriptionHint?: { eligible: boolean; recommendedInterval: string; targetPath: string };
}

interface BakeryGraphPayload {
  trustStatus: 'verified' | 'reference_directory' | 'demo_data';
  trustLabelVi: string;
  similarBakeries: DemoBakeryDTO[];
  signatureProducts: MarketplaceProductDTO[];
  promos: Array<{ id: string; code: string; titleVi: string; minOrderVnd: number }>;
  officeCombos: Array<{ id: string; titleVi: string; priceVnd: number; tierLabel: string }>;
  capabilitiesLinks: Array<{ label: string; to: string }>;
}

export const ProductDetailPage: React.FC = () => {
  const { slug } = useParams();
  const { locale, addToCart, t, isFavorite, toggleFavorite, recordRecentlyViewed, showToast, deliveryCity } = useApp();
  const [data, setData] = useState<any>(null);
  const [graph, setGraph] = useState<ProductGraphPayload | null>(null);
  const [selectedVariantIdx, setSelectedVariantIdx] = useState(0);
  const [qty, setQty] = useState(1);
  const [selectedCrossSellSlugs, setSelectedCrossSellSlugs] = useState<string[]>([]);
  const [activeImgIdx, setActiveImgIdx] = useState(0);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [selectedFilling, setSelectedFilling] = useState('');
  const [cakeMessage, setCakeMessage] = useState('');
  const [deliverySlot, setDeliverySlot] = useState('Trong ngày (14:00 – 17:00)');
  const [refFileName, setRefFileName] = useState('');

  useEffect(() => {
    setSelectedCrossSellSlugs([]);
    setSelectedVariantIdx(0);
    setQty(1);
    setActiveImgIdx(0);
    setLightboxOpen(false);
    setCakeMessage('');
    setRefFileName('');
    setSelectedFilling('');
    fetch(`/api/products/${slug}`)
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        setData(d);
        if (d?.product) {
          trackEvent('product_view', { slug: d.product.slug, category: d.product.category });
          recordRecentlyViewed({
            id: d.product.id,
            organizationId: d.product.organizationId,
            slug: d.product.slug,
            name: d.product.name,
            bakeryName: d.organization?.name || 'BAKERA Partner',
            category: d.product.category,
            priceVnd: d.product.priceVnd,
            unit: d.product.unit || 'phần',
            imageUrl: d.product.imageUrl,
            bakeryCity: d.organization?.city,
          });
          const qs = new URLSearchParams({
            category: d.product.category || '',
            priceVnd: String(d.product.priceVnd || 0),
            name: d.product.name || '',
            servings: String(d.product.servings || 6),
            city: d.organization?.city || deliveryCity || '',
          });
          fetch(`/api/commerce-graph/product/${encodeURIComponent(d.product.slug)}?${qs.toString()}`)
            .then((r) => (r.ok ? r.json() : null))
            .then((g) => {
              setGraph(g);
              if (g?.similar?.length) {
                trackEvent('recommendation_impression', { context: 'product_detail_360', count: g.similar.length });
              }
            })
            .catch(() => setGraph(null));
        }
      })
      .catch(() => setData(null));
  }, [slug, recordRecentlyViewed, deliveryCity]);

  const crossSellTotal = useMemo(() => {
    if (!graph?.crossSells?.length) return 0;
    return graph.crossSells
      .filter((c) => selectedCrossSellSlugs.includes(c.slug))
      .reduce((sum, c) => sum + c.priceVnd, 0);
  }, [graph, selectedCrossSellSlugs]);

  if (!data?.product) {
    return (
      <div className="max-w-[1160px] mx-auto px-4 py-16 text-center text-sm text-[#543724]/70">
        {t.loading}
      </div>
    );
  }

  const { product, organization } = data;
  const variants: Array<{ label: string; priceDeltaVnd: number }> =
    product.variants?.length > 0 ? product.variants : [{ label: 'Tiêu chuẩn', priceDeltaVnd: 0 }];
  const activeVariant = variants[selectedVariantIdx] || variants[0];
  const unitPrice = product.priceVnd + (activeVariant?.priceDeltaVnd || 0);

  const toggleCrossSell = (itemSlug: string) => {
    setSelectedCrossSellSlugs((prev) =>
      prev.includes(itemSlug) ? prev.filter((s) => s !== itemSlug) : [...prev, itemSlug],
    );
  };

  const handleAddCrossSellBundle = () => {
    if (!graph?.crossSells) return;
    const picked = graph.crossSells.filter((c) => selectedCrossSellSlugs.includes(c.slug));
    if (!picked.length) return;
    picked.forEach((item) => {
      addToCart({
        productId: item.id,
        organizationId: item.organizationId,
        name: item.name,
        bakeryName: item.bakeryName,
        variantSummary: 'Gợi ý kết hợp',
        unitPriceVnd: item.priceVnd,
        imageUrl: item.imageUrl,
      });
    });
    trackEvent('cross_sell_selected', { parentSlug: product.slug, addedCount: picked.length });
    showToast(`Đã thêm ${picked.length} sản phẩm bổ trợ vào giỏ hàng.`, 'success');
    setSelectedCrossSellSlugs([]);
  };

  const productJsonLd = [
    {
      '@context': 'https://schema.org',
      '@type': 'Product',
      name: product.name,
      description: product.description,
      image: product.imageUrl?.startsWith('http') ? product.imageUrl : `https://bakera-beta.vercel.app${product.imageUrl}`,
      sku: product.sku,
      brand: { '@type': 'Brand', name: organization?.name || 'BAKERA' },
      offers: {
        '@type': 'Offer',
        priceCurrency: 'VND',
        price: unitPrice,
        availability: product.stockQty > 0 ? 'https://schema.org/InStock' : 'https://schema.org/OutOfStock',
      },
    },
    {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Trang chủ', item: 'https://bakera-beta.vercel.app/' },
        { '@type': 'ListItem', position: 2, name: product.category, item: `https://bakera-beta.vercel.app/market/${encodeURIComponent(product.category)}` },
        { '@type': 'ListItem', position: 3, name: product.name },
      ],
    },
  ];

  return (
    <div className="max-w-[1200px] mx-auto px-4 sm:px-6 py-8 sm:py-10 space-y-12 pb-24">
      <SeoHead
        title={`${product.name} — ${organization?.name || 'BAKERA'}`}
        description={String(product.description || `${product.name} trên chợ bánh tươi BAKERA.`).slice(0, 155)}
        canonicalPath={`/products/${product.slug}`}
        ogImage={product.imageUrl}
        jsonLd={productJsonLd}
      />

      {/* Full Breadcrumbs */}
      <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-1.5 text-xs text-[#543724]/65">
        <Link to="/" className="hover:text-[#543724]">Trang chủ</Link>
        <span>/</span>
        <Link to="/market" className="hover:text-[#543724]">Chợ bánh</Link>
        <span>/</span>
        <Link to={`/market/${encodeURIComponent(product.category)}`} className="hover:text-[#543724]">
          {product.category}
        </Link>
        <span>/</span>
        <span className="text-[#2A1C12] font-medium line-clamp-1">{product.name}</span>
      </nav>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
        {/* Left: Product 360 Gallery + Zoom */}
        <div className="lg:col-span-6 space-y-4">
          {(() => {
            const galleryList: string[] = Array.isArray(product.gallery) && product.gallery.length > 0
              ? Array.from(new Set(product.gallery))
              : [product.imageUrl];
            const activeSrc = galleryList[activeImgIdx] || product.imageUrl;
            return (
              <div className="space-y-2.5">
                <div className="relative aspect-[4/3] rounded-2xl overflow-hidden bg-[#F5EDE1] group">
                  <SafeImage src={activeSrc} alt={product.name} priority className="w-full h-full object-cover" />
                  <button
                    type="button"
                    onClick={() => setLightboxOpen(true)}
                    aria-label="Phóng to ảnh sản phẩm"
                    className="absolute bottom-3 right-3 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#FFFDF8]/95 text-[#2A1C12] text-[11px] font-semibold border border-[#543724]/15 cursor-pointer hover:bg-[#FFFDF8]"
                  >
                    <Maximize2 className="w-3.5 h-3.5" /> Phóng to
                  </button>
                </div>
                {galleryList.length > 1 && (
                  <div className="flex gap-2 overflow-x-auto no-scrollbar pb-1">
                    {galleryList.map((imgUrl, idx) => (
                      <button
                        key={imgUrl + idx}
                        type="button"
                        onClick={() => setActiveImgIdx(idx)}
                        className={`shrink-0 w-20 aspect-[4/3] rounded-xl overflow-hidden border-2 cursor-pointer transition-all ${
                          idx === activeImgIdx
                            ? 'border-[#543724]'
                            : 'border-transparent opacity-70 hover:opacity-100'
                        }`}
                      >
                        <SafeImage src={imgUrl} alt={`${product.name} ${idx + 1}`} className="w-full h-full object-cover" />
                      </button>
                    ))}
                  </div>
                )}
                {lightboxOpen && (
                  <div
                    className="fixed inset-0 z-50 bg-black/85 flex items-center justify-center p-4"
                    role="dialog"
                    aria-modal="true"
                    onClick={() => setLightboxOpen(false)}
                  >
                    <button
                      type="button"
                      onClick={() => setLightboxOpen(false)}
                      aria-label="Đóng xem ảnh"
                      className="absolute top-4 right-4 w-10 h-10 rounded-full bg-white text-[#2A1C12] flex items-center justify-center cursor-pointer"
                    >
                      <X className="w-5 h-5" />
                    </button>
                    <img
                      src={activeSrc}
                      alt={product.name}
                      className="max-w-full max-h-[85vh] rounded-2xl object-contain"
                      onClick={(e) => e.stopPropagation()}
                    />
                  </div>
                )}
              </div>
            );
          })()}
          <div className="p-4 rounded-xl bg-[#F5EDE1]/70 text-xs text-[#543724]/80 flex items-center justify-between gap-4">
            <span className="flex items-center gap-2">
              <QrCode className="w-4 h-4 text-[#35483D] shrink-0" />
              Hỗ trợ truy xuất nguồn gốc Food Passport QR theo lô nướng
            </span>
            <Link to="/passport/FP-SGL-261225-01" className="font-semibold underline whitespace-nowrap">
              Xem mẫu
            </Link>
          </div>
          {/* Active Promotions linked from Graph */}
          {graph?.activePromos?.length ? (
            <div className="rounded-xl border border-[#D4A657]/40 bg-[#FFF6E5]/70 p-4 space-y-2">
              <div className="flex items-center justify-between">
                <p className="text-xs font-semibold text-[#543724] inline-flex items-center gap-1.5">
                  <Gift className="w-3.5 h-3.5 text-[#B88635]" /> Ưu đãi có thể áp dụng
                </p>
                <Link to="/promotions" className="text-[11px] font-semibold text-[#8A5A19] underline">
                  Tất cả mã
                </Link>
              </div>
              <div className="space-y-1.5">
                {graph.activePromos.map((pr) => (
                  <div key={pr.id} className="flex items-center justify-between text-xs">
                    <span className="text-[#543724]/85">{pr.titleVi}</span>
                    <span className="font-mono font-semibold text-[#2A1C12] bg-white px-2 py-0.5 rounded border border-[#D4A657]/40">
                      {pr.code}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          ) : null}
        </div>

        {/* Right: Contiguous Purchase Module + Smart Upsell */}
        <div className="lg:col-span-6 space-y-6">
          <div className="space-y-2">
            <p className="text-xs text-[#543724]/65">
              {product.category} · SKU {product.sku} ·{' '}
              {organization && (
                <Link to={`/bakeries/${organization.slug}`} className="underline hover:text-[#B98246]">
                  {organization.name}
                </Link>
              )}
            </p>
            <h1 className="font-editorial text-3xl font-semibold text-[#2A1C12]">
              {locale === 'en' ? product.nameEn : product.name}
            </h1>
            <p className="font-mono text-2xl font-semibold text-[#2A1C12] tabular-nums">
              {formatVnd(unitPrice, locale)}
            </p>
            {product.isDemoFallback && (
              <p className="inline-block text-[11px] font-medium px-2.5 py-1 rounded-full bg-[#F5EDE1] text-[#543724] border border-[#D4A657]/40">
                Chế độ Trải nghiệm · Cho phép thêm giỏ & đặt đơn mô phỏng đầy đủ
              </p>
            )}
          </div>

          <p className="text-sm text-[#543724]/85 leading-relaxed">{product.description}</p>

          {/* Variants */}
          <div className="space-y-2">
            <label className="text-xs font-semibold text-[#543724]">Tùy chọn quy cách</label>
            <div className="flex flex-wrap gap-2">
              {variants.map((v, idx) => (
                <button
                  key={v.label}
                  type="button"
                  onClick={() => setSelectedVariantIdx(idx)}
                  className={`px-3.5 py-2 text-xs font-medium rounded-lg border cursor-pointer transition-colors ${
                    selectedVariantIdx === idx
                      ? 'bg-[#543724] text-[#FFFDF8] border-[#543724]'
                      : 'bg-white text-[#543724] border-[#543724]/20 hover:border-[#B98246]'
                  }`}
                >
                  {v.label}
                </button>
              ))}
            </div>
          </div>

          {/* Cake Customization & Delivery Slot (Product 360) */}
          <div className="rounded-2xl border border-[#543724]/12 bg-[#FFFDF8] p-4 space-y-3">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <label className="space-y-1">
                <span className="font-semibold text-[#543724]">Khung giờ nhận dự kiến</span>
                <select
                  value={deliverySlot}
                  onChange={(e) => setDeliverySlot(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-[#543724]/20 bg-white text-xs"
                >
                  <option>Sáng nay (08:30 – 11:30)</option>
                  <option>Trong ngày (14:00 – 17:00)</option>
                  <option>Chiều tối (17:30 – 20:30)</option>
                  <option>Đặt trước ngày mai</option>
                </select>
              </label>
              {product.customizationOptions?.suggestedFillings?.length > 0 && (
                <label className="space-y-1">
                  <span className="font-semibold text-[#543724]">Lớp nhân bánh</span>
                  <select
                    value={selectedFilling}
                    onChange={(e) => setSelectedFilling(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-[#543724]/20 bg-white text-xs"
                  >
                    <option value="">Mặc định của tiệm</option>
                    {product.customizationOptions.suggestedFillings.map((f: string) => (
                      <option key={f} value={f}>{f}</option>
                    ))}
                  </select>
                </label>
              )}
            </div>
            {product.customizationOptions?.allowCakeMessage && (
              <label className="block space-y-1 text-xs">
                <span className="font-semibold text-[#543724]">Lời chúc viết trên bánh / thiệp (tùy chọn)</span>
                <input
                  value={cakeMessage}
                  onChange={(e) => setCakeMessage(e.target.value)}
                  maxLength={70}
                  placeholder="Ví dụ: Chúc mừng sinh nhật..."
                  className="w-full px-3 py-2 rounded-xl border border-[#543724]/20 bg-white text-xs"
                />
              </label>
            )}
            {product.customizationOptions?.allowReferenceUpload && (
              <label className="inline-flex items-center gap-2 text-xs text-[#543724] cursor-pointer hover:text-[#B88635]">
                <Upload className="w-3.5 h-3.5" />
                <span>{refFileName ? `Ảnh mẫu đã chọn: ${refFileName}` : 'Đính kèm ảnh tham khảo (xem trước cục bộ)'}</span>
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => {
                    const f = e.target.files?.[0];
                    if (f) setRefFileName(f.name);
                  }}
                />
              </label>
            )}
          </div>

          <div className="flex items-center gap-2.5">
            <input
              type="number"
              min={1}
              max={Math.max(1, product.stockQty)}
              value={qty}
              onChange={(e) => setQty(Math.max(1, Number(e.target.value) || 1))}
              className="w-20 px-3 py-2.5 text-sm font-mono rounded-full border border-[#543724]/25 bg-white text-center"
            />
            <button
              type="button"
              onClick={() => {
                const extras = [
                  activeVariant.label,
                  selectedFilling ? `Nhân: ${selectedFilling}` : '',
                  cakeMessage.trim() ? `Chúc: ${cakeMessage.trim()}` : '',
                  deliverySlot,
                ].filter(Boolean);
                addToCart(
                  {
                    productId: product.id,
                    organizationId: product.organizationId,
                    name: locale === 'en' ? product.nameEn : product.name,
                    bakeryName: organization?.name || 'BAKERA Partner',
                    variantSummary: extras.join(' · '),
                    unitPriceVnd: unitPrice,
                    imageUrl: product.imageUrl,
                  },
                  qty,
                );
              }}
              className="flex-1 py-3 rounded-full bg-[#543724] text-[#FFFDF8] text-sm font-semibold hover:bg-[#3F281A] cursor-pointer"
            >
              {t.addToCart} — {formatVnd(unitPrice * qty, locale)}
            </button>
            <button
              type="button"
              onClick={() => {
                navigator.clipboard?.writeText(window.location.href).catch(() => {});
                showToast('Đã sao chép liên kết sản phẩm.', 'info');
              }}
              aria-label="Chia sẻ sản phẩm"
              className="p-3 rounded-full border border-[#543724]/20 bg-white text-[#543724] hover:border-[#B88635] cursor-pointer"
            >
              <Share2 className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() =>
                toggleFavorite({
                  id: product.id,
                  organizationId: product.organizationId,
                  slug: product.slug,
                  name: product.name,
                  bakeryName: organization?.name || 'BAKERA Partner',
                  category: product.category,
                  priceVnd: product.priceVnd,
                  unit: product.unit || 'phần',
                  imageUrl: product.imageUrl,
                  bakeryCity: organization?.city,
                })
              }
              aria-label="Lưu vào yêu thích"
              className={`p-3 rounded-full border cursor-pointer transition-colors ${
                isFavorite(product.slug)
                  ? 'border-[#B88635] bg-[#FFF6E5] text-[#B88635]'
                  : 'border-[#543724]/20 bg-white text-[#543724] hover:border-[#B88635]'
              }`}
            >
              <Heart className={`w-4 h-4 ${isFavorite(product.slug) ? 'fill-[#B88635]' : ''}`} />
            </button>
          </div>

          {/* Smart Upsell Suggestions (Explicit opt-in, never auto-upgraded) */}
          {graph?.upsells?.length ? (
            <div className="rounded-xl border border-[#543724]/15 bg-[#FFFCF4] p-4 space-y-3">
              <div className="flex items-center justify-between">
                <p className="text-xs font-semibold text-[#543724] inline-flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5 text-[#B88635]" /> Gợi ý nâng cấp tùy chọn
                </p>
                <span className="text-[11px] text-[#543724]/60">Không tự động thay đổi</span>
              </div>
              <div className="space-y-2">
                {graph.upsells.map((up) => (
                  <div key={up.id} className="flex items-start justify-between gap-3 p-3 rounded-lg bg-white border border-[#543724]/10 text-xs">
                    <div className="space-y-0.5">
                      <p className="font-semibold text-[#2A1C12]">{up.titleVi}</p>
                      <p className="text-[#543724]/75">{up.benefitVi}</p>
                      <p className="text-[11px] text-[#543724]/55">{up.termsVi}</p>
                    </div>
                    <div className="text-right shrink-0 space-y-1">
                      <p className="font-mono font-semibold text-[#8A5A19]">
                        {up.priceDeltaVnd > 0 ? `+${formatVnd(up.priceDeltaVnd, locale)}` : 'Tùy báo giá'}
                      </p>
                      {up.targetPath ? (
                        <Link
                          to={up.targetPath}
                          onClick={() => trackEvent('upsell_selected', { type: up.type, slug: product.slug })}
                          className="inline-block text-[11px] font-semibold underline text-[#543724]"
                        >
                          Mở ngay →
                        </Link>
                      ) : (
                        <button
                          type="button"
                          onClick={() => {
                            trackEvent('upsell_selected', { type: up.type, slug: product.slug });
                            addToCart(
                              {
                                productId: product.id,
                                organizationId: product.organizationId,
                                name: `${product.name} (${up.titleVi})`,
                                bakeryName: organization?.name || 'BAKERA Partner',
                                variantSummary: up.titleVi,
                                unitPriceVnd: up.resultingPriceVnd,
                                imageUrl: product.imageUrl,
                              },
                              1,
                            );
                          }}
                          className="text-[11px] font-semibold underline text-[#543724] cursor-pointer"
                        >
                          Chọn thêm
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ) : null}

          {/* Subscription Hint */}
          {graph?.subscriptionHint?.eligible && (
            <Link
              to={graph.subscriptionHint.targetPath}
              className="flex items-center justify-between gap-3 p-3.5 rounded-xl bg-[#EDF3EE]/80 border border-[#35483D]/20 text-xs text-[#2A1C12] hover:bg-[#EDF3EE]"
            >
              <span className="inline-flex items-center gap-2">
                <CalendarClock className="w-4 h-4 text-[#35483D]" />
                Mua thường xuyên? Thiết lập lịch giao bánh định kỳ chủ động (không tự trừ tiền).
              </span>
              <ArrowRight className="w-4 h-4 shrink-0 text-[#35483D]" />
            </Link>
          )}

          {/* Compact Accordion Specifications (reduces mobile scroll length) */}
          <div className="divide-y divide-[#543724]/10 border-y border-[#543724]/10 text-xs">
            <details open className="group py-3">
              <summary className="flex items-center justify-between font-semibold text-[#2A1C12] cursor-pointer list-none">
                <span>Khối lượng, khẩu phần & bảo quản</span>
                <span className="text-[#B88635] text-sm group-open:rotate-45 transition-transform">+</span>
              </summary>
              <div className="pt-2.5 grid grid-cols-2 gap-3 text-[#543724]/80">
                <div>
                  <span className="text-[#543724]/55 block">Quy cách</span>
                  <span className="font-mono font-medium text-[#2A1C12]">{product.weightGrams}g · {product.servings} phần</span>
                </div>
                <div>
                  <span className="text-[#543724]/55 block">Thời hạn</span>
                  <span className="font-medium text-[#2A1C12]">{product.shelfLifeHours} giờ</span>
                </div>
                <div className="col-span-2">
                  <span className="text-[#543724]/55 block">Hướng dẫn bảo quản</span>
                  <span className="font-medium text-[#2A1C12]">{product.storageInstructions}</span>
                </div>
              </div>
            </details>

            <details className="group py-3">
              <summary className="flex items-center justify-between font-semibold text-[#2A1C12] cursor-pointer list-none">
                <span>Cảnh báo dị ứng & an toàn thực phẩm</span>
                <span className="text-[#B88635] text-sm group-open:rotate-45 transition-transform">+</span>
              </summary>
              <div className="pt-2.5 space-y-1.5">
                <p className="font-medium text-[#8B261D]">
                  {(product.allergens || []).join(', ') || 'Không có thông tin dị ứng đặc biệt'}
                </p>
                <p className="text-[11px] text-[#543724]/65">
                  Vui lòng ghi chú thêm khi đặt nếu có dị ứng nghiêm trọng với hạt, sữa, trứng hoặc gluten.
                </p>
              </div>
            </details>

            <details className="group py-3">
              <summary className="flex items-center justify-between font-semibold text-[#2A1C12] cursor-pointer list-none">
                <span>Giao hàng & tùy chọn giá sỉ</span>
                <span className="text-[#B88635] text-sm group-open:rotate-45 transition-transform">+</span>
              </summary>
              <div className="pt-2.5 text-[#543724]/80 flex flex-wrap items-center justify-between gap-2">
                <span>Mua lẻ từ 1 · Giá sỉ B2B tham khảo:</span>
                <span className="font-mono font-semibold text-[#35483D]">
                  {formatVnd(product.wholesalePriceVnd, locale)}
                </span>
              </div>
            </details>
          </div>
        </div>
      </div>

      {/* Mobile Sticky Bottom Buy Bar (sits cleanly above Mobile Bottom Nav) */}
      <div className="lg:hidden fixed bottom-14 inset-x-0 z-20 bg-[#FFFDF8]/96 backdrop-blur-md border-t border-[#543724]/12 px-3.5 py-2.5 flex items-center justify-between gap-3">
        <div className="min-w-0">
          <p className="text-[10px] text-[#543724]/60 truncate">{activeVariant.label}</p>
          <p className="font-mono text-sm font-bold text-[#2A1C12] tabular-nums">
            {formatVnd(unitPrice * qty, locale)}
          </p>
        </div>
        <button
          type="button"
          onClick={() =>
            addToCart(
              {
                productId: product.id,
                organizationId: product.organizationId,
                name: locale === 'en' ? product.nameEn : product.name,
                bakeryName: organization?.name || 'BAKERA Partner',
                variantSummary: activeVariant.label,
                unitPriceVnd: unitPrice,
                imageUrl: product.imageUrl,
              },
              qty,
            )
          }
          className="px-5 py-2.5 rounded-full bg-[#543724] text-[#FFFDF8] text-xs font-semibold hover:bg-[#3E281A] active:scale-95 transition-all whitespace-nowrap cursor-pointer"
        >
          Thêm vào giỏ
        </button>
      </div>

      {/* SMART CROSS-SELL: Contextual "Gợi ý kết hợp" Multi-Select */}
      {graph?.crossSells?.length ? (
        <section className="rounded-2xl border border-[#D4A657]/40 bg-[#FFFDF8] p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-wider text-[#B88635]">
                {graph.labelVi} · Không phải dữ liệu mua hàng giả lập
              </p>
              <h2 className="font-editorial text-2xl font-semibold text-[#2A1C12]">
                Phụ kiện & sản phẩm thường đi kèm phù hợp
              </h2>
            </div>
            <Link to="/party-planner" className="text-xs font-semibold text-[#543724] underline">
              Tự phối combo tiệc →
            </Link>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {graph.crossSells.map((item) => {
              const checked = selectedCrossSellSlugs.includes(item.slug);
              return (
                <div
                  key={item.slug}
                  className={`rounded-xl border overflow-hidden bg-white transition-colors ${
                    checked ? 'border-[#543724] ring-1 ring-[#543724]' : 'border-[#543724]/12'
                  }`}
                >
                  <Link to={`/products/${item.slug}`} className="block aspect-[4/3] bg-[#F5EDE1]">
                    <SafeImage src={item.imageUrl} alt={item.name} />
                  </Link>
                  <div className="p-3.5 space-y-2">
                    <p className="text-[11px] text-[#543724]/60">{item.category}</p>
                    <Link to={`/products/${item.slug}`} className="text-xs font-semibold text-[#2A1C12] line-clamp-2 hover:text-[#B98246]">
                      {item.name}
                    </Link>
                    <div className="flex items-center justify-between pt-1">
                      <span className="font-mono text-xs font-semibold text-[#543724]">{formatVnd(item.priceVnd, locale)}</span>
                      <button
                        type="button"
                        onClick={() => toggleCrossSell(item.slug)}
                        className={`inline-flex items-center gap-1 px-2.5 py-1 rounded text-[11px] font-semibold cursor-pointer ${
                          checked ? 'bg-[#543724] text-[#FFFDF8]' : 'bg-[#F5EDE1] text-[#543724]'
                        }`}
                      >
                        {checked && <Check className="w-3 h-3" />}
                        {checked ? 'Đã chọn' : 'Chọn kèm'}
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
          {selectedCrossSellSlugs.length > 0 && (
            <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-[#543724]/10">
              <p className="text-xs text-[#543724]">
                Đã chọn <strong className="font-mono">{selectedCrossSellSlugs.length}</strong> sản phẩm bổ trợ · Tổng cộng thêm:{' '}
                <strong className="font-mono text-[#2A1C12]">{formatVnd(crossSellTotal, locale)}</strong>
              </p>
              <button
                type="button"
                onClick={handleAddCrossSellBundle}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#543724] text-[#FFFDF8] text-xs font-semibold cursor-pointer hover:bg-[#3F281A]"
              >
                <ShoppingBag className="w-3.5 h-3.5" /> Thêm các món đã chọn vào giỏ
              </button>
            </div>
          )}
        </section>
      ) : null}

      {/* SIMILAR PRODUCTS (Rule & Content-based Recommendation Engine) */}
      {graph?.similar?.length ? (
        <section className="space-y-4">
          <div className="flex items-end justify-between gap-4">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-wider text-[#B88635]">Smart Discovery · Content-based</p>
              <h2 className="font-editorial text-2xl font-semibold text-[#2A1C12]">Sản phẩm tương tự & cùng hương vị</h2>
            </div>
            <Link to={`/market/${encodeURIComponent(product.category)}`} className="text-xs font-semibold text-[#543724] underline">
              Xem cả danh mục →
            </Link>
          </div>
          <div className="grid grid-cols-2 lg:grid-cols-6 gap-4">
            {graph.similar.map((item) => (
              <Link
                key={item.slug}
                to={`/products/${item.slug}`}
                onClick={() => trackEvent('recommendation_click', { from: product.slug, to: item.slug, block: 'similar' })}
                className="rounded-xl border border-[#543724]/12 bg-white overflow-hidden hover:border-[#B88635] transition-colors flex flex-col"
              >
                <div className="aspect-[4/3] bg-[#F5EDE1]">
                  <SafeImage src={item.imageUrl} alt={item.name} />
                </div>
                <div className="p-3 space-y-1 flex-1 flex flex-col justify-between">
                  <div>
                    <p className="text-[10px] font-medium text-[#35483D]">{item.reasonLabelVi || 'Gợi ý kết hợp'}</p>
                    <p className="text-xs font-semibold text-[#2A1C12] line-clamp-2">{item.name}</p>
                  </div>
                  <p className="font-mono text-xs font-semibold text-[#543724]">{formatVnd(item.priceVnd, locale)}</p>
                </div>
              </Link>
            ))}
          </div>
        </section>
      ) : null}

      {/* SAME PRICE BAND + SAME BAKERY */}
      {graph?.samePrice?.length ? (
        <section className="space-y-4">
          <div className="flex items-end justify-between gap-4">
            <h2 className="font-editorial text-2xl font-semibold text-[#2A1C12]">Lựa chọn cùng mức ngân sách</h2>
            <Link to="/market" className="text-xs font-semibold text-[#543724] underline">Lọc theo giá →</Link>
          </div>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {graph.samePrice.map((item) => (
              <Link
                key={item.slug}
                to={`/products/${item.slug}`}
                className="rounded-xl border border-[#543724]/12 bg-white overflow-hidden hover:border-[#B88635] transition-colors"
              >
                <div className="aspect-[4/3] bg-[#F5EDE1]">
                  <SafeImage src={item.imageUrl} alt={item.name} />
                </div>
                <div className="p-3 space-y-1">
                  <p className="text-[10px] text-[#543724]/60">{item.bakeryName}</p>
                  <p className="text-xs font-semibold text-[#2A1C12] line-clamp-1">{item.name}</p>
                  <p className="font-mono text-xs font-semibold text-[#543724]">{formatVnd(item.priceVnd, locale)}</p>
                </div>
              </Link>
            ))}
          </div>
        </section>
      ) : null}

      {/* RELATED CONTENT COMMERCE ARTICLES */}
      {graph?.articles?.length ? (
        <section className="space-y-4 pt-4 border-t border-[#543724]/12">
          <div className="flex items-end justify-between gap-4">
            <h2 className="font-editorial text-2xl font-semibold text-[#2A1C12] inline-flex items-center gap-2">
              <BookOpen className="w-5 h-5 text-[#B88635]" /> Cẩm nang chọn bánh & bảo quản
            </h2>
            <Link to="/journal" className="text-xs font-semibold text-[#543724] underline">Xem tất cả bài viết →</Link>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {graph.articles.map((art) => (
              <Link
                key={art.id}
                to="/journal"
                className="rounded-xl border border-[#543724]/12 bg-[#FFFDF8] p-4 space-y-2 hover:border-[#B88635] transition-colors"
              >
                <p className="text-[11px] font-semibold text-[#B88635]">{art.category} · {art.readMinutes} phút đọc</p>
                <p className="text-sm font-semibold text-[#2A1C12] line-clamp-2">{art.titleVi}</p>
                <p className="text-xs text-[#543724]/75 line-clamp-2">{art.excerpt}</p>
              </Link>
            ))}
          </div>
        </section>
      ) : null}

      <div className="pt-2">
        <Link to="/market" className="inline-flex items-center gap-1.5 text-sm text-[#543724]/75 hover:text-[#543724]">
          <ArrowLeft className="w-4 h-4" />
          Quay lại Chợ bánh
        </Link>
      </div>
    </div>
  );
};

export const BakeryProfilePage: React.FC = () => {
  const { slug } = useParams();
  const { locale, addToCart, isFollowingBakery, toggleFollowBakery } = useApp();
  const [data, setData] = useState<any>(null);
  const [graph, setGraph] = useState<BakeryGraphPayload | null>(null);

  useEffect(() => {
    fetch(`/api/organizations/${slug}`)
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        setData(d);
        if (d?.organization) {
          trackEvent('store_view', { slug: d.organization.slug, city: d.organization.city });
          fetch(`/api/commerce-graph/bakery/${encodeURIComponent(d.organization.slug)}?city=${encodeURIComponent(d.organization.city || '')}`)
            .then((r) => (r.ok ? r.json() : null))
            .then((g) => setGraph(g))
            .catch(() => setGraph(null));
        }
      })
      .catch(() => setData(null));
  }, [slug]);

  if (!data?.organization) {
    return <div className="max-w-[1200px] mx-auto px-4 py-16 text-center text-sm">Đang tải hồ sơ Bakery 360...</div>;
  }

  const { organization: org, branches, products } = data;
  const trustLabel = org.isDemoFallback
    ? 'Dữ liệu Trải nghiệm (Demo)'
    : graph?.trustLabelVi || 'Đã xác minh trên hệ thống';

  const bakeryJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Bakery',
    name: org.name,
    description: org.description,
    address: {
      '@type': 'PostalAddress',
      addressLocality: org.city,
      addressCountry: 'VN',
    },
    openingHours: org.openingHours,
  };

  return (
    <div className="max-w-[1200px] mx-auto px-4 sm:px-6 py-10 space-y-10 pb-24">
      <SeoHead
        title={`${org.name} — Tiệm bánh tại ${org.city}`}
        description={String(org.description || `Khám phá sản phẩm và dịch vụ từ ${org.name} trên BAKERA.`).slice(0, 155)}
        canonicalPath={`/bakeries/${org.slug}`}
        ogImage={org.coverImage}
        jsonLd={bakeryJsonLd}
      />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch bg-[#F5EDE1] rounded-2xl overflow-hidden">
        <div className="lg:col-span-5 min-h-[260px]">
          <SafeImage src={org.coverImage} alt={org.name} className="w-full h-full object-cover" />
        </div>
        <div className="lg:col-span-7 p-8 space-y-4">
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <span className="font-semibold text-[#35483D]">
              BAKERY 360 · {org.businessType.toUpperCase()} · ★ {org.rating.toFixed(1)} ({org.reviewCount})
            </span>
            <span className={`px-2 py-0.5 rounded text-[11px] font-medium ${org.isDemoFallback ? 'bg-[#FFF6E5] text-[#8A5A19]' : 'bg-[#EDF3EE] text-[#35483D]'}`}>
              {trustLabel}
            </span>
          </div>
          <h1 className="font-editorial text-3xl font-semibold text-[#2A1C12]">{org.name}</h1>
          <p className="text-sm text-[#543724]/85">{org.description}</p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs text-[#543724]/80 pt-2">
            <p className="flex items-center gap-1.5">
              <MapPin className="w-4 h-4 text-[#B98246]" />
              {org.hideExactAddress ? `${org.district}, ${org.city} (Bảo vệ địa chỉ riêng tư)` : org.address}
            </p>
            <p className="flex items-center gap-1.5"><Clock className="w-4 h-4 text-[#B98246]" /> {org.openingHours}</p>
          </div>
          <div className="pt-2 space-y-1 text-xs">
            <p><span className="font-semibold text-[#543724]">Chứng nhận:</span> {(org.certifications || []).join(' · ')}</p>
            <p><span className="font-semibold text-[#543724]">Năng lực sản xuất:</span> {(org.capabilities || []).join(' · ')}</p>
          </div>
          <div className="pt-2 flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() =>
                toggleFollowBakery({
                  slug: org.slug,
                  name: org.name,
                  city: org.city,
                  coverImage: org.coverImage,
                })
              }
              className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold cursor-pointer transition-colors ${
                isFollowingBakery(org.slug)
                  ? 'bg-[#35483D] text-[#FFFDF8]'
                  : 'border border-[#543724]/25 bg-white text-[#543724] hover:border-[#B88635]'
              }`}
            >
              <Heart className={`w-3.5 h-3.5 ${isFollowingBakery(org.slug) ? 'fill-current' : ''}`} />
              {isFollowingBakery(org.slug) ? 'Đang theo dõi tiệm' : 'Theo dõi tiệm bánh'}
            </button>
            {graph?.capabilitiesLinks?.map((lnk) => (
              <Link key={lnk.to} to={lnk.to} className="px-3.5 py-2 rounded-lg border border-[#D4A657]/50 bg-white text-xs font-semibold text-[#543724] hover:bg-[#FFF6E5]">
                {lnk.label}
              </Link>
            ))}
          </div>
        </div>
      </div>

      {branches?.length > 0 && (
        <section className="space-y-4">
          <h2 className="font-editorial text-2xl font-semibold text-[#543724]">Chi nhánh trực thuộc</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {branches.map((br: any) => (
              <div key={br.id} className="p-4 rounded-xl border border-[#543724]/12 bg-white space-y-1">
                <p className="text-sm font-semibold text-[#543724]">{br.name}</p>
                <p className="text-xs text-[#543724]/70">{br.address}</p>
                <p className="text-xs font-mono text-[#35483D]">{br.code} · {br.openingHours}</p>
              </div>
            ))}
          </div>
        </section>
      )}

      <section className="space-y-4">
        <h2 className="font-editorial text-2xl font-semibold text-[#543724]">Sản phẩm từ {org.name}</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {(products || []).map((p: any) => (
            <div key={p.id} className="border border-[#543724]/12 rounded-xl overflow-hidden bg-white flex flex-col">
              <Link to={`/products/${p.slug}`} className="aspect-[4/3] bg-[#F5EDE1]">
                <SafeImage src={p.imageUrl} alt={p.name} />
              </Link>
              <div className="p-4 flex-1 flex flex-col justify-between gap-3">
                <div>
                  <p className="text-xs text-[#543724]/60">{p.category}</p>
                  <Link to={`/products/${p.slug}`} className="text-sm font-semibold text-[#2A1C12] hover:text-[#B98246]">
                    {p.name}
                  </Link>
                </div>
                <div className="flex items-center justify-between">
                  <span className="font-mono text-sm font-semibold text-[#543724]">{formatVnd(p.priceVnd, locale)}</span>
                  <button
                    type="button"
                    onClick={() =>
                      addToCart({
                        productId: p.id,
                        organizationId: p.organizationId,
                        name: p.name,
                        bakeryName: org.name,
                        variantSummary: 'Tiêu chuẩn',
                        unitPriceVnd: p.priceVnd,
                        imageUrl: p.imageUrl,
                      })
                    }
                    className="px-3 py-1.5 rounded-lg bg-[#543724] text-[#FFFDF8] text-xs font-medium cursor-pointer"
                  >
                    Thêm vào giỏ
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {graph?.similarBakeries?.length ? (
        <section className="space-y-4 pt-6 border-t border-[#543724]/12">
          <div className="flex items-center justify-between">
            <h2 className="font-editorial text-2xl font-semibold text-[#2A1C12] inline-flex items-center gap-2">
              <Store className="w-5 h-5 text-[#B88635]" /> Tiệm bánh tương tự cùng khu vực
            </h2>
            <Link to="/map" className="text-xs font-semibold text-[#543724] underline">Mở bản đồ →</Link>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {graph.similarBakeries.map((b) => (
              <Link
                key={b.slug}
                to={`/bakeries/${b.slug}`}
                className="rounded-xl border border-[#543724]/12 bg-white p-4 space-y-1.5 hover:border-[#B88635] transition-colors"
              >
                <p className="text-sm font-semibold text-[#2A1C12] line-clamp-1">{b.name}</p>
                <p className="text-xs text-[#543724]/70">{b.district}, {b.city}</p>
                <p className="text-[11px] font-mono text-[#35483D]">★ {b.rating.toFixed(1)} · {b.sameDayEligible ? 'Giao trong ngày' : 'Đặt trước'}</p>
              </Link>
            ))}
          </div>
        </section>
      ) : null}
    </div>
  );
};

export const FoodPassportPublicPage: React.FC = () => {
  const { code } = useParams();
  const [passport, setPassport] = useState<any>(null);

  useEffect(() => {
    fetch(`/api/food-passports/${code || 'FP-SGL-261225-01'}`)
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => setPassport(d?.passport || null))
      .catch(() => setPassport(null));
  }, [code]);

  if (!passport) {
    return <div className="max-w-3xl mx-auto px-4 py-16 text-center text-sm">Đang tải Food Passport...</div>;
  }

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-10 space-y-6">
      <div className="border border-[#543724]/15 rounded-2xl bg-white p-6 sm:p-8 space-y-6">
        <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#543724]/10 pb-5">
          <div className="space-y-1">
            <p className="text-xs font-mono text-[#35483D]">BAKERA FOOD PASSPORT · {passport.passportCode}</p>
            <h1 className="font-editorial text-2xl sm:text-3xl font-semibold text-[#543724]">{passport.productName}</h1>
            <p className="text-xs text-[#543724]/70">
              Đơn vị sản xuất: {passport.bakeryName} · Mã lô: <span className="font-mono">{passport.batchCode}</span>
            </p>
          </div>
          {passport.recallStatus === 'active_recall' ? (
            <div className="flex items-center gap-2 px-3 py-2 rounded-lg bg-[#8B261D] text-white text-xs font-semibold">
              <AlertTriangle className="w-4 h-4" />
              ĐANG THU HỒI LÔ SẢN PHẨM
            </div>
          ) : (
            <div className="flex items-center gap-2 px-3 py-2 rounded-lg bg-[#35483D] text-[#FFFDF8] text-xs font-semibold">
              <ShieldCheck className="w-4 h-4" />
              QC ĐÃ PHÊ DUYỆT LƯU HÀNH
            </div>
          )}
        </div>

        {passport.recallStatus === 'active_recall' && (
          <div className="p-4 rounded-xl bg-[#8B261D]/10 border border-[#8B261D]/30 text-sm text-[#8B261D]">
            <strong>Cảnh báo thu hồi:</strong> {passport.recallReason}
          </div>
        )}

        <dl className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
          <div className="p-3.5 rounded-lg bg-[#F5EDE1]/60">
            <dt className="text-[#543724]/65">Ngày giờ sản xuất</dt>
            <dd className="font-mono font-semibold text-[#2A1C12] mt-1">{passport.manufacturedAt}</dd>
          </div>
          <div className="p-3.5 rounded-lg bg-[#F5EDE1]/60">
            <dt className="text-[#543724]/65">Hạn sử dụng</dt>
            <dd className="font-mono font-semibold text-[#2A1C12] mt-1">{passport.expiresAt}</dd>
          </div>
          <div className="p-3.5 rounded-lg bg-[#F5EDE1]/60">
            <dt className="text-[#543724]/65">Điều kiện bảo quản</dt>
            <dd className="font-semibold text-[#2A1C12] mt-1">{passport.storageTemp}</dd>
          </div>
        </dl>

        <div className="space-y-3">
          <h2 className="text-sm font-semibold text-[#543724]">Truy xuất lô nguyên liệu đầu vào</h2>
          <div className="overflow-x-auto border border-[#543724]/12 rounded-xl">
            <table className="w-full text-xs text-left">
              <thead className="bg-[#F5EDE1]/70 text-[#543724]">
                <tr>
                  <th className="py-2.5 px-4">Nguyên liệu</th>
                  <th className="py-2.5 px-4">Mã lô (Lot)</th>
                  <th className="py-2.5 px-4">Xuất xứ</th>
                  <th className="py-2.5 px-4">Nhà cung cấp</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#543724]/10">
                {(passport.ingredientLots || []).map((il: any, i: number) => (
                  <tr key={i}>
                    <td className="py-2.5 px-4 font-medium">{il.ingredient}</td>
                    <td className="py-2.5 px-4 font-mono">{il.lot}</td>
                    <td className="py-2.5 px-4">{il.origin}</td>
                    <td className="py-2.5 px-4">{il.supplier}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
          <div className="p-4 rounded-xl border border-[#543724]/12 space-y-1.5">
            <h3 className="font-semibold text-[#8B261D]">Tuyên bố chất gây dị ứng & Lây nhiễm chéo</h3>
            <p className="font-medium text-[#2A1C12]">{(passport.allergens || []).join(' · ')}</p>
            <p className="text-[#543724]/75">{passport.crossContactWarning}</p>
          </div>
          <div className="p-4 rounded-xl border border-[#543724]/12 space-y-1.5">
            <h3 className="font-semibold text-[#543724]">Ước tính dinh dưỡng (Tham khảo)</h3>
            <p className="font-mono text-[#2A1C12]">
              {passport.nutritionEstimate?.caloriesKcal || 0} kcal · Carbs {passport.nutritionEstimate?.carbsG || 0}g · Protein{' '}
              {passport.nutritionEstimate?.proteinG || 0}g · Fat {passport.nutritionEstimate?.fatG || 0}g
            </p>
            <p className="text-[#543724]/65">{passport.nutritionEstimate?.disclaimer}</p>
          </div>
        </div>

        <p className="text-[11px] text-[#543724]/60 border-t border-[#543724]/10 pt-4">
          Người duyệt QC: {passport.inspectorName} · Trang Food Passport công khai chỉ hiển thị thông tin an toàn thực phẩm không mật đã được phê duyệt.
        </p>
      </div>
    </div>
  );
};
