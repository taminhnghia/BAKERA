import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Clock, Eye, Heart, Minus, Plus, ShoppingBag, SlidersHorizontal, X } from 'lucide-react';
import { SafeImage } from './SafeImage.tsx';
import { useApp } from '../context/AppContext.tsx';
import { formatVnd } from '../domain/i18n.ts';

export interface ProductCardV2Item {
  id: number;
  organizationId: number;
  slug: string;
  name: string;
  nameEn?: string;
  category: string;
  priceVnd: number;
  rescuePriceVnd?: number | null;
  unit: string;
  bakeryName: string;
  bakeryCity?: string;
  rating?: number;
  stockQty: number;
  imageUrl: string;
  gallery?: string[];
  sameDayEligible?: boolean;
  prepTimeMinutes?: number;
  requiresConfig?: boolean;
  variants?: Array<{ label: string; priceDeltaVnd: number }>;
  isDemoFallback?: boolean;
  description?: string;
}

interface ProductCardV2Props {
  item: ProductCardV2Item;
  checkoutDisabled?: boolean;
  isRescueView?: boolean;
  priorityImage?: boolean;
}

const QUICK_ACCESSORIES = [
  { id: 'candles', label: 'Bộ nến sinh nhật ánh vàng', priceVnd: 18000 },
  { id: 'topper', label: 'Topper Happy Birthday', priceVnd: 25000 },
  { id: 'card', label: 'Thiệp viết tay cao cấp', priceVnd: 15000 },
];

/**
 * BAKERA Product Card V3 (exported as both ProductCardV2 and ProductCardV3):
 * - Flat luxury rounded-2xl (16px) surface
 * - Secondary image hover transition on desktop + quick image toggle dots
 * - Smart Quick Add: opens Quick Configuration Sheet if product requires variant setup
 * - Interactive Quick View with real variant selector, quantity stepper, accessories & live price
 * - Zero fake reviews or fabricated "sold count" metrics
 */
