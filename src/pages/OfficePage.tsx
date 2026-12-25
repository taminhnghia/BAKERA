import React, { useMemo, useState } from 'react';
import { Briefcase, FileText, MapPin, Repeat, CheckCircle2 } from 'lucide-react';
import { SafeImage } from '../components/SafeImage.tsx';
import { useApp } from '../context/AppContext.tsx';
import { formatVnd } from '../domain/i18n.ts';
import { getOfficeCombos } from '../domain/consumerCollections.ts';
import { trackEvent } from '../lib/analytics.ts';

const GUEST_FILTERS = [0, 5, 10, 20, 30, 50, 100];
const TYPE_FILTERS = ['all', 'Bữa sáng', 'Ăn xế', 'Tea Break', 'Hội nghị', 'Sinh nhật nhân viên', 'Quà doanh nghiệp'];

export const OfficePage: React.FC = () => {
  const { locale, showToast } = useApp();
  const [guestFilter, setGuestFilter] = useState(0);
  const [typeFilter, setTypeFilter] = useState('all');
  const [companyName, setCompanyName] = useState('');
  const [contactPhone, setContactPhone] = useState('');
  const [needVat, setNeedVat] = useState(true);
  const [multiAddress, setMultiAddress] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const combos = useMemo(() => getOfficeCombos(), []);
  const filtered = useMemo(
    () =>
      combos.filter(
        (c) =>
          (guestFilter === 0 || c.guestCount === guestFilter) &&
          (typeFilter === 'all' || c.occasionType === typeFilter),
      ),
    [combos, guestFilter, typeFilter],
  );

  const handleRfqSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!companyName.trim() || !contactPhone.trim()) {
      showToast('Vui lòng nhập tên công ty và số điện thoại liên hệ.', 'error');
      return;
    }
    setSubmitted(true);
    trackEvent('quote_request', { source: 'bakera_office', needVat, multiAddress });
    showToast('Đã ghi nhận yêu cầu báo giá BAKERA Office (Demo).', 'success');
  };

  return (
    <div className="max-w-[1320px] mx-auto px-4 sm:px-6 py-8 space-y-10">
      <div className="rounded-2xl overflow-hidden border border-[#D4A657]/30 bg-[#F5EDE1] grid grid-cols-1 lg:grid-cols-12 items-stretch">
        <div className="lg:col-span-6 p-7 sm:p-10 space-y-4 flex flex-col justify-center">
          <p className="text-xs font-semibold text-[#B88635] flex items-center gap-1.5">
            <Briefcase className="w-4 h-4" /> BAKERA OFFICE · 100 COMBO DOANH NGHIỆP
          </p>
          <h1 className="font-editorial text-3xl sm:text-4xl font-semibold text-[#2A1C12] leading-tight">
            Bánh văn phòng, Tea Break & quà tặng nhân sự chuẩn giờ
          </h1>
          <p className="text-sm text-[#4A2F1D]/80 leading-relaxed">
            Phục vụ nhóm 5 đến 100+ khách với lựa chọn hóa đơn VAT, giao đa địa chỉ và lịch đặt lặp lại hằng tuần.
          </p>
          <div className="flex flex-wrap gap-4 text-xs text-[#543724] pt-2">
            <span className="flex items-center gap-1"><FileText className="w-4 h-4 text-[#B88635]" /> Xuất hóa đơn VAT</span>
            <span className="flex items-center gap-1"><MapPin className="w-4 h-4 text-[#B88635]" /> Giao đa chi nhánh</span>
            <span className="flex items-center gap-1"><Repeat className="w-4 h-4 text-[#B88635]" /> Đặt lặp theo tuần</span>
          </div>
        </div>
        <div className="lg:col-span-6 min-h-[260px]">
          <SafeImage src="/images/office-teabreak.jpg" alt="Khay bánh Tea Break văn phòng BAKERA" className="w-full h-full object-cover" />
        </div>
      </div>

      {/* Filters */}
      <div className="space-y-3">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-semibold text-[#543724] mr-1">Số khách:</span>
          {GUEST_FILTERS.map((g) => (
            <button
              key={g}
              type="button"
              onClick={() => setGuestFilter(g)}
              className={`px-3 py-1.5 text-xs font-medium rounded-lg cursor-pointer ${
                guestFilter === g ? 'bg-[#543724] text-[#FFFDF8]' : 'bg-[#F5EDE1] text-[#543724]'
              }`}
            >
              {g === 0 ? 'Tất cả' : g === 100 ? '100+ khách' : `${g} khách`}
            </button>
          ))}
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-semibold text-[#543724] mr-1">Nhu cầu:</span>
          {TYPE_FILTERS.map((tp) => (
            <button
              key={tp}
              type="button"
              onClick={() => setTypeFilter(tp)}
              className={`px-3 py-1.5 text-xs font-medium rounded-lg border cursor-pointer ${
                typeFilter === tp ? 'border-[#B88635] bg-[#FFF6E5] text-[#2A1C12]' : 'border-[#543724]/15 bg-white text-[#543724]'
              }`}
            >
              {tp === 'all' ? 'Mọi loại tiệc' : tp}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-8 grid grid-cols-1 sm:grid-cols-2 gap-5">
          {filtered.slice(0, 18).map((combo) => (
            <div key={combo.id} className="rounded-xl border border-[#543724]/12 bg-white overflow-hidden flex flex-col">
              <div className="aspect-[16/10] bg-[#F5EDE1] overflow-hidden">
                <SafeImage src={combo.imageUrl} alt={combo.titleVi} className="w-full h-full object-cover" />
              </div>
              <div className="p-4 flex-1 flex flex-col justify-between gap-3">
                <div className="space-y-1.5">
                  <p className="text-[11px] text-[#B88635] font-medium">
                    {combo.tierLabel} · {combo.occasionType}
                  </p>
                  <h2 className="text-sm font-semibold text-[#2A1C12]">{combo.titleVi}</h2>
                  <ul className="text-[11px] text-[#543724]/75 space-y-0.5 list-disc pl-4">
                    {combo.itemsIncluded.slice(0, 3).map((it) => <li key={it}>{it}</li>)}
                  </ul>
                </div>
                <div className="pt-2.5 border-t border-[#543724]/10 flex items-center justify-between">
                  <div>
                    <p className="font-mono text-sm font-semibold text-[#543724]">{formatVnd(combo.priceVnd, locale)}</p>
                    <p className="text-[11px] text-[#543724]/60 font-mono">~{formatVnd(combo.pricePerGuestVnd, locale)}/khách</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => showToast(`Đã chọn ${combo.code} — vui lòng điền form báo giá bên cạnh`, 'info')}
                    className="px-3 py-1.5 rounded-lg bg-[#543724] text-[#FFFDF8] text-xs font-medium cursor-pointer"
                  >
                    Yêu cầu báo giá
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>

        <aside className="lg:col-span-4 rounded-2xl border border-[#D4A657]/35 bg-[#FFFCF4] p-6 space-y-4 lg:sticky lg:top-20">
          <h2 className="font-editorial text-xl font-semibold text-[#543724]">Nhận báo giá doanh nghiệp</h2>
          {submitted ? (
            <div className="py-8 text-center space-y-3">
              <CheckCircle2 className="w-10 h-10 text-[#35483D] mx-auto" />
              <p className="text-sm font-semibold text-[#2A1C12]">Đã tiếp nhận yêu cầu từ {companyName}</p>
              <p className="text-xs text-[#543724]/70">Đội ngũ điều phối đối tác sẽ gửi bảng giá chi tiết (Chế độ Trải nghiệm).</p>
              <button type="button" onClick={() => setSubmitted(false)} className="text-xs underline text-[#B88635] cursor-pointer">
                Gửi yêu cầu khác
              </button>
            </div>
          ) : (
            <form onSubmit={handleRfqSubmit} className="space-y-3 text-xs">
              <input
                required
                value={companyName}
                onChange={(e) => setCompanyName(e.target.value)}
                placeholder="Tên công ty / phòng ban"
                className="w-full px-3 py-2.5 text-sm rounded-lg border border-[#543724]/20 bg-white"
              />
              <input
                required
                value={contactPhone}
                onChange={(e) => setContactPhone(e.target.value)}
                placeholder="Số điện thoại người phụ trách"
                className="w-full px-3 py-2.5 text-sm rounded-lg border border-[#543724]/20 bg-white"
              />
              <label className="flex items-center gap-2 text-[#543724] cursor-pointer">
                <input type="checkbox" checked={needVat} onChange={(e) => setNeedVat(e.target.checked)} className="accent-[#B88635]" />
                Cần xuất hóa đơn VAT điện tử
              </label>
              <label className="flex items-center gap-2 text-[#543724] cursor-pointer">
                <input type="checkbox" checked={multiAddress} onChange={(e) => setMultiAddress(e.target.checked)} className="accent-[#B88635]" />
                Giao nhiều địa chỉ / văn phòng
              </label>
              <button type="submit" className="w-full py-3 rounded-lg gold-cta text-sm font-semibold cursor-pointer">
                Gửi yêu cầu báo giá (RFQ)
              </button>
            </form>
          )}
        </aside>
      </div>
    </div>
  );
};
