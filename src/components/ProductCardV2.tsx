import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Eye, Heart, Plus, ShoppingBag, X } from 'lucide-react';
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
  sameDayEligible?: boolean;
  isDemoFallback?: boolean;
  description?: string;
}

interface ProductCardV2Props {
  item: ProductCardV2Item;
  checkoutDisabled?: boolean;
  isRescueView?: boolean;
  priorityImage?: boolean;
}

/**
 * Standardized BAKERA Smart Product Card V2:
 * - Flat luxury rounded-2xl (16px) surface
 * - Uniform 4:3 image ratio with lazy/async decoding
 * - Mobile-first 2-column ergonomics, touch-safe buttons
 * - Built-in Quick View sheet & Quick Add action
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

  const displayName = locale === 'en' && item.nameEn ? item.nameEn : item.name;
  const displayPrice = isRescueView && item.rescuePriceVnd ? item.rescuePriceVnd : item.priceVnd;
  const hasRealDiscount = Boolean(isRescueView && item.rescuePriceVnd && item.rescuePriceVnd < item.priceVnd);
  const saved = isFavorite(item.slug);

  const handleQuickAdd = () => {
    if (checkoutDisabled || item.stockQty <= 0) return;
    addToCart({
      productId: item.id,
      organizationId: item.organizationId,
      name: displayName,
      bakeryName: item.bakeryName,
      variantSummary: isRescueView ? 'Giải cứu cuối ngày' : `Tiêu chuẩn (${item.unit})`,
      unitPriceVnd: displayPrice,
      imageUrl: item.imageUrl,
      isRescue: isRescueView,
    });
  };

  return (
    <>
      <article className="group flex flex-col bk-surface-card overflow-hidden bg-[#FFFDF8]">
        <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#F5EDE1]">
          <Link to={`/products/${item.slug}`} className="block w-full h-full">
            <SafeImage
              src={item.imageUrl}
              alt={displayName}
              priority={priorityImage}
              className="w-full h-full object-cover transition-transform duration-300 ease-out group-hover:scale-[1.03]"
            />
          </Link>

          <div className="absolute top-2 right-2 flex flex-col gap-1.5">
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
              className="w-8 h-8 rounded-full bg-[#FFFDF8]/95 text-[#543724] flex items-center justify-center border border-[#543724]/10 hover:border-[#B88635] cursor-pointer transition-colors"
            >
              <Heart className={`w-3.5 h-3.5 ${saved ? 'fill-[#B88635] text-[#B88635]' : ''}`} />
            </button>
            <button
              type="button"
              onClick={() => setQuickViewOpen(true)}
              aria-label="Xem nhanh"
              className="hidden sm:flex w-8 h-8 rounded-full bg-[#FFFDF8]/95 text-[#543724] items-center justify-center border border-[#543724]/10 hover:border-[#B88635] cursor-pointer opacity-0 group-hover:opacity-100 transition-opacity"
            >
              <Eye className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        <div className="p-3 sm:p-3.5 flex-1 flex flex-col justify-between gap-2.5">
          <div className="space-y-1 min-w-0">
            <p className="text-[11px] text-[#543724]/60 truncate">
              {item.bakeryName}
              {item.sameDayEligible ? ' · Giao nhanh' : ''}
            </p>
            <Link
              to={`/products/${item.slug}`}
              className="block text-[13px] sm:text-sm font-semibold text-[#2A1C12] hover:text-[#B88635] leading-snug line-clamp-2 min-h-[2.4em]"
            >
              {displayName}
            </Link>
            {hasRealDiscount && (
              <p className="text-[11px] font-medium text-[#35483D]">
                Ưu đãi bánh tươi trong ngày
              </p>
            )}
          </div>

          <div className="flex items-end justify-between gap-2 pt-2 border-t border-[#543724]/8">
            <div className="min-w-0">
              <span className="font-mono text-[13px] sm:text-sm font-semibold text-[#543724] tabular-nums block truncate">
                {formatVnd(displayPrice, locale)}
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
              onClick={handleQuickAdd}
              aria-label={`Thêm ${displayName} vào giỏ hàng`}
              className="inline-flex items-center justify-center gap-1 min-h-[36px] px-2.5 sm:px-3 rounded-full bg-[#F5EDE1] text-[#543724] text-xs font-semibold hover:bg-[#543724] hover:text-[#FFFDF8] disabled:opacity-45 active:scale-95 transition-all cursor-pointer shrink-0"
            >
              <Plus className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">{checkoutDisabled ? 'Xem' : 'Thêm'}</span>
            </button>
          </div>
        </div>
      </article>

      {/* Quick View Modal (Desktop) / Bottom Sheet (Mobile) */}
      {quickViewOpen && (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/45 p-0 sm:p-4"
          role="dialog"
          aria-modal="true"
          aria-label={displayName}
          onClick={() => setQuickViewOpen(false)}
        >
          <div
            className="w-full sm:max-w-lg rounded-t-3xl sm:rounded-3xl bg-[#FFFDF8] overflow-hidden bakera-sheet-in pb-safe"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="w-10 h-1 rounded-full bg-[#543724]/20 mx-auto mt-2.5 sm:hidden" />
            <div className="relative aspect-[16/10] bg-[#F5EDE1]">
              <SafeImage src={item.imageUrl} alt={displayName} className="w-full h-full object-cover" />
              <button
                type="button"
                onClick={() => setQuickViewOpen(false)}
                aria-label="Đóng xem nhanh"
                className="absolute top-3 right-3 w-9 h-9 rounded-full bg-[#FFFDF8]/95 text-[#2A1C12] flex items-center justify-center border border-[#543724]/15 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-5 space-y-4">
              <div className="space-y-1">
                <p className="text-xs text-[#543724]/65">
                  {item.category} · {item.bakeryName}
                  {item.bakeryCity ? ` · ${item.bakeryCity}` : ''}
                </p>
                <h3 className="font-editorial text-xl font-semibold text-[#2A1C12]">{displayName}</h3>
                <p className="font-mono text-lg font-semibold text-[#543724] tabular-nums">
                  {formatVnd(displayPrice, locale)} / {item.unit}
                </p>
              </div>
              {item.description && (
                <p className="text-xs sm:text-sm text-[#543724]/75 line-clamp-3 leading-relaxed">
                  {item.description}
                </p>
              )}
              <div className="grid grid-cols-2 gap-2.5 pt-1">
                <Link
                  to={`/products/${item.slug}`}
                  onClick={() => setQuickViewOpen(false)}
                  className="inline-flex items-center justify-center py-3 px-4 rounded-full border border-[#543724]/20 text-xs sm:text-sm font-semibold text-[#543724] hover:bg-[#F5EDE1] transition-colors"
                >
                  Xem chi tiết
                </Link>
                <button
                  type="button"
                  disabled={checkoutDisabled || item.stockQty <= 0}
                  onClick={() => {
                    handleQuickAdd();
                    setQuickViewOpen(false);
                  }}
                  className="inline-flex items-center justify-center gap-1.5 py-3 px-4 rounded-full bg-[#543724] text-[#FFFDF8] text-xs sm:text-sm font-semibold hover:bg-[#3E281A] disabled:opacity-45 cursor-pointer transition-colors"
                >
                  <ShoppingBag className="w-4 h-4" /> Thêm giỏ hàng
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
