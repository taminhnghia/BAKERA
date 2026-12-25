import React, { useEffect, useState } from 'react';
import { CheckCircle2, Shield, Plus } from 'lucide-react';
import { useApp } from '../context/AppContext.tsx';
import { formatVnd } from '../domain/i18n.ts';
import { authFetch } from '../lib/firebase.ts';

export const CakeRequestPage: React.FC = () => {
  const { locale, t, showToast } = useApp();
  const [requests, setRequests] = useState<any[]>([]);
  const [showNewForm, setShowNewForm] = useState(false);
  const [title, setTitle] = useState('Bánh sinh nhật 2 tầng hoa quả tươi cho 30 khách');
  const [customerName, setCustomerName] = useState('Trần Gia Bảo');
  const [customerPhone, setCustomerPhone] = useState('0903 444 555');
  const [city, setCity] = useState('TP. Hồ Chí Minh');
  const [district, setDistrict] = useState('Quận 1');
  const [eventDate, setEventDate] = useState('2026-12-31');
  const [servings, setServings] = useState(30);
  const [budgetMinVnd, setBudgetMinVnd] = useState(1200000);
  const [budgetMaxVnd, setBudgetMaxVnd] = useState(1900000);

  const load = () => {
    fetch('/api/cake-requests')
      .then((r) => r.json())
      .then((d) => setRequests(d.requests || []))
      .catch(() => {});
  };

  useEffect(() => {
    load();
  }, []);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await authFetch('/api/cake-requests', {
      method: 'POST',
      body: JSON.stringify({
        customerName,
        customerPhone,
        title,
        eventDate,
        city,
        district,
        servings,
        budgetMinVnd,
        budgetMaxVnd,
      }),
    });
    const data = await res.json();
    if (res.ok) {
      showToast(`Đã gửi yêu cầu & kết nối ${data.matchedBakeries?.length || 0} tiệm bánh phù hợp!`, 'success');
      setShowNewForm(false);
      load();
    } else {
      showToast(data.error || 'Không thể tạo yêu cầu.', 'error');
    }
  };

  const handleAcceptQuote = async (requestId: number, quoteId: number) => {
    const res = await authFetch(`/api/cake-requests/${requestId}/accept-quote`, {
      method: 'POST',
      body: JSON.stringify({ quoteId }),
    });
    const data = await res.json();
    if (res.ok) {
      showToast(`Đã chọn báo giá & tạo đơn hàng ${data.order.orderNumber} + Lệnh sản xuất!`, 'success');
      load();
    } else {
      showToast(data.error || 'Không thể chấp nhận báo giá.', 'error');
    }
  };

  return (
    <div className="max-w-[1200px] mx-auto px-4 sm:px-6 py-10 space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-[#543724]/12 pb-6">
        <div>
          <p className="text-xs font-medium text-[#B98246]">BAKERA MATCH · MULTI-BAKERY QUOTATION</p>
          <h1 className="font-editorial text-3xl font-semibold text-[#543724]">{t.cakeRequestTitle}</h1>
          <p className="text-xs text-[#543724]/75 mt-1 flex items-center gap-1.5">
            <Shield className="w-3.5 h-3.5 text-[#35483D]" />
            Báo giá của từng tiệm bánh được bảo mật tuyệt đối — các tiệm bánh không thể thấy giá của đối thủ.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setShowNewForm((v) => !v)}
          className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg bg-[#543724] text-[#FFFDF8] text-xs font-semibold cursor-pointer self-start"
        >
          <Plus className="w-4 h-4" /> Gửi yêu cầu báo giá mới
        </button>
      </div>

      {showNewForm && (
        <form onSubmit={handleCreate} className="p-6 rounded-2xl bg-[#F5EDE1] grid grid-cols-1 md:grid-cols-3 gap-4">
          <input required value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Mô tả mẫu bánh cần đặt" className="md:col-span-3 px-3.5 py-2.5 rounded-lg bg-white border border-[#543724]/20 text-sm" />
          <input required value={customerName} onChange={(e) => setCustomerName(e.target.value)} placeholder="Tên khách hàng" className="px-3.5 py-2 rounded-lg bg-white border border-[#543724]/20 text-sm" />
          <input required value={customerPhone} onChange={(e) => setCustomerPhone(e.target.value)} placeholder="Số điện thoại" className="px-3.5 py-2 rounded-lg bg-white border border-[#543724]/20 text-sm" />
          <input type="date" required value={eventDate} onChange={(e) => setEventDate(e.target.value)} className="px-3.5 py-2 rounded-lg bg-white border border-[#543724]/20 text-sm font-mono" />
          <input required value={city} onChange={(e) => setCity(e.target.value)} placeholder="Thành phố" className="px-3.5 py-2 rounded-lg bg-white border border-[#543724]/20 text-sm" />
          <input required value={district} onChange={(e) => setDistrict(e.target.value)} placeholder="Quận/Huyện" className="px-3.5 py-2 rounded-lg bg-white border border-[#543724]/20 text-sm" />
          <input type="number" value={servings} onChange={(e) => setServings(Number(e.target.value))} placeholder="Số khách" className="px-3.5 py-2 rounded-lg bg-white border border-[#543724]/20 text-sm font-mono" />
          <input type="number" value={budgetMinVnd} onChange={(e) => setBudgetMinVnd(Number(e.target.value))} placeholder="Ngân sách tối thiểu" className="px-3.5 py-2 rounded-lg bg-white border border-[#543724]/20 text-sm font-mono" />
          <input type="number" value={budgetMaxVnd} onChange={(e) => setBudgetMaxVnd(Number(e.target.value))} placeholder="Ngân sách tối đa" className="px-3.5 py-2 rounded-lg bg-white border border-[#543724]/20 text-sm font-mono" />
          <button type="submit" className="py-2.5 rounded-lg bg-[#543724] text-[#FFFDF8] text-sm font-semibold cursor-pointer">
            Phát hành yêu cầu tới hệ thống tiệm bánh
          </button>
        </form>
      )}

      <div className="space-y-6">
        {requests.map((r) => (
          <div key={r.id} className="p-6 rounded-2xl bg-white border border-[#543724]/15 space-y-4">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <p className="text-xs text-[#543724]/60">
                  Yêu cầu #{r.id} · {r.district}, {r.city} · Sự kiện {r.eventDate} · {r.servings} khách
                </p>
                <h2 className="font-editorial text-xl font-semibold text-[#543724] mt-1">{r.title}</h2>
                <p className="text-xs text-[#543724]/75 mt-1">
                  Ngân sách: <span className="font-mono font-semibold">{formatVnd(r.budgetMinVnd, locale)} – {formatVnd(r.budgetMaxVnd, locale)}</span> · Trạng thái: <span className="font-semibold text-[#35483D]">{r.status}</span>
                </p>
              </div>
            </div>

            {/* Confidential Quotations comparison */}
            <div className="space-y-2.5 pt-2">
              <p className="text-xs font-semibold text-[#543724]">
                Báo giá nhận được ({r.quotations?.length || 0})
              </p>
              {r.quotations?.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {r.quotations.map((q: any) => (
                    <div
                      key={q.id}
                      className={`p-4 rounded-xl border ${
                        q.status === 'accepted' ? 'border-[#35483D] bg-[#35483D]/5' : 'border-[#543724]/15 bg-[#FFFDF8]'
                      } space-y-2`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <p className="text-sm font-semibold text-[#2A1C12]">{q.bakeryName}</p>
                          <p className="text-xs text-[#543724]/65">
                            Đặt cọc {q.depositPercent}% · Chuẩn bị {q.leadTimeHours}h · Hiệu lực đến {q.validUntil}
                          </p>
                        </div>
                        <p className="font-mono text-base font-semibold text-[#543724] tabular-nums">
                          {formatVnd(q.quotedPriceVnd, locale)}
                        </p>
                      </div>
                      <p className="text-xs text-[#543724]/80">{q.notes}</p>
                      <div className="pt-2 flex items-center justify-between">
                        {q.status === 'accepted' ? (
                          <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#35483D]">
                            <CheckCircle2 className="w-4 h-4" /> Đã chọn & Tạo lệnh sản xuất
                          </span>
                        ) : (
                          <button
                            type="button"
                            disabled={r.status === 'deposit_paid'}
                            onClick={() => handleAcceptQuote(r.id, q.id)}
                            className="px-3.5 py-1.5 rounded-lg bg-[#543724] text-[#FFFDF8] text-xs font-semibold hover:bg-[#3F281A] disabled:opacity-40 cursor-pointer"
                          >
                            Chọn báo giá & Đặt cọc (Demo)
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-xs text-[#543724]/65">Đang chờ các tiệm bánh phù hợp gửi báo giá...</p>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
