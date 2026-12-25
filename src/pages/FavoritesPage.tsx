import React from 'react';
import { Link } from 'react-router-dom';
import { Heart, Trash2, Shield, Store, Clock } from 'lucide-react';
import { SafeImage } from '../components/SafeImage.tsx';
import { useApp } from '../context/AppContext.tsx';
import { formatVnd } from '../domain/i18n.ts';

export const FavoritesPage: React.FC = () => {
  const {
    locale,
    favorites,
    toggleFavorite,
    followedBakeries,
    toggleFollowBakery,
    recentlyViewed,
    searchHistory,
    clearSearchHistory,
    personalizationOptIn,
    setPersonalizationOptIn,
    addToCart,
  } = useApp();

  return (
    <div className="max-w-[1200px] mx-auto px-4 sm:px-6 py-8 space-y-10">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-[#543724]/12 pb-6">
        <div>
          <h1 className="font-editorial text-3xl font-semibold text-[#543724]">Yêu thích & Đã xem</h1>
          <p className="text-sm text-[#543724]/70 mt-1">
            Sản phẩm đã lưu, tiệm bánh đang theo dõi và lịch sử khám phá cá nhân
          </p>
        </div>
        <label className="inline-flex items-center gap-2 text-xs text-[#543724] cursor-pointer">
          <Shield className="w-4 h-4 text-[#35483D]" />
          <input
            type="checkbox"
            checked={personalizationOptIn}
            onChange={(e) => setPersonalizationOptIn(e.target.checked)}
            className="accent-[#35483D]"
          />
          Cho phép ghi nhớ lịch sử xem & gợi ý cá nhân
        </label>
      </div>

      {/* Wishlist Products */}
      <section className="space-y-4">
        <h2 className="font-editorial text-2xl font-semibold text-[#543724] flex items-center gap-2">
          <Heart className="w-5 h-5 text-[#B88635]" /> Sản phẩm yêu thích ({favorites.length})
        </h2>
        {favorites.length === 0 ? (
          <div className="p-8 text-center rounded-xl border border-dashed border-[#543724]/20 space-y-3">
            <p className="text-sm text-[#543724]/70">Bạn chưa lưu sản phẩm nào.</p>
            <Link to="/market" className="inline-block px-4 py-2 rounded-lg bg-[#543724] text-[#FFFDF8] text-xs font-medium">
              Khám phá Chợ bánh
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-5">
            {favorites.map((item) => (
              <div key={item.slug} className="rounded-xl border border-[#543724]/12 bg-white overflow-hidden flex flex-col">
                <Link to={`/products/${item.slug}`} className="aspect-[4/3] bg-[#F5EDE1] overflow-hidden">
                  <SafeImage src={item.imageUrl} alt={item.name} className="w-full h-full object-cover" />
                </Link>
                <div className="p-3.5 flex-1 flex flex-col justify-between gap-3">
                  <div>
                    <p className="text-[11px] text-[#543724]/60 truncate">{item.bakeryName}</p>
                    <Link to={`/products/${item.slug}`} className="text-xs sm:text-sm font-semibold text-[#2A1C12] line-clamp-2">
                      {item.name}
                    </Link>
                  </div>
                  <div className="flex items-center justify-between pt-2 border-t border-[#543724]/10 gap-2">
                    <span className="font-mono text-xs font-semibold text-[#543724]">{formatVnd(item.priceVnd, locale)}</span>
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() =>
                          addToCart({
                            productId: item.id,
                            organizationId: item.organizationId,
                            name: item.name,
                            bakeryName: item.bakeryName,
                            variantSummary: `Tiêu chuẩn (${item.unit})`,
                            unitPriceVnd: item.priceVnd,
                            imageUrl: item.imageUrl,
                          })
                        }
                        className="px-2.5 py-1 rounded bg-[#543724] text-white text-[11px] cursor-pointer"
                      >
                        Thêm
                      </button>
                      <button
                        type="button"
                        onClick={() => toggleFavorite(item)}
                        className="p-1.5 rounded text-[#8B261D] hover:bg-[#8B261D]/10 cursor-pointer"
                        aria-label="Xóa khỏi yêu thích"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Followed Bakeries */}
      <section className="space-y-4">
        <h2 className="font-editorial text-2xl font-semibold text-[#543724] flex items-center gap-2">
          <Store className="w-5 h-5 text-[#B88635]" /> Tiệm bánh đang theo dõi ({followedBakeries.length})
        </h2>
        {followedBakeries.length === 0 ? (
          <p className="text-sm text-[#543724]/65">Chưa theo dõi tiệm bánh nào. Xem bản đồ để khám phá tiệm gần bạn.</p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {followedBakeries.map((b) => (
              <div key={b.slug} className="p-4 rounded-xl border border-[#543724]/12 bg-white flex items-center justify-between gap-3">
                <Link to={`/bakeries/${b.slug}`} className="min-w-0">
                  <p className="text-sm font-semibold text-[#2A1C12] truncate">{b.name}</p>
                  <p className="text-xs text-[#543724]/65">{b.city}</p>
                </Link>
                <button
                  type="button"
                  onClick={() => toggleFollowBakery(b)}
                  className="text-xs text-[#8B261D] underline whitespace-nowrap cursor-pointer"
                >
                  Bỏ theo dõi
                </button>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Recently Viewed & Search History */}
      <section className="space-y-4">
        <h2 className="font-editorial text-2xl font-semibold text-[#543724] flex items-center gap-2">
          <Clock className="w-5 h-5 text-[#B88635]" /> Đã xem gần đây ({recentlyViewed.length})
        </h2>
        {recentlyViewed.length > 0 && (
          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-6 gap-4">
            {recentlyViewed.map((item) => (
              <Link key={item.slug} to={`/products/${item.slug}`} className="rounded-xl border border-[#543724]/10 bg-white overflow-hidden">
                <div className="aspect-square bg-[#F5EDE1]">
                  <SafeImage src={item.imageUrl} alt={item.name} className="w-full h-full object-cover" />
                </div>
                <div className="p-2.5">
                  <p className="text-xs font-medium text-[#2A1C12] line-clamp-1">{item.name}</p>
                  <p className="text-[11px] font-mono text-[#543724]">{formatVnd(item.priceVnd, locale)}</p>
                </div>
              </Link>
            ))}
          </div>
        )}
      </section>

      {searchHistory.length > 0 && (
        <section className="space-y-3 pt-4 border-t border-[#543724]/10">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold text-[#543724]">Lịch sử tìm kiếm</h2>
            <button type="button" onClick={clearSearchHistory} className="text-xs text-[#8B261D] underline cursor-pointer">
              Xóa tất cả
            </button>
          </div>
          <div className="flex flex-wrap gap-2">
            {searchHistory.map((q) => (
              <Link key={q} to={`/market?search=${encodeURIComponent(q)}`} className="px-3 py-1.5 rounded-lg bg-[#F5EDE1] text-xs text-[#543724]">
                {q}
              </Link>
            ))}
          </div>
        </section>
      )}
    </div>
  );
};
