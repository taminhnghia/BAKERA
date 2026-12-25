import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { PartyPopper, Users, Save, Send, CheckCircle2 } from 'lucide-react';
import { useApp } from '../context/AppContext.tsx';
import { formatVnd } from '../domain/i18n.ts';
import { trackEvent } from '../lib/analytics.ts';

interface PlannerLine {
  id: string;
  label: string;
  unit: string;
  qty: number;
  unitPriceVnd: number;
  included: boolean;
}

export const PartyPlannerPage: React.FC = () => {
  const { locale, showToast } = useApp();
  const [eventName, setEventName] = useState('Tiệc sinh nhật gia đình');
  const [guests, setGuests] = useState(20);
  const [dietary, setDietary] = useState<'standard' | 'low_sugar' | 'vegan'>('standard');
  const [includeDelivery, setIncludeDelivery] = useState(true);
  const [savedNotice, setSavedNotice] = useState(false);

  const recommended = useMemo<PlannerLine[]>(() => {
    const tierFactor = dietary === 'vegan' ? 1.15 : dietary === 'low_sugar' ? 1.08 : 1;
    const mainCakeQty = Math.max(1, Math.ceil(guests / 18));
    const miniCakeQty = Math.ceil(guests * 0.6);
    const savoryQty = Math.ceil(guests * 0.8);
    const drinkQty = guests;
    const accessoryQty = Math.ceil(guests / 10);
    return [
      { id: 'main', label: dietary === 'vegan' ? 'Bánh kem chính thuần chay' : 'Bánh kem chính thiết kế theo yêu cầu', unit: 'ổ', qty: mainCakeQty, unitPriceVnd: Math.round(580000 * tierFactor), included: true },
      { id: 'mini', label: 'Cupcake / Mousse mini cá nhân', unit: 'phần', qty: miniCakeQty, unitPriceVnd: Math.round(38000 * tierFactor), included: true },
      { id: 'savory', label: 'Bánh mặn / Quiche / Mini croissant', unit: 'phần', qty: savoryQty, unitPriceVnd: 32000, included: true },
      { id: 'drink', label: 'Trà ô long / Cold Brew đóng chai', unit: 'chai', qty: drinkQty, unitPriceVnd: 28000, included: true },
      { id: 'acc', label: 'Bộ phụ kiện (Nến ánh vàng, dao dĩa gỗ, thiệp)', unit: 'bộ 10 khách', qty: accessoryQty, unitPriceVnd: 65000, included: true },
      { id: 'decor', label: 'Trang trí bàn bánh tối giản & khay gỗ', unit: 'gói', qty: 1, unitPriceVnd: 450000, included: guests >= 25 },
    ];
  }, [guests, dietary]);

  const [toggles, setToggles] = useState<Record<string, boolean>>({});
  const lines = recommended.map((l) => ({
    ...l,
    included: toggles[l.id] !== undefined ? toggles[l.id] : l.included,
  }));

  const itemsTotal = lines.filter((l) => l.included).reduce((s, l) => s + l.qty * l.unitPriceVnd, 0);
  const deliveryCost = includeDelivery ? (guests >= 40 ? 180000 : 85000) : 0;
  const grandTotal = itemsTotal + deliveryCost;
  const perGuest = guests > 0 ? Math.round(grandTotal / guests) : 0;

  const handleSavePlan = () => {
    try {
      localStorage.setItem(
        'bakera_saved_party_plan',
        JSON.stringify({ eventName, guests, dietary, grandTotal, lines, savedAt: new Date().toISOString() }),
      );
      setSavedNotice(true);
      showToast('Đã lưu kế hoạch tiệc trên thiết bị của bạn.', 'success');
      trackEvent('quote_request', { source: 'party_planner', guests, totalVnd: grandTotal });
    } catch {
      showToast('Không thể lưu kế hoạch.', 'error');
    }
  };

  return (
    <div className="max-w-[1160px] mx-auto px-4 sm:px-6 py-8 space-y-8">
      <div className="space-y-2">
        <p className="text-xs font-semibold text-[#B88635] flex items-center gap-1.5">
          <PartyPopper className="w-4 h-4" /> BAKERA PARTY PLANNER
        </p>
        <h1 className="font-editorial text-3xl sm:text-4xl font-semibold text-[#2A1C12]">
          Tính toán số lượng bánh & dự trù chi phí tiệc
        </h1>
        <p className="text-sm text-[#543724]/75">
          Nhập số khách và chế độ ăn để nhận gợi ý thực đơn cân bằng giữa bánh chính, bánh ngọt nhỏ, bánh mặn, đồ uống và phụ kiện.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-7 space-y-6">
          <div className="p-5 rounded-2xl border border-[#D4A657]/30 bg-white space-y-4">
            <label className="block space-y-1.5 text-xs">
              <span className="font-semibold text-[#543724]">Tên sự kiện / bữa tiệc</span>
              <input
                value={eventName}
                onChange={(e) => setEventName(e.target.value)}
                className="w-full px-3 py-2.5 text-sm rounded-lg border border-[#543724]/20 bg-[#FFFDF8]"
              />
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
              <label className="space-y-1.5">
                <span className="font-semibold text-[#543724] flex items-center gap-1">
                  <Users className="w-3.5 h-3.5" /> Số lượng khách: {guests} người
                </span>
                <input
                  type="range"
                  min={5}
                  max={200}
                  step={5}
                  value={guests}
                  onChange={(e) => setGuests(Number(e.target.value))}
                  className="w-full accent-[#B88635]"
                />
              </label>
              <label className="space-y-1.5">
                <span className="font-semibold text-[#543724]">Chế độ ăn ưu tiên</span>
                <select
                  value={dietary}
                  onChange={(e) => setDietary(e.target.value as 'standard' | 'low_sugar' | 'vegan')}
                  className="w-full px-3 py-2 rounded-lg border border-[#543724]/20 bg-[#FFFDF8]"
                >
                  <option value="standard">Tiêu chuẩn (Đa dạng hương vị)</option>
                  <option value="low_sugar">Ít ngọt / Healthy</option>
                  <option value="vegan">Thuần chay (Vegan)</option>
                </select>
              </label>
            </div>
            <label className="inline-flex items-center gap-2 text-xs text-[#543724] cursor-pointer">
              <input
                type="checkbox"
                checked={includeDelivery}
                onChange={(e) => setIncludeDelivery(e.target.checked)}
                className="accent-[#B88635]"
              />
              Bao gồm xe giao lạnh giữ phom bánh tận nơi
            </label>
          </div>

          <div className="rounded-2xl border border-[#543724]/12 bg-white overflow-hidden">
            <div className="px-5 py-3.5 bg-[#F5EDE1]/70 text-xs font-semibold text-[#543724]">
              Danh sách hạng mục gợi ý (bật/tắt tùy ý)
            </div>
            <div className="divide-y divide-[#543724]/10">
              {lines.map((line) => (
                <div key={line.id} className="px-5 py-3.5 flex items-center justify-between gap-4">
                  <label className="flex items-start gap-3 cursor-pointer flex-1 min-w-0">
                    <input
                      type="checkbox"
                      checked={line.included}
                      onChange={(e) => setToggles((prev) => ({ ...prev, [line.id]: e.target.checked }))}
                      className="mt-1 accent-[#B88635]"
                    />
                    <div className="min-w-0">
                      <p className={`text-sm font-medium ${line.included ? 'text-[#2A1C12]' : 'text-[#543724]/45 line-through'}`}>
                        {line.label}
                      </p>
                      <p className="text-xs text-[#543724]/65 font-mono">
                        {line.qty} {line.unit} × {formatVnd(line.unitPriceVnd, locale)}
                      </p>
                    </div>
                  </label>
                  <span className="font-mono text-sm font-semibold text-[#543724] tabular-nums whitespace-nowrap">
                    {line.included ? formatVnd(line.qty * line.unitPriceVnd, locale) : '0 đ'}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>

        <aside className="lg:col-span-5 rounded-2xl border border-[#D4A657]/40 bg-[#FFFCF4] p-6 space-y-5 lg:sticky lg:top-20">
          <div>
            <p className="text-xs text-[#B88635] font-semibold">BẢNG DỰ TRÙ THAM KHẢO</p>
            <h2 className="font-editorial text-2xl font-semibold text-[#2A1C12] mt-1">{eventName}</h2>
          </div>
          <div className="space-y-2 text-sm border-y border-[#543724]/10 py-4">
            <div className="flex justify-between">
              <span className="text-[#543724]/75">Bánh & phụ kiện</span>
              <span className="font-mono tabular-nums">{formatVnd(itemsTotal, locale)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#543724]/75">Vận chuyển lạnh dự kiến</span>
              <span className="font-mono tabular-nums">{formatVnd(deliveryCost, locale)}</span>
            </div>
            <div className="flex justify-between text-base font-semibold text-[#2A1C12] pt-2 border-t border-[#543724]/10">
              <span>Tổng dự kiến</span>
              <span className="font-mono tabular-nums">{formatVnd(grandTotal, locale)}</span>
            </div>
            <p className="text-xs text-[#35483D] font-mono">
              Trung bình khoảng {formatVnd(perGuest, locale)} / khách
            </p>
          </div>
          <div className="space-y-2.5">
            <button
              type="button"
              onClick={handleSavePlan}
              className="w-full py-2.5 rounded-lg border border-[#543724]/25 bg-white text-[#543724] text-sm font-medium inline-flex items-center justify-center gap-2 hover:bg-[#F5EDE1] cursor-pointer"
            >
              {savedNotice ? <CheckCircle2 className="w-4 h-4 text-[#35483D]" /> : <Save className="w-4 h-4" />}
              {savedNotice ? 'Đã lưu kế hoạch' : 'Lưu kế hoạch tiệc'}
            </button>
            <Link
              to="/cake-request"
              className="w-full py-3 rounded-lg gold-cta text-sm font-semibold inline-flex items-center justify-center gap-2"
            >
              <Send className="w-4 h-4" /> Gửi yêu cầu báo giá từ nhiều tiệm
            </Link>
          </div>
          <p className="text-[11px] text-[#543724]/60">
            Đây là ước tính minh bạch dựa trên đơn giá tham khảo. Giá cuối cùng sẽ do các tiệm bánh đối tác gửi báo giá chính thức.
          </p>
        </aside>
      </div>
    </div>
  );
};