export const ProductCardV2: React.FC<ProductCardV2Props> = ({
  item,
  checkoutDisabled = false,
  isRescueView = false,
  priorityImage = false,
}) => {
  const { locale, addToCart, isFavorite, toggleFavorite } = useApp();
  const [quickViewOpen, setQuickViewOpen] = useState(false);
  const [activeImgIdx, setActiveImgIdx] = useState(0);
  const [variantIdx, setVariantIdx] = useState(0);
  const [qty, setQty] = useState(1);
  const [selectedAcc, setSelectedAcc] = useState<string[]>([]);
  const [note, setNote] = useState('');

  const displayName = locale === 'en' && item.nameEn ? item.nameEn : item.name;
  const baseDisplayPrice = isRescueView && item.rescuePriceVnd ? item.rescuePriceVnd : item.priceVnd;
  const hasRealDiscount = Boolean(isRescueView && item.rescuePriceVnd && item.rescuePriceVnd < item.priceVnd);
  const saved = isFavorite(item.slug);

  const images = useMemo(() => {
    const list = item.gallery && item.gallery.length > 0 ? item.gallery : [item.imageUrl];
    return Array.from(new Set(list));
  }, [item.gallery, item.imageUrl]);

  const variants = useMemo(() => {
    if (item.variants && item.variants.length > 0) return item.variants;
    return [{ label: `Tiêu chuẩn (${item.unit})`, priceDeltaVnd: 0 }];
  }, [item.variants, item.unit]);

  const currentVariant = variants[variantIdx] || variants[0];
  const accessoriesTotal = useMemo(
    () => QUICK_ACCESSORIES.filter((a) => selectedAcc.includes(a.id)).reduce((s, a) => s + a.priceVnd, 0),
    [selectedAcc],
  );
  const computedUnitPrice = baseDisplayPrice + (isRescueView ? 0 : currentVariant.priceDeltaVnd);
  const computedTotal = computedUnitPrice * qty + accessoriesTotal;

  const secondaryHoverImg = images.length > 1 ? images[1] : null;
  const needsConfigSheet = Boolean(item.requiresConfig && !isRescueView);

  const handleQuickAddClick = () => {
    if (checkoutDisabled || item.stockQty <= 0) return;
    if (needsConfigSheet) {
      setQuickViewOpen(true);
      return;
    }
    addToCart({
      productId: item.id,
      organizationId: item.organizationId,
      name: displayName,
      bakeryName: item.bakeryName,
      variantSummary: isRescueView ? 'Giải cứu cuối ngày' : currentVariant.label,
      unitPriceVnd: baseDisplayPrice,
      imageUrl: item.imageUrl,
      isRescue: isRescueView,
    });
  };

  const handleConfiguredAdd = () => {
    if (checkoutDisabled || item.stockQty <= 0) return;
    const accNames = QUICK_ACCESSORIES.filter((a) => selectedAcc.includes(a.id)).map((a) => a.label);
    const parts = [isRescueView ? 'Giải cứu cuối ngày' : currentVariant.label];
    if (note.trim()) parts.push(`Lời chúc: ${note.trim()}`);
    if (accNames.length) parts.push(`Kèm: ${accNames.join(', ')}`);

    addToCart(
      {
        productId: item.id,
        organizationId: item.organizationId,
        name: displayName,
        bakeryName: item.bakeryName,
        variantSummary: parts.join(' · '),
        unitPriceVnd: computedUnitPrice,
        imageUrl: images[0],
        isRescue: isRescueView,
      },
      qty,
    );
    if (accNames.length > 0) {
      QUICK_ACCESSORIES.filter((a) => selectedAcc.includes(a.id)).forEach((acc, i) => {
        addToCart(
          {
            productId: 900000 + i + 1,
            organizationId: item.organizationId,
            name: acc.label,
            bakeryName: item.bakeryName,
            variantSummary: `Phụ kiện kèm theo ${displayName.slice(0, 24)}`,
            unitPriceVnd: acc.priceVnd,
            imageUrl: '/images/party-accessories.jpg',
          },
          1,
        );
      });
    }
    setQuickViewOpen(false);
    setQty(1);
    setSelectedAcc([]);
    setNote('');
  };

  const toggleAccessory = (id: string) => {
    setSelectedAcc((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  const prepLabel =
    item.prepTimeMinutes && item.prepTimeMinutes >= 120
      ? `Chuẩn bị ${Math.round(item.prepTimeMinutes / 60)}g`
      : item.sameDayEligible
        ? 'Giao nhanh'
        : 'Sẵn hàng';

  return (
    <>
      <article className="group flex flex-col bk-surface-card overflow-hidden bg-[#FFFDF8]">
        <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#F5EDE1]">
          <Link to={`/products/${item.slug}`} className="block w-full h-full">
            <SafeImage
              src={images[activeImgIdx] || item.imageUrl}
              alt={displayName}
              priority={priorityImage}
              className="w-full h-full object-cover transition-all duration-300 ease-out group-hover:scale-[1.03]"
            />
            {secondaryHoverImg && activeImgIdx === 0 && (
              <SafeImage
                src={secondaryHoverImg}
                alt={`${displayName} góc nhìn phụ`}
                className="hidden sm:block absolute inset-0 w-full h-full object-cover opacity-0 group-hover:opacity-100 transition-opacity duration-300"
              />
            )}
          </Link>

          <div className="absolute top-2 right-2 flex flex-col gap-1.5 z-10">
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
                  priceVnd: baseDisplayPrice,
                  unit: item.unit,
                  imageUrl: item.imageUrl,
                  bakeryCity: item.bakeryCity,
                })
              }
              aria-label="Lưu yêu thích"
              className="w-8 h-8 rounded-full bg-[#FFFDF8]/95 text-[#543724] flex items-center justify-center border border-[#543724]/10 hover:border-[#B88635] cursor-pointer transition-transform active:scale-90"
            >
              <Heart className={`w-3.5 h-3.5 ${saved ? 'fill-[#B88635] text-[#B88635]' : ''}`} />
            </button>
            <button
              type="button"
              onClick={() => setQuickViewOpen(true)}
              aria-label="Xem nhanh"
              className="w-8 h-8 rounded-full bg-[#FFFDF8]/95 text-[#543724] flex items-center justify-center border border-[#543724]/10 hover:border-[#B88635] cursor-pointer sm:opacity-0 sm:group-hover:opacity-100 transition-opacity"
            >
              <Eye className="w-3.5 h-3.5" />
            </button>
          </div>

          {images.length > 1 && (
            <div className="absolute bottom-2 inset-x-0 flex justify-center gap-1.5 z-10">
              {images.slice(0, 4).map((_, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    setActiveImgIdx(idx);
                  }}
                  aria-label={`Xem ảnh ${idx + 1}`}
                  className={`h-1.5 rounded-full transition-all cursor-pointer ${
                    idx === activeImgIdx ? 'w-4 bg-[#FFFDF8]' : 'w-1.5 bg-[#FFFDF8]/55'
                  }`}
                />
              ))}
            </div>
          )}
        </div>

        <div className="p-3 sm:p-3.5 flex-1 flex flex-col justify-between gap-2.5">
          <div className="space-y-1 min-w-0">
            <p className="text-[11px] text-[#543724]/60 truncate flex items-center gap-1">
              <span className="truncate">{item.bakeryName}</span>
            </p>
            <Link
              to={`/products/${item.slug}`}
              className="block text-[13px] sm:text-sm font-semibold text-[#2A1C12] hover:text-[#B88635] leading-snug line-clamp-2 min-h-[2.4em]"
            >
              {displayName}
            </Link>
            <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[10px] sm:text-[11px] text-[#543724]/65">
              <span className="inline-flex items-center gap-0.5">
                <Clock className="w-3 h-3 text-[#B88635]" /> {prepLabel}
              </span>
              <span>· {item.stockQty > 0 ? `Còn ${item.stockQty}` : 'Tạm hết'}</span>
            </div>
            {hasRealDiscount && (
              <p className="text-[11px] font-medium text-[#35483D]">Ưu đãi bánh tươi trong ngày</p>
            )}
          </div>

          <div className="flex items-end justify-between gap-2 pt-2 border-t border-[#543724]/8">
            <div className="min-w-0">
              <span className="font-mono text-[13px] sm:text-sm font-semibold text-[#543724] tabular-nums block truncate">
                {formatVnd(baseDisplayPrice, locale)}
              </span>
              {hasRealDiscount && (
                <span className="font-mono text-[10px] text-[#543724]/45 line-through tabular-nums block">
                  {formatVnd(item.priceVnd, locale)}
                </span>
              )}
            </div>

            <button
              type="button"
              disabled={checkoutDisabled || item.stockQty <= 0}
              onClick={handleQuickAddClick}
              aria-label={needsConfigSheet ? `Tùy chọn ${displayName}` : `Thêm ${displayName} vào giỏ hàng`}
              className="inline-flex items-center justify-center gap-1 min-h-[36px] px-2.5 sm:px-3 rounded-full bg-[#F5EDE1] text-[#543724] text-xs font-semibold hover:bg-[#543724] hover:text-[#FFFDF8] disabled:opacity-45 active:scale-95 transition-all cursor-pointer shrink-0"
            >
              {needsConfigSheet ? <SlidersHorizontal className="w-3.5 h-3.5" /> : <Plus className="w-3.5 h-3.5" />}
              <span className="hidden sm:inline">
                {item.stockQty <= 0 ? 'Hết hàng' : checkoutDisabled ? 'Tạm khóa' : needsConfigSheet ? 'Chọn' : 'Thêm'}
              </span>
            </button>
          </div>
        </div>
      </article>

      {/* Interactive Quick View / Quick Configuration Sheet */}
      {quickViewOpen && (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/45 p-0 sm:p-4"
          role="dialog"
          aria-modal="true"
          aria-label={displayName}
          onClick={() => setQuickViewOpen(false)}
        >
          <div
            className="w-full sm:max-w-lg max-h-[90vh] overflow-y-auto rounded-t-3xl sm:rounded-3xl bg-[#FFFDF8] bakera-sheet-in pb-safe"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="w-10 h-1 rounded-full bg-[#543724]/20 mx-auto mt-2.5 sm:hidden" />
            <div className="relative aspect-[16/9] bg-[#F5EDE1]">
              <SafeImage
                src={images[activeImgIdx] || item.imageUrl}
                alt={displayName}
                className="w-full h-full object-cover"
              />
              <button
                type="button"
                onClick={() => setQuickViewOpen(false)}
                aria-label="Đóng xem nhanh"
                className="absolute top-3 right-3 w-9 h-9 rounded-full bg-[#FFFDF8]/95 text-[#2A1C12] flex items-center justify-center border border-[#543724]/15 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
              {images.length > 1 && (
                <div className="absolute bottom-2 left-3 flex gap-1.5">
                  {images.map((imgUrl, idx) => (
                    <button
                      key={imgUrl + idx}
                      type="button"
                      onClick={() => setActiveImgIdx(idx)}
                      className={`w-10 h-10 rounded-lg overflow-hidden border-2 cursor-pointer ${
                        idx === activeImgIdx ? 'border-[#FFFDF8]' : 'border-transparent opacity-70'
                      }`}
                    >
                      <SafeImage src={imgUrl} alt="" className="w-full h-full object-cover" />
                    </button>
                  ))}
                </div>
              )}
            </div>

            <div className="p-5 space-y-4">
              <div className="space-y-1">
                <p className="text-xs text-[#543724]/65">
                  {item.category} · {item.bakeryName}
                  {item.bakeryCity ? ` · ${item.bakeryCity}` : ''}
                </p>
                <h3 className="font-editorial text-xl font-semibold text-[#2A1C12]">{displayName}</h3>
                <p className="font-mono text-lg font-semibold text-[#543724] tabular-nums">
                  {formatVnd(computedTotal, locale)}{' '}
                  <span className="text-xs font-normal text-[#543724]/60">
                    ({qty} {item.unit})
                  </span>
                </p>
              </div>

              {/* Variants */}
              {variants.length > 0 && !isRescueView && (
                <div className="space-y-2">
                  <p className="text-xs font-semibold text-[#543724]">Chọn phiên bản / kích thước</p>
                  <div className="flex flex-wrap gap-2">
                    {variants.map((v, idx) => (
                      <button
                        key={v.label}
                        type="button"
                        onClick={() => setVariantIdx(idx)}
                        className={`px-3 py-1.5 rounded-full text-xs border transition-colors cursor-pointer ${
                          idx === variantIdx
                            ? 'bg-[#543724] text-[#FFFDF8] border-[#543724]'
                            : 'bg-white text-[#543724] border-[#543724]/20 hover:border-[#B88635]'
                        }`}
                      >
                        {v.label}
                        {v.priceDeltaVnd > 0 ? ` (+${formatVnd(v.priceDeltaVnd, locale)})` : ''}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Optional message for cakes */}
              {needsConfigSheet && (
                <label className="block space-y-1 text-xs">
                  <span className="font-semibold text-[#543724]">Lời chúc viết trên bánh (tùy chọn)</span>
                  <input
                    value={note}
                    onChange={(e) => setNote(e.target.value)}
                    placeholder="Ví dụ: Chúc mừng sinh nhật..."
                    maxLength={60}
                    className="w-full px-3 py-2 rounded-xl border border-[#543724]/20 bg-white text-xs"
                  />
                </label>
              )}

              {/* Optional accessories */}
              <div className="space-y-2">
                <p className="text-xs font-semibold text-[#543724]">Phụ kiện gợi ý (chọn thêm thủ công)</p>
                <div className="space-y-1.5">
                  {QUICK_ACCESSORIES.map((acc) => {
                    const checked = selectedAcc.includes(acc.id);
                    return (
                      <label
                        key={acc.id}
                        className={`flex items-center justify-between px-3 py-2 rounded-xl border text-xs cursor-pointer ${
                          checked ? 'border-[#B88635] bg-[#F5EDE1]/60' : 'border-[#543724]/12 bg-white'
                        }`}
                      >
                        <span className="flex items-center gap-2">
                          <input
                            type="checkbox"
                            checked={checked}
                            onChange={() => toggleAccessory(acc.id)}
                            className="accent-[#B88635]"
                          />
                          {acc.label}
                        </span>
                        <span className="font-mono text-[#543724]">+{formatVnd(acc.priceVnd, locale)}</span>
                      </label>
                    );
                  })}
                </div>
              </div>

              {/* Quantity & CTAs */}
              <div className="flex items-center justify-between pt-2 border-t border-[#543724]/10">
                <span className="text-xs font-semibold text-[#543724]">Số lượng</span>
                <div className="inline-flex items-center gap-2 border border-[#543724]/20 rounded-full px-2 py-1 bg-white">
                  <button
                    type="button"
                    onClick={() => setQty((q) => Math.max(1, q - 1))}
                    aria-label="Giảm số lượng"
                    className="p-1 text-[#543724] cursor-pointer"
                  >
                    <Minus className="w-3.5 h-3.5" />
                  </button>
                  <span className="font-mono text-xs w-6 text-center">{qty}</span>
                  <button
                    type="button"
                    onClick={() => setQty((q) => Math.min(Math.max(1, item.stockQty), q + 1))}
                    aria-label="Tăng số lượng"
                    className="p-1 text-[#543724] cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2.5 pt-1">
                <Link
                  to={`/products/${item.slug}`}
                  onClick={() => setQuickViewOpen(false)}
                  className="inline-flex items-center justify-center py-3 px-4 rounded-full border border-[#543724]/20 text-xs sm:text-sm font-semibold text-[#543724] hover:bg-[#F5EDE1] transition-colors"
                >
                  Chi tiết 360°
                </Link>
                <button
                  type="button"
                  disabled={checkoutDisabled || item.stockQty <= 0}
                  onClick={handleConfiguredAdd}
                  className="inline-flex items-center justify-center gap-1.5 py-3 px-4 rounded-full bg-[#543724] text-[#FFFDF8] text-xs sm:text-sm font-semibold hover:bg-[#3E281A] disabled:opacity-45 cursor-pointer transition-colors"
                >
                  <ShoppingBag className="w-4 h-4" /> Thêm vào giỏ
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export const ProductCardV3 = ProductCardV2;
