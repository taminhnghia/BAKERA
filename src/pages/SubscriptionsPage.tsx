import React, { useEffect, useState } from 'react';
import { Repeat, Pause, Play, SkipForward, Trash2, ShieldCheck } from 'lucide-react';
import { useApp } from '../context/AppContext.tsx';
import { formatVnd } from '../domain/i18n.ts';
import { trackEvent } from '../lib/analytics.ts';

interface SubscriptionPlan {
  id: string;
  title: string;
  frequency: 'daily' | 'weekly' | 'monthly';
  weekdays: string;
  slot: string;
  quantity: number;
  estimatedPriceVnd: number;
  status: 'active' | 'paused';
  nextDelivery: string;
}

const DEFAULT_TEMPLATES = [
  { id: 'morning-bread', title: 'Bánh mì sáng Sourdough & Brioche', price: 145000, desc: 'Ổ bánh tươi giao sáng sớm cho gia đình.' },
  { id: 'croissant-box', title: 'Hộp 4 Croissant bơ Pháp', price: 195000, desc: 'Nướng giòn giao khung giờ 07:00–08:30.' },
  { id: 'office-snack', title: 'Khay bánh ăn xế văn phòng 10 người', price: 420000, desc: 'Thay đổi thực đơn mỗi tuần.' },
  { id: 'healthy-loaf', title: 'Gói bánh mì nguyên cám ít đường', price: 165000, desc: 'Phù hợp ăn kiêng & tập luyện.' },
];

