import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ShieldCheck, AlertTriangle, MapPin, Clock, ArrowLeft, QrCode, Heart } from 'lucide-react';
import { SafeImage } from '../components/SafeImage.tsx';
import { useApp } from '../context/AppContext.tsx';
import { formatVnd } from '../domain/i18n.ts';
import { trackEvent } from '../lib/analytics.ts';

export const ProductDetailPage: React.FC = () => {
  const { slug } = useParams();
  const { locale, addToCart, t, isFavorite, toggleFavorite, recordRecentlyViewed } = useApp();
  const [data, setData] = useState<any>(null);
  const [selectedVariantIdx, setSelectedVariantIdx] = useState(0);
  const [qty, setQty] = useState(1);

  useEffect(() => {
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
        }
      })
      .catch(() => setData(null));
  }, [slug, recordRecentlyViewed]);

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

  return (
    <div className="max-w-[1160px] mx-auto px-4 sm:px-6 py-10 space-y-8">
      <Link to="/market" className="inline-flex items-center gap-1.5 text-sm text-[#543724]/75 hover:text-[#543724]">
        <ArrowLeft className="w-4 h-4" />
        Quay lại Chợ bánh
      </Link>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
        {/* Left: Product Imagery */}
        <div className="lg:col-span-6 space-y-4">
          <div className="aspect-[4/3] rounded-2xl overflow-hidden bg-[#F5EDE1]">
            <SafeImage src={product.imageUrl} alt={product.name} />
          </div>
          <div className="p-4 rounded-xl bg-[#F5EDE1]/70 text-xs text-[#543724]/80 flex items-center justify-between gap-4">
            <span className="flex items-center gap-2">
              <QrCode className="w-4 h-4 text-[#35483D]" />
              Sản phẩm hỗ trợ truy xuất nguồn gốc Food Passport QR theo lô nướng
            </span>
            <Link to="/passport/FP-SGL-261225-01" className="font-semibold underline whitespace-nowrap">
              Xem mẫu Passport
            </Link>
          </div>
        </div>

        {/* Right: Contiguous Purchase Module */}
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
            <h1 className="font-editorial text-3xl font-semibold text-[#543724]">
              {locale === 'en' ? product.nameEn : product.name}
            </h1>
            <p className="font-mono text-2xl font-semibold text-[#2A1C12] tabular-nums">
              {formatVnd(unitPrice, locale)}
            </p>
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

          <div className="flex items-center gap-3">
            <input
              type="number"
              min={1}
              max={Math.max(1, product.stockQty)}
              value={qty}
              onChange={(e) => setQty(Math.max(1, Number(e.target.value) || 1))}
              className="w-20 px-3 py-2.5 text-sm font-mono rounded-lg border border-[#543724]/25 bg-white"
            />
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
              className="flex-1 py-3 rounded-lg bg-[#543724] text-[#FFFDF8] text-sm font-semibold hover:bg-[#3F281A] cursor-pointer"
            >
              {t.addToCart} — {formatVnd(unitPrice * qty, locale)}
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
              className={`p-3 rounded-lg border cursor-pointer transition-colors ${
                isFavorite(product.slug)
                  ? 'border-[#B88635] bg-[#FFF6E5] text-[#B88635]'
                  : 'border-[#543724]/20 bg-white text-[#543724] hover:border-[#B88635]'
              }`}
            >
              <Heart className={`w-5 h-5 ${isFavorite(product.slug) ? 'fill-[#B88635]' : ''}`} />
            </button>
          </div>

          {/* Product Specifications */}
          <dl className="grid grid-cols-2 gap-4 pt-5 border-t border-[#543724]/12 text-xs">
            <div>
              <dt className="text-[#543724]/60">Khối lượng / Khẩu phần</dt>
              <dd className="font-medium text-[#2A1C12] mt-0.5 font-mono">
                {product.weightGrams}g · {product.servings} phần
              </dd>
            </div>
            <div>
              <dt className="text-[#543724]/60">Hạn sử dụng & Bảo quản</dt>
              <dd className="font-medium text-[#2A1C12] mt-0.5">
                {product.shelfLifeHours} giờ · {product.storageInstructions}
              </dd>
            </div>
            <div>
              <dt className="text-[#543724]/60">Cảnh báo dị ứng</dt>
              <dd className="font-medium text-[#8B261D] mt-0.5">
                {(product.allergens || []).join(', ') || 'Không có thông tin'}
              </dd>
            </div>
            <div>
              <dt className="text-[#543724]/60">Giá sỉ B2B (MOQ {product.moq})</dt>
              <dd className="font-medium text-[#35483D] mt-0.5 font-mono">
                {formatVnd(product.wholesalePriceVnd, locale)} / {product.unit}
              </dd>
            </div>
          </dl>
        </div>
      </div>
    </div>
  );
};

export const BakeryProfilePage: React.FC = () => {
  const { slug } = useParams();
  const { locale, addToCart, isFollowingBakery, toggleFollowBakery } = useApp();
  const [data, setData] = useState<any>(null);

  useEffect(() => {
    fetch(`/api/organizations/${slug}`)
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        setData(d);
        if (d?.organization) trackEvent('store_view', { slug: d.organization.slug, city: d.organization.city });
      })
      .catch(() => setData(null));
  }, [slug]);

  if (!data?.organization) {
    return <div className="max-w-[1200px] mx-auto px-4 py-16 text-center text-sm">Đang tải hồ sơ Bakery 360...</div>;
  }

  const { organization: org, branches, products } = data;

  return (
    <div className="max-w-[1200px] mx-auto px-4 sm:px-6 py-10 space-y-10">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch bg-[#F5EDE1] rounded-2xl overflow-hidden">
        <div className="lg:col-span-5 min-h-[260px]">
          <SafeImage src={org.coverImage} alt={org.name} className="w-full h-full object-cover" />
        </div>
        <div className="lg:col-span-7 p-8 space-y-4">
          <p className="text-xs font-semibold text-[#35483D]">
            BAKERY 360 PROFILE · {org.businessType.toUpperCase()} · ★ {org.rating.toFixed(1)} ({org.reviewCount})
          </p>
          <h1 className="font-editorial text-3xl font-semibold text-[#543724]">{org.name}</h1>
          <p className="text-sm text-[#543724]/85">{org.description}</p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs text-[#543724]/80 pt-2">
            <p className="flex items-center gap-1.5"><MapPin className="w-4 h-4 text-[#B98246]" /> {org.address}</p>
            <p className="flex items-center gap-1.5"><Clock className="w-4 h-4 text-[#B98246]" /> {org.openingHours}</p>
          </div>
          <div className="pt-2 space-y-1 text-xs">
            <p><span className="font-semibold text-[#543724]">Chứng nhận:</span> {(org.certifications || []).join(' · ')}</p>
            <p><span className="font-semibold text-[#543724]">Năng lực sản xuất:</span> {(org.capabilities || []).join(' · ')}</p>
          </div>
          <div className="pt-2">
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
