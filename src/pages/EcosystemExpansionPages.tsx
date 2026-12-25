import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Briefcase,
  Check,
  Copy,
  Gift,
  Layers,
  MapPin,
  Search,
  Sparkles,
  Wrench,
} from 'lucide-react';
import {
  MARKETPLACE_CATEGORIES,
  PRODUCT_TAXONOMY,
  SERVICE_DEFINITIONS,
  VIETNAM_PROVINCES_34,
} from '../domain/taxonomy.ts';
import { normalizeSearchText } from '../domain/demoCatalog.ts';
import { formatVnd } from '../domain/i18n.ts';
import { useApp } from '../context/AppContext.tsx';

const SERVICE_GROUPS = [
  { id: 'all', label: 'Tất cả dịch vụ (108)' },
  { id: 'consumer', label: 'Khách hàng cá nhân' },
  { id: 'events', label: 'Tiệc & Sự kiện' },
  { id: 'b2b', label: 'B2B & Doanh nghiệp' },
  { id: 'technical', label: 'Kỹ thuật, QC & POS' },
  { id: 'logistics', label: 'Giao lạnh & Kho' },
  { id: 'education', label: 'Đào tạo & Nhân sự' },
];

export const ServicesPage: React.FC = () => {
  const { locale, showToast } = useApp();
  const [group, setGroup] = useState('all');
  const [search, setSearch] = useState('');
  const [selectedService, setSelectedService] = useState<string | null>(null);
  const [contactName, setContactName] = useState('');
  const [contactPhone, setContactPhone] = useState('');

  const filtered = useMemo(() => {
    const q = normalizeSearchText(search);
    return SERVICE_DEFINITIONS.filter((s) => {
      if (group !== 'all' && s.categoryGroup !== group) return false;
      if (!q) return true;
      return (
        normalizeSearchText(s.nameVi).includes(q) ||
        normalizeSearchText(s.nameEn).includes(q) ||
        normalizeSearchText(s.type).includes(q) ||
        normalizeSearchText(s.code).includes(q)
      );
    });
  }, [group, search]);

  const submitBooking = (e: React.FormEvent) => {
    e.preventDefault();
    showToast(`Đã ghi nhận yêu cầu tư vấn dịch vụ "${selectedService}". Đối tác BAKERA sẽ liên hệ sớm.`, 'success');
    setSelectedService(null);
    setContactName('');
    setContactPhone('');
  };

  return (
    <div className="max-w-[1320px] mx-auto px-4 sm:px-6 py-10 space-y-8">
      <div className="border-b border-[#543724]/12 pb-6 flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div className="space-y-2 max-w-2xl">
          <p className="text-xs font-medium text-[#B98246] flex items-center gap-1.5">
            <Wrench className="w-4 h-4" />
            BAKERA Services Directory · 27 nhóm chuyên môn · SLA minh bạch
          </p>
          <h1 className="font-editorial text-3xl sm:text-4xl font-semibold text-[#543724]">
            Dịch vụ ngành bánh toàn diện
          </h1>
          <p className="text-sm text-[#543724]/75">
            Từ đặt bánh cưới, tea break hội nghị đến bảo trì lò nướng sàn, thiết lập hồ sơ VSATTP và kiểm định Food Passport.
          </p>
        </div>
        <div className="relative w-full lg:w-80">
          <Search className="w-4 h-4 text-[#543724]/50 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Tìm dịch vụ (lò nướng, tea break, HACCP...)"
            className="w-full pl-10 pr-4 py-2.5 text-sm rounded-lg border border-[#543724]/20 bg-white"
          />
        </div>
      </div>

      <div className="flex flex-wrap gap-2">
        {SERVICE_GROUPS.map((g) => (
          <button
            key={g.id}
            type="button"
            onClick={() => setGroup(g.id)}
            className={`px-3.5 py-2 text-xs font-medium rounded-lg cursor-pointer ${
              group === g.id ? 'bg-[#543724] text-[#FFFDF8]' : 'bg-[#F5EDE1] text-[#543724] hover:bg-[#543724]/15'
            }`}
          >
            {g.label}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {filtered.map((s) => (
          <article key={s.code} className="gold-card rounded-xl p-5 flex flex-col justify-between gap-4">
            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-[11px] font-mono text-[#B88635]">
                <span>{s.code}</span>
                <span>SLA ~{s.leadTimeHours}h</span>
              </div>
              <p className="text-xs text-[#543724]/65">{s.type}</p>
              <h2 className="text-base font-semibold text-[#2A1C12]">{s.nameVi}</h2>
              <p className="text-xs text-[#543724]/75 leading-relaxed">{s.summary}</p>
            </div>
            <div className="pt-3 border-t border-[#543724]/10 flex items-center justify-between">
              <div>
                <p className="text-xs text-[#543724]/60">Từ</p>
                <p className="font-mono text-sm font-semibold text-[#543724]">
                  {formatVnd(s.startingPriceVnd, locale)} <span className="text-[11px] font-normal">/ {s.unit}</span>
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedService(s.nameVi)}
                className="px-3.5 py-2 rounded-lg bg-[#543724] text-[#FFFDF8] text-xs font-medium hover:bg-[#3F281A] cursor-pointer"
              >
                Đặt lịch
              </button>
            </div>
          </article>
        ))}
      </div>

      {selectedService && (
        <div className="fixed inset-0 z-50 bg-black/45 flex items-center justify-center p-4">
          <form onSubmit={submitBooking} className="w-full max-w-md bg-[#FFFDF8] rounded-2xl p-6 space-y-4 shadow-2xl">
            <h3 className="font-editorial text-xl font-semibold text-[#543724]">Yêu cầu dịch vụ</h3>
            <p className="text-xs text-[#543724]/75">{selectedService}</p>
            <input
              required
              value={contactName}
              onChange={(e) => setContactName(e.target.value)}
              placeholder="Họ tên / Tên doanh nghiệp"
              className="w-full px-3 py-2 text-sm rounded-lg border border-[#543724]/20 bg-white"
            />
            <input
              required
              value={contactPhone}
              onChange={(e) => setContactPhone(e.target.value)}
              placeholder="Số điện thoại liên hệ"
              className="w-full px-3 py-2 text-sm rounded-lg border border-[#543724]/20 bg-white"
            />
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setSelectedService(null)}
                className="px-4 py-2 text-xs font-medium rounded-lg border border-[#543724]/20 cursor-pointer"
              >
                Hủy
              </button>
              <button
                type="submit"
                className="px-4 py-2 text-xs font-medium rounded-lg bg-[#543724] text-[#FFFDF8] cursor-pointer"
              >
                Gửi yêu cầu
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};

export const CorporateGiftsPage: React.FC = () => {
  const { locale, showToast } = useApp();
  const [boxCount, setBoxCount] = useState(50);
  const [tier, setTier] = useState<'classic' | 'gold' | 'reserve'>('gold');
  const [branding, setBranding] = useState(true);
  const [company, setCompany] = useState('');

  const unitPrice = tier === 'classic' ? 320000 : tier === 'gold' ? 480000 : 750000;
  const discountRate = boxCount >= 200 ? 0.18 : boxCount >= 100 ? 0.12 : boxCount >= 50 ? 0.08 : 0;
  const brandingCost = branding ? boxCount * 18000 : 0;
  const subtotal = Math.round(boxCount * unitPrice * (1 - discountRate)) + brandingCost;

  return (
    <div className="max-w-[1320px] mx-auto px-4 sm:px-6 py-10 space-y-10">
      <div className="bg-cream-luminous border border-[#D4A657]/35 rounded-2xl p-8 lg:p-12 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
        <div className="lg:col-span-7 space-y-4">
          <p className="text-xs font-semibold text-[#B88635] flex items-center gap-1.5">
            <Gift className="w-4 h-4" />
            BAKERA CORPORATE GIFTING · B2B & SỰ KIỆN
          </p>
          <h1 className="font-editorial text-3xl sm:text-4xl font-semibold text-[#2A1C12]">
            Quà tặng doanh nghiệp ép kim Vàng Kem
          </h1>
          <p className="text-sm text-[#4A2F1D]/80 leading-relaxed max-w-2xl">
            Thiết kế riêng hộp quà Tết, Trung thu, hội nghị và tri ân đối tác với tùy chọn in logo, thiệp chúc cá nhân hóa và giao hàng lạnh đa điểm trên 34 tỉnh thành.
          </p>
          <div className="flex flex-wrap gap-3 pt-2">
            <Link to="/market/Gift%20Boxes" className="px-5 py-2.5 rounded-lg gold-cta text-sm font-medium">
              Xem bộ sưu tập hộp quà
            </Link>
            <Link to="/services" className="px-5 py-2.5 rounded-lg border border-[#D4A657]/55 text-sm font-medium text-[#2A1C12]">
              Xem dịch vụ sự kiện
            </Link>
          </div>
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            showToast(`Đã tạo yêu cầu báo giá quà tặng cho ${company || 'doanh nghiệp'} (${boxCount} hộp).`, 'success');
            setCompany('');
          }}
          className="lg:col-span-5 gold-card rounded-xl p-6 space-y-4"
        >
          <h2 className="font-semibold text-[#543724]">Ước tính nhanh báo giá lô lớn</h2>
          <div className="space-y-3 text-sm">
            <div>
              <label className="text-xs text-[#543724]/75 block mb-1">Số lượng hộp (MOQ 20)</label>
              <input
                type="number"
                min={20}
                max={5000}
                value={boxCount}
                onChange={(e) => setBoxCount(Math.max(20, Number(e.target.value) || 20))}
                className="w-full px-3 py-2 rounded-lg border border-[#543724]/20 bg-white font-mono"
              />
            </div>
            <div>
              <label className="text-xs text-[#543724]/75 block mb-1">Phiên bản hộp quà</label>
              <select
                value={tier}
                onChange={(e) => setTier(e.target.value as 'classic' | 'gold' | 'reserve')}
                className="w-full px-3 py-2 rounded-lg border border-[#543724]/20 bg-white"
              >
                <option value="classic">Classic Cream Box (320.000đ/hộp)</option>
                <option value="gold">Champagne Gold Signature (480.000đ/hộp)</option>
                <option value="reserve">Reserve Pine & Oolong (750.000đ/hộp)</option>
              </select>
            </div>
            <label className="flex items-center gap-2 text-xs text-[#543724]">
              <input type="checkbox" checked={branding} onChange={(e) => setBranding(e.target.checked)} />
              In logo ép kim & thiệp chúc (+18.000đ/hộp)
            </label>
            <input
              required
              value={company}
              onChange={(e) => setCompany(e.target.value)}
              placeholder="Tên công ty / Đơn vị nhận báo giá"
              className="w-full px-3 py-2 rounded-lg border border-[#543724]/20 bg-white"
            />
          </div>
          <div className="pt-3 border-t border-[#543724]/15 space-y-1">
            <p className="text-xs text-[#35483D]">
              Chiết khấu số lượng: <strong>{Math.round(discountRate * 100)}%</strong>
            </p>
            <p className="font-mono text-xl font-semibold text-[#543724]">
              {formatVnd(subtotal, locale)}
            </p>
          </div>
          <button type="submit" className="w-full py-2.5 rounded-lg bg-[#543724] text-[#FFFDF8] text-sm font-medium cursor-pointer">
            Gửi yêu cầu RFQ
          </button>
        </form>
      </div>
    </div>
  );
};

const OPEN_JOBS = [
  { id: 'J-01', title: 'Bếp trưởng Viennoiserie (Head Baker)', company: 'Maison Dorée Artisan', city: 'TP. Hồ Chí Minh', salary: '28 – 38 triệu VND', type: 'Toàn thời gian' },
  { id: 'J-02', title: 'Chuyên viên R&D Công thức Sourdough & OEM', company: 'BAKERA Smart Factory', city: 'Bình Dương', salary: '22 – 30 triệu VND', type: 'Toàn thời gian' },
  { id: 'J-03', title: 'Kỹ sư Bảo trì Lò nướng & Tủ ủ', company: 'BakeTech Vietnam', city: 'Hà Nội', salary: '18 – 26 triệu VND', type: 'Toàn thời gian' },
  { id: 'J-04', title: 'Chuyên viên Kiểm soát Chất lượng (HACCP / QC)', company: 'Lò Men Tự Nhiên', city: 'Đà Nẵng', salary: '15 – 22 triệu VND', type: 'Toàn thời gian' },
  { id: 'J-05', title: 'Nghệ nhân Trang trí Bánh cưới 3D', company: 'Đà Lạt Patisserie Studio', city: 'Lâm Đồng', salary: '16 – 24 triệu VND', type: 'Toàn thời gian' },
  { id: 'J-06', title: 'Thu ngân vận hành POS & Chăm sóc khách hàng', company: 'Tiệm Bánh Mùa Thu', city: 'Cần Thơ', salary: '9 – 12 triệu VND', type: 'Ca xoay' },
];

export const CareersPage: React.FC = () => {
  const { showToast } = useApp();
  return (
    <div className="max-w-[1320px] mx-auto px-4 sm:px-6 py-10 space-y-8">
      <div className="border-b border-[#543724]/12 pb-6 space-y-2">
        <p className="text-xs font-medium text-[#B98246] flex items-center gap-1.5">
          <Briefcase className="w-4 h-4" />
          BAKERA Careers · Kết nối nhân tài nghề bánh Việt Nam
        </p>
        <h1 className="font-editorial text-3xl sm:text-4xl font-semibold text-[#543724]">
          Cơ hội việc làm ngành bánh
        </h1>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {OPEN_JOBS.map((job) => (
          <article key={job.id} className="gold-card rounded-xl p-6 flex flex-col justify-between gap-4">
            <div className="space-y-1">
              <div className="flex items-center justify-between text-xs text-[#543724]/65">
                <span>{job.company}</span>
                <span>{job.type}</span>
              </div>
              <h2 className="text-lg font-semibold text-[#2A1C12]">{job.title}</h2>
              <p className="text-xs text-[#543724]/75 flex items-center gap-1.5">
                <MapPin className="w-3.5 h-3.5" /> {job.city}
              </p>
            </div>
            <div className="pt-3 border-t border-[#543724]/10 flex items-center justify-between">
              <span className="font-mono text-sm font-semibold text-[#35483D]">{job.salary}</span>
              <button
                type="button"
                onClick={() => showToast(`Đã mở hồ sơ ứng tuyển cho vị trí "${job.title}".`, 'info')}
                className="px-4 py-2 rounded-lg bg-[#543724] text-[#FFFDF8] text-xs font-medium cursor-pointer"
              >
                Ứng tuyển nhanh
              </button>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
};

export const TaxonomyExplorerPage: React.FC = () => {
  const [tab, setTab] = useState<'taxonomy' | 'provinces'>('taxonomy');
  const [family, setFamily] = useState('all');
  const [search, setSearch] = useState('');

  const families = useMemo(() => Array.from(new Set(PRODUCT_TAXONOMY.map((t) => t.family))), []);
  const filteredTax = useMemo(() => {
    const q = normalizeSearchText(search);
    return PRODUCT_TAXONOMY.filter((r) => {
      if (family !== 'all' && r.family !== family) return false;
      if (!q) return true;
      return (
        normalizeSearchText(r.nameVi).includes(q) ||
        normalizeSearchText(r.nameEn).includes(q) ||
        normalizeSearchText(r.code).includes(q)
      );
    });
  }, [family, search]);

  return (
    <div className="max-w-[1320px] mx-auto px-4 sm:px-6 py-10 space-y-6">
      <div className="border-b border-[#543724]/12 pb-6 space-y-2">
        <p className="text-xs font-medium text-[#B98246] flex items-center gap-1.5">
          <Layers className="w-4 h-4" />
          Chuẩn hóa dữ liệu hệ sinh thái · {MARKETPLACE_CATEGORIES.length - 1} ngành hàng · {PRODUCT_TAXONOMY.length} mã phân loại · {VIETNAM_PROVINCES_34.length} tỉnh/thành
        </p>
        <h1 className="font-editorial text-3xl sm:text-4xl font-semibold text-[#543724]">
          Danh mục chuẩn & Bản đồ hành chính
        </h1>
      </div>

      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => setTab('taxonomy')}
          className={`px-4 py-2 rounded-lg text-xs font-medium cursor-pointer ${
            tab === 'taxonomy' ? 'bg-[#543724] text-[#FFFDF8]' : 'bg-[#F5EDE1] text-[#543724]'
          }`}
        >
          Phân loại sản phẩm ({PRODUCT_TAXONOMY.length})
        </button>
        <button
          type="button"
          onClick={() => setTab('provinces')}
          className={`px-4 py-2 rounded-lg text-xs font-medium cursor-pointer ${
            tab === 'provinces' ? 'bg-[#543724] text-[#FFFDF8]' : 'bg-[#F5EDE1] text-[#543724]'
          }`}
        >
          34 Tỉnh / Thành phố
        </button>
      </div>

      {tab === 'taxonomy' ? (
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row gap-3">
            <select
              value={family}
              onChange={(e) => setFamily(e.target.value)}
              className="px-3 py-2 text-xs rounded-lg border border-[#543724]/20 bg-white"
            >
              <option value="all">Tất cả 13 nhóm ngành</option>
              {families.map((f) => (
                <option key={f} value={f}>{f}</option>
              ))}
            </select>
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Tìm mã hoặc tên phân loại..."
              className="flex-1 px-3 py-2 text-xs rounded-lg border border-[#543724]/20 bg-white"
            />
          </div>
          <div className="overflow-x-auto border border-[#543724]/15 rounded-xl bg-white">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#F5EDE1] text-[#543724]">
                <tr>
                  <th className="px-4 py-3">Mã</th>
                  <th className="px-4 py-3">Nhóm ngành</th>
                  <th className="px-4 py-3">Tên tiếng Việt</th>
                  <th className="px-4 py-3">Tên tiếng Anh</th>
                  <th className="px-4 py-3">Kênh</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#543724]/10">
                {filteredTax.slice(0, 120).map((row) => (
                  <tr key={row.code} className="hover:bg-[#FFF9ED]">
                    <td className="px-4 py-2.5 font-mono text-[#8A5A19]">{row.code}</td>
                    <td className="px-4 py-2.5">{row.family}</td>
                    <td className="px-4 py-2.5 font-medium text-[#2A1C12]">{row.nameVi}</td>
                    <td className="px-4 py-2.5 text-[#543724]/75">{row.nameEn}</td>
                    <td className="px-4 py-2.5">{row.isB2B ? 'B2B' : 'B2C'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {filteredTax.length > 120 && (
            <p className="text-xs text-[#543724]/65">
              Hiển thị 120 / {filteredTax.length} mã đầu tiên. Hãy lọc theo nhóm ngành hoặc nhập từ khóa để thu hẹp.
            </p>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {VIETNAM_PROVINCES_34.map((p) => (
            <div key={p.code} className="gold-card rounded-xl p-4 space-y-1">
              <div className="flex items-center justify-between text-[11px] font-mono text-[#B88635]">
                <span>{p.code}</span>
                <span>{p.region}</span>
              </div>
              <p className="font-semibold text-[#2A1C12]">{p.nameVi}</p>
              <p className="text-xs text-[#543724]/70">
                {p.type} · {p.isMajorHub ? 'Trung tâm logistics bánh' : 'Điểm phủ mạng lưới'}
              </p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

const PROMOTIONS = [
  { code: 'BAKERAGOLD15', title: 'Ưu đãi ra mắt phiên bản v1.1', desc: 'Giảm 15% cho đơn hàng bánh kem & hộp quà đầu tiên từ 400.000đ.', valid: '31/12/2026' },
  { code: 'FRESHRESCUE40', title: 'Giải cứu bánh tươi cuối ngày', desc: 'Ưu đãi lên đến 45% khung 18:30–20:30 cho sản phẩm còn hạn sử dụng hợp lệ.', valid: 'Hàng ngày' },
  { code: 'HORECA2026', title: 'Gói cung ứng sỉ quán cà phê', desc: 'Chiết khấu thêm 8% cho hợp đồng cung ứng croissant & cookie hàng tuần.', valid: '31/03/2027' },
];

export const PromotionsPage: React.FC = () => {
  const { showToast } = useApp();
  const [copied, setCopied] = useState<string | null>(null);

  const copyCode = (code: string) => {
    navigator.clipboard?.writeText(code).catch(() => {});
    setCopied(code);
    showToast(`Đã sao chép mã ${code}`, 'success');
    window.setTimeout(() => setCopied(null), 2000);
  };

  return (
    <div className="max-w-[1320px] mx-auto px-4 sm:px-6 py-10 space-y-8">
      <div className="border-b border-[#543724]/12 pb-6 space-y-2">
        <p className="text-xs font-medium text-[#B98246] flex items-center gap-1.5">
          <Sparkles className="w-4 h-4" />
          BAKERA Loyalty & Ưu đãi theo mùa
        </p>
        <h1 className="font-editorial text-3xl sm:text-4xl font-semibold text-[#543724]">
          Chương trình khuyến mãi & Voucher
        </h1>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {PROMOTIONS.map((p) => (
          <article key={p.code} className="gold-card rounded-xl p-6 flex flex-col justify-between gap-5">
            <div className="space-y-2">
              <p className="font-mono text-xs text-[#B88635]">HSD: {p.valid}</p>
              <h2 className="text-lg font-semibold text-[#2A1C12]">{p.title}</h2>
              <p className="text-xs text-[#543724]/75 leading-relaxed">{p.desc}</p>
            </div>
            <button
              type="button"
              onClick={() => copyCode(p.code)}
              className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-[#543724] text-[#FFFDF8] font-mono text-xs font-semibold cursor-pointer"
            >
              {copied === p.code ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
              {copied === p.code ? 'ĐÃ SAO CHÉP' : p.code}
            </button>
          </article>
        ))}
      </div>
    </div>
  );
};