export const SubscriptionsPage: React.FC = () => {
  const { locale, showToast } = useApp();
  const [plans, setPlans] = useState<SubscriptionPlan[]>(() => {
    try {
      const raw = localStorage.getItem('bakera_subscriptions');
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  });

  const [selectedMenu, setSelectedMenu] = useState(DEFAULT_TEMPLATES[0].id);
  const [frequency, setFrequency] = useState<'daily' | 'weekly' | 'monthly'>('weekly');
  const [weekdays, setWeekdays] = useState('Thứ 2 & Thứ 5');
  const [slot, setSlot] = useState('07:00 – 08:30');
  const [quantity, setQuantity] = useState(1);
  const [consentChecked, setConsentChecked] = useState(false);

  useEffect(() => {
    try {
      localStorage.setItem('bakera_subscriptions', JSON.stringify(plans));
    } catch {
      // ignore storage errors
    }
  }, [plans]);

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!consentChecked) {
      showToast('Vui lòng xác nhận đồng ý tạo lịch giao định kỳ (không tự động trừ tiền).', 'error');
      return;
    }
    const tpl = DEFAULT_TEMPLATES.find((t) => t.id === selectedMenu) || DEFAULT_TEMPLATES[0];
    const nextD = new Date();
    nextD.setDate(nextD.getDate() + (frequency === 'daily' ? 1 : frequency === 'weekly' ? 3 : 7));
    const plan: SubscriptionPlan = {
      id: `SUB-${Date.now().toString().slice(-5)}`,
      title: tpl.title,
      frequency,
      weekdays: frequency === 'daily' ? 'Hằng ngày' : weekdays,
      slot,
      quantity,
      estimatedPriceVnd: tpl.price * quantity,
      status: 'active',
      nextDelivery: nextD.toISOString().slice(0, 10),
    };
    setPlans((prev) => [plan, ...prev]);
    setConsentChecked(false);
    trackEvent('subscription_create', { frequency, qty: quantity });
    showToast(`Đã tạo lịch giao định kỳ ${plan.id}.`, 'success');
  };

  const toggleStatus = (id: string) => {
    setPlans((prev) =>
      prev.map((p) => (p.id === id ? { ...p, status: p.status === 'active' ? 'paused' : 'active' } : p)),
    );
  };

  const skipNext = (id: string) => {
    setPlans((prev) =>
      prev.map((p) => {
        if (p.id !== id) return p;
        const d = new Date(p.nextDelivery);
        d.setDate(d.getDate() + (p.frequency === 'daily' ? 1 : 7));
        return { ...p, nextDelivery: d.toISOString().slice(0, 10) };
      }),
    );
    showToast('Đã bỏ qua kỳ giao tiếp theo.', 'info');
  };

  const removePlan = (id: string) => {
    setPlans((prev) => prev.filter((p) => p.id !== id));
    showToast('Đã hủy gói giao định kỳ.', 'info');
  };

  return (
    <div className="max-w-[1160px] mx-auto px-4 sm:px-6 py-8 space-y-8">
      <div className="space-y-2">
        <p className="text-xs font-semibold text-[#35483D] flex items-center gap-1.5">
          <Repeat className="w-4 h-4" /> BAKERA SUBSCRIPTION
        </p>
        <h1 className="font-editorial text-3xl sm:text-4xl font-semibold text-[#2A1C12]">
          Đặt bánh định kỳ theo lịch riêng của bạn
        </h1>
        <p className="text-sm text-[#543724]/75">
          Chủ động tạm dừng, bỏ qua một ngày hoặc hủy bất cứ lúc nào. BAKERA chỉ gửi nhắc xác nhận trước mỗi kỳ giao, tuyệt đối không tự động trừ tiền.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <form onSubmit={handleCreate} className="lg:col-span-6 p-6 rounded-2xl border border-[#D4A657]/35 bg-white space-y-4">
          <h2 className="font-editorial text-xl font-semibold text-[#543724]">Tạo lịch giao mới</h2>
          <div className="space-y-2">
            {DEFAULT_TEMPLATES.map((tpl) => (
              <label
                key={tpl.id}
                className={`flex items-start gap-3 p-3 rounded-xl border cursor-pointer ${
                  selectedMenu === tpl.id ? 'border-[#B88635] bg-[#FFF6E5]' : 'border-[#543724]/15'
                }`}
              >
                <input
                  type="radio"
                  name="subMenu"
                  checked={selectedMenu === tpl.id}
                  onChange={() => setSelectedMenu(tpl.id)}
                  className="mt-1 accent-[#B88635]"
                />
                <div className="flex-1">
                  <p className="text-sm font-semibold text-[#2A1C12]">{tpl.title}</p>
                  <p className="text-xs text-[#543724]/70">{tpl.desc}</p>
                </div>
                <span className="font-mono text-xs font-semibold text-[#543724] whitespace-nowrap">
                  {formatVnd(tpl.price, locale)}
                </span>
              </label>
            ))}
          </div>

          <div className="grid grid-cols-2 gap-3 text-xs">
            <label className="space-y-1">
              <span className="font-medium text-[#543724]">Tần suất</span>
              <select
                value={frequency}
                onChange={(e) => setFrequency(e.target.value as 'daily' | 'weekly' | 'monthly')}
                className="w-full px-3 py-2 rounded-lg border border-[#543724]/20 bg-[#FFFDF8]"
              >
                <option value="daily">Hằng ngày</option>
                <option value="weekly">Hằng tuần</option>
                <option value="monthly">Hằng tháng</option>
              </select>
            </label>
            <label className="space-y-1">
              <span className="font-medium text-[#543724]">Khung giờ giao</span>
              <select
                value={slot}
                onChange={(e) => setSlot(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-[#543724]/20 bg-[#FFFDF8]"
              >
                <option>07:00 – 08:30</option>
                <option>09:00 – 10:30</option>
                <option>14:00 – 15:30</option>
                <option>17:30 – 19:00</option>
              </select>
            </label>
          </div>

          <div className="grid grid-cols-2 gap-3 text-xs">
            <label className="space-y-1">
              <span className="font-medium text-[#543724]">Ngày giao</span>
              <input
                value={weekdays}
                onChange={(e) => setWeekdays(e.target.value)}
                disabled={frequency === 'daily'}
                className="w-full px-3 py-2 rounded-lg border border-[#543724]/20 bg-[#FFFDF8] disabled:opacity-50"
              />
            </label>
            <label className="space-y-1">
              <span className="font-medium text-[#543724]">Số lượng mỗi kỳ</span>
              <input
                type="number"
                min={1}
                max={20}
                value={quantity}
                onChange={(e) => setQuantity(Math.max(1, Number(e.target.value) || 1))}
                className="w-full px-3 py-2 rounded-lg border border-[#543724]/20 bg-[#FFFDF8] font-mono"
              />
            </label>
          </div>

          <label className="flex items-start gap-2 text-xs text-[#543724]/85 cursor-pointer pt-1">
            <input
              type="checkbox"
              checked={consentChecked}
              onChange={(e) => setConsentChecked(e.target.checked)}
              className="mt-0.5 accent-[#35483D]"
            />
            <span>
              Tôi hiểu đây là lịch nhắc đặt bánh định kỳ (Chế độ Trải nghiệm) và không tự động trừ tiền từ thẻ/tài khoản ngân hàng.
            </span>
          </label>

          <button type="submit" className="w-full py-3 rounded-lg bg-[#35483D] text-[#FFFDF8] text-sm font-semibold hover:bg-[#27362D] cursor-pointer">
            Tạo lịch giao định kỳ
          </button>
        </form>

        <div className="lg:col-span-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-editorial text-xl font-semibold text-[#543724]">Lịch đã đăng ký ({plans.length})</h2>
            <span className="text-[11px] text-[#35483D] flex items-center gap-1">
              <ShieldCheck className="w-3.5 h-3.5" /> Lưu cục bộ an toàn
            </span>
          </div>

          {plans.length === 0 ? (
            <div className="p-8 text-center rounded-2xl border border-dashed border-[#543724]/20 text-sm text-[#543724]/65">
              Bạn chưa có lịch giao bánh định kỳ nào.
            </div>
          ) : (
            <div className="space-y-3">
              {plans.map((p) => (
                <div key={p.id} className="p-4 rounded-xl border border-[#543724]/12 bg-white space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="text-[11px] font-mono text-[#543724]/60">
                        {p.id} · {p.status === 'active' ? 'Đang hoạt động' : 'Tạm dừng'}
                      </p>
                      <h3 className="text-sm font-semibold text-[#2A1C12]">{p.title}</h3>
                      <p className="text-xs text-[#543724]/75 mt-0.5">
                        {p.weekdays} · {p.slot} · SL: {p.quantity} · Kỳ tới: <strong className="font-mono">{p.nextDelivery}</strong>
                      </p>
                    </div>
                    <span className="font-mono text-sm font-semibold text-[#543724]">
                      {formatVnd(p.estimatedPriceVnd, locale)}
                    </span>
                  </div>
                  <div className="flex flex-wrap gap-2 pt-2 border-t border-[#543724]/10 text-xs">
                    <button
                      type="button"
                      onClick={() => toggleStatus(p.id)}
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#F5EDE1] text-[#543724] cursor-pointer"
                    >
                      {p.status === 'active' ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                      {p.status === 'active' ? 'Tạm dừng' : 'Tiếp tục'}
                    </button>
                    <button
                      type="button"
                      onClick={() => skipNext(p.id)}
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-[#543724]/20 text-[#543724] cursor-pointer"
                    >
                      <SkipForward className="w-3.5 h-3.5" /> Bỏ qua kỳ tới
                    </button>
                    <button
                      type="button"
                      onClick={() => removePlan(p.id)}
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-[#8B261D] hover:bg-[#8B261D]/10 cursor-pointer ml-auto"
                    >
                      <Trash2 className="w-3.5 h-3.5" /> Hủy lịch
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
