import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Heart,
  Trash2,
  Shield,
  Store,
  Clock,
  CalendarHeart,
  Award,
  Plus,
  Bell,
  Copy,
  Sparkles,
} from 'lucide-react';
import { SafeImage } from '../components/SafeImage.tsx';
import { SeoHead } from '../components/SeoHead.tsx';
import { useApp } from '../context/AppContext.tsx';
import { formatVnd } from '../domain/i18n.ts';
import {
  appendLoyaltyEntry,
  computeLoyaltyBalance,
  daysUntilDate,
  EVENT_TYPE_META,
  getInitialDemoLoyaltyLedger,
  resolveLoyaltyTier,
  type CelebrationDateItem,
  type CelebrationEventType,
  type LoyaltyLedgerEntry,
} from '../domain/retention.ts';

const CAL_KEY = 'bakera_celebration_calendar';
const LOY_KEY = 'bakera_demo_loyalty_ledger';
const PREF_KEY = 'bakera_taste_preferences';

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
    showToast,
  } = useApp();

  // Celebration Calendar (explicit opt-in reminders)
  const [dates, setDates] = useState<CelebrationDateItem[]>(() => {
    try {
      const raw = localStorage.getItem(CAL_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  });
  const [newTitle, setNewTitle] = useState('');
  const [newDate, setNewDate] = useState('2027-01-15');
  const [newType, setNewType] = useState<CelebrationEventType>('birthday');
  const [newGuests, setNewGuests] = useState(10);
  const [newReminderOptIn, setNewReminderOptIn] = useState(false);

  // Loyalty Ledger (Demo values, anti-fraud idempotency)
  const [ledger, setLedger] = useState<LoyaltyLedgerEntry[]>(() => {
    try {
      const raw = localStorage.getItem(LOY_KEY);
      return raw ? JSON.parse(raw) : getInitialDemoLoyaltyLedger();
    } catch {
      return getInitialDemoLoyaltyLedger();
    }
  });

  // Taste / Budget Preferences
  const [tastePrefs, setTastePrefs] = useState<string[]>(() => {
    try {
      const raw = localStorage.getItem(PREF_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    try { localStorage.setItem(CAL_KEY, JSON.stringify(dates)); } catch { /* ignore */ }
  }, [dates]);

  useEffect(() => {
    try { localStorage.setItem(LOY_KEY, JSON.stringify(ledger)); } catch { /* ignore */ }
  }, [ledger]);

  useEffect(() => {
    try { localStorage.setItem(PREF_KEY, JSON.stringify(tastePrefs)); } catch { /* ignore */ }
  }, [tastePrefs]);

  const balance = computeLoyaltyBalance(ledger);
  const tierInfo = resolveLoyaltyTier(balance);

  const handleAddDate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim() || !newDate) return;
    const item: CelebrationDateItem = {
      id: `cal-${Date.now().toString(36)}`,
      title: newTitle.trim(),
      date: newDate,
      eventType: newType,
      occasionSlug: EVENT_TYPE_META[newType].occasionSlug,
      guestsEstimate: Math.max(1, Number(newGuests) || 10),
      reminderOptIn: newReminderOptIn,
      createdAt: new Date().toISOString(),
    };
    setDates((prev) => [item, ...prev].sort((a, b) => a.date.localeCompare(b.date)));
    setNewTitle('');
    setNewReminderOptIn(false);
    showToast('Đã lưu ngày quan trọng vào Lịch Kỷ Niệm (cục bộ).', 'success');
  };

  const handleSimulateBonus = () => {
    const res = appendLoyaltyEntry(ledger, {
      idempotencyKey: `demo-checkin-${new Date().toISOString().slice(0, 10)}`,
      type: 'bonus',
      pointsDelta: 25,
      reasonVi: 'Điểm danh trải nghiệm hôm nay (Mô phỏng demo)',
      isDemoValue: true,
    });
    if (!res.ok) {
      showToast(res.errorVi || 'Không thể cộng điểm.', 'info');
      return;
    }
    setLedger(res.entries);
    showToast('Đã cộng +25 điểm mô phỏng demo (chống trùng theo ngày).', 'success');
  };

  const toggleTaste = (label: string) => {
    setTastePrefs((prev) =>
      prev.includes(label) ? prev.filter((x) => x !== label) : [...prev, label],
    );
  };

  return (
    <div className="max-w-[1200px] mx-auto px-4 sm:px-6 py-8 space-y-12 pb-24">
      <SeoHead
        title="Yêu thích, Lịch Kỷ Niệm & Điểm thưởng — BAKERA"
        description="Quản lý sản phẩm yêu thích, tiệm bánh đang theo dõi, lịch dịp quan trọng và sổ điểm thưởng trải nghiệm."
        noIndex
      />

      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-[#543724]/12 pb-6">
        <div>
          <h1 className="font-editorial text-3xl font-semibold text-[#543724]">
            Yêu thích, Lịch Kỷ Niệm & Điểm thưởng
          </h1>
          <p className="text-sm text-[#543724]/70 mt-1">
            Sản phẩm đã lưu, tiệm đang theo dõi, nhắc lịch dịp quan trọng và sổ điểm thành viên (lưu cục bộ trên trình duyệt)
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
          Cho phép gợi ý cá nhân hóa
        </label>
      </div>

      {/* Loyalty Ledger (Demo clearly labeled) */}
      <section className="rounded-2xl border border-[#D4A657]/50 bg-gradient-to-br from-[#2A1C12] to-[#3F281A] text-[#FFF6E5] p-6 sm:p-8 space-y-5">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="space-y-1">
            <p className="text-[11px] font-semibold uppercase tracking-widest text-[#EBD29B] inline-flex items-center gap-1.5">
              <Award className="w-4 h-4" /> BAKERA LOYALTY LEDGER · GIÁ TRỊ MÔ PHỎNG DEMO
            </p>
            <h2 className="font-editorial text-3xl font-semibold">
              {balance.toLocaleString('vi-VN')} điểm · {tierInfo.labelVi}
            </h2>
            <p className="text-xs text-[#F5EDE1]/80">{tierInfo.perkSummaryVi}</p>
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={handleSimulateBonus}
              className="px-3.5 py-2 rounded-lg bg-[#D4A657] text-[#2A1C12] text-xs font-semibold cursor-pointer hover:bg-[#EBD29B]"
            >
              +25 điểm trải nghiệm
            </button>
            <button
              type="button"
              onClick={() => {
                navigator.clipboard?.writeText('BAKERA-FRIEND-DEMO');
                showToast('Đã sao chép mã giới thiệu demo.', 'success');
              }}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-[#EBD29B]/40 text-xs text-[#FFF6E5] cursor-pointer"
            >
              <Copy className="w-3.5 h-3.5" /> Mã giới thiệu
            </button>
          </div>
        </div>

        <p className="text-[11px] text-[#F5EDE1]/70">
          Lưu ý minh bạch: Số dư điểm được tính trực tiếp từ sổ cái giao dịch chống trùng lặp (`idempotencyKey`) và chỉ dùng để kiểm thử trải nghiệm demo — chưa có giá trị quy đổi tiền thật.
        </p>

        <div className="overflow-x-auto border border-[#EBD29B]/20 rounded-xl bg-black/20">
          <table className="w-full text-xs text-left">
            <thead className="text-[#EBD29B] border-b border-[#EBD29B]/15">
              <tr>
                <th className="py-2.5 px-4">Nội dung</th>
                <th className="py-2.5 px-4">Loại</th>
                <th className="py-2.5 px-4 text-right">Điểm</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EBD29B]/10">
              {ledger.slice(0, 6).map((entry) => (
                <tr key={entry.id}>
                  <td className="py-2 px-4 text-[#FFF6E5]">{entry.reasonVi}</td>
                  <td className="py-2 px-4 font-mono text-[11px] text-[#F5EDE1]/70">{entry.type}</td>
                  <td className="py-2 px-4 text-right font-mono font-semibold text-[#EBD29B]">
                    {entry.pointsDelta > 0 ? `+${entry.pointsDelta}` : entry.pointsDelta}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Celebration Calendar (Opt-in Reminders) */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-editorial text-2xl font-semibold text-[#543724] flex items-center gap-2">
            <CalendarHeart className="w-5 h-5 text-[#B88635]" /> Lịch Kỷ Niệm & Nhắc đặt bánh
          </h2>
          <Link to="/moments" className="text-xs font-semibold text-[#543724] underline">
            Khám phá 20 dịp đặc biệt →
          </Link>
        </div>

        <form onSubmit={handleAddDate} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3 p-4 rounded-xl bg-[#FFFDF8] border border-[#543724]/15 items-end">
          <label className="lg:col-span-2 text-xs space-y-1">
            <span className="font-medium text-[#543724]">Tên dịp quan trọng</span>
            <input
              type="text"
              required
              value={newTitle}
              onChange={(e) => setNewTitle(e.target.value)}
              placeholder="VD: Sinh nhật mẹ, Kỷ niệm 3 năm..."
              className="w-full px-3 py-2 rounded-lg border border-[#543724]/20 bg-white text-xs"
            />
          </label>
          <label className="text-xs space-y-1">
            <span className="font-medium text-[#543724]">Ngày</span>
            <input
              type="date"
              required
              value={newDate}
              onChange={(e) => setNewDate(e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-[#543724]/20 bg-white text-xs"
            />
          </label>
          <label className="text-xs space-y-1">
            <span className="font-medium text-[#543724]">Loại dịp</span>
            <select
              value={newType}
              onChange={(e) => setNewType(e.target.value as CelebrationEventType)}
              className="w-full px-3 py-2 rounded-lg border border-[#543724]/20 bg-white text-xs"
            >
              {Object.entries(EVENT_TYPE_META).map(([k, v]) => (
                <option key={k} value={k}>{v.labelVi}</option>
              ))}
            </select>
          </label>
          <label className="text-xs space-y-1">
            <span className="font-medium text-[#543724]">Số khách dự kiến</span>
            <input
              type="number"
              min={1}
              max={500}
              value={newGuests}
              onChange={(e) => setNewGuests(Number(e.target.value) || 10)}
              className="w-full px-3 py-2 rounded-lg border border-[#543724]/20 bg-white text-xs font-mono"
            />
          </label>
          <button
            type="submit"
            className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-lg bg-[#543724] text-[#FFFDF8] text-xs font-semibold cursor-pointer h-[34px]"
          >
            <Plus className="w-3.5 h-3.5" /> Lưu ngày
          </button>
          <label className="sm:col-span-2 lg:col-span-6 inline-flex items-center gap-2 text-xs text-[#543724]/80 cursor-pointer pt-1">
            <input
              type="checkbox"
              checked={newReminderOptIn}
              onChange={(e) => setNewReminderOptIn(e.target.checked)}
              className="accent-[#35483D]"
            />
            <Bell className="w-3.5 h-3.5 text-[#35483D]" />
            Tôi chủ động đồng ý lưu tùy chọn nhận nhắc nhở đặt bánh trước 5 ngày (chỉ gửi khi bật dịch vụ thông báo).
          </label>
        </form>

        {dates.length > 0 && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {dates.map((item) => {
              const days = daysUntilDate(item.date);
              return (
                <div key={item.id} className="rounded-xl border border-[#543724]/12 bg-white p-4 space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="text-[11px] font-semibold text-[#B88635]">
                        {EVENT_TYPE_META[item.eventType].labelVi} · {item.date}
                      </p>
                      <p className="text-sm font-semibold text-[#2A1C12]">{item.title}</p>
                      <p className="text-xs text-[#543724]/70">
                        {days >= 0 ? `Còn ${days} ngày` : `Đã qua ${Math.abs(days)} ngày`} · {item.guestsEstimate} khách
                        {item.reminderOptIn ? ' · Đã bật nhắc' : ' · Không nhắc'}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setDates((prev) => prev.filter((x) => x.id !== item.id))}
                      className="p-1.5 rounded text-[#8B261D] hover:bg-[#8B261D]/10 cursor-pointer"
                      aria-label="Xóa ngày kỷ niệm"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                  <div className="flex flex-wrap gap-2 text-[11px] pt-2 border-t border-[#543724]/10">
                    <Link to={`/moments/${item.occasionSlug}`} className="font-semibold underline text-[#543724]">
                      Xem gợi ý bánh
                    </Link>
                    <Link to="/cake-studio" className="underline text-[#543724]/80">
                      Thiết kế 3D
                    </Link>
                    <Link to="/party-planner" className="underline text-[#543724]/80">
                      Lập tiệc
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Taste & Preference Tags */}
      <section className="space-y-3">
        <h2 className="text-sm font-semibold text-[#543724] inline-flex items-center gap-1.5">
          <Sparkles className="w-4 h-4 text-[#B88635]" /> Sở thích hương vị & ngân sách ưu tiên
        </h2>
        <div className="flex flex-wrap gap-2">
          {['Ít ngọt', 'Socola 70%', 'Matcha Uji', 'Trái cây Đà Lạt', 'Sourdough', 'Thuần chay / Keto', 'Dưới 100k', 'Hộp quà sang trọng'].map((tag) => {
            const active = tastePrefs.includes(tag);
            return (
              <button
                key={tag}
                type="button"
                onClick={() => toggleTaste(tag)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium cursor-pointer border transition-colors ${
                  active ? 'bg-[#543724] text-[#FFFDF8] border-[#543724]' : 'bg-white text-[#543724] border-[#543724]/20'
                }`}
              >
                {tag}
              </button>
            );
          })}
        </div>
      </section>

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
