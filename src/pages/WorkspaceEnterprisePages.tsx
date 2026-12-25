import React, { useEffect, useState } from 'react';
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { Building2, Cpu, Play, Plus, QrCode, Users, Wallet } from 'lucide-react';
import { useApp } from '../context/AppContext.tsx';
import { formatVnd } from '../domain/i18n.ts';
import { SIXTEEN_INTELLIGENCE_ENGINES } from '../domain/engines.ts';
import { authFetch } from '../lib/firebase.ts';

// ============================================================
// 1. WORKSPACE FINANCE & PAYOS LEDGER (/workspace/finance)
// ============================================================
export const WorkspaceFinancePage: React.FC = () => {
  const { locale, showToast } = useApp();
  const [overview, setOverview] = useState<{
    kpis: { gmvVnd: number; collectedVnd: number; avgOrderValueVnd: number; avgGrossMarginPct: number; totalOrders: number };
    revenueByChannel: Array<{ channel: string; revenueVnd: number; orders: number }>;
  } | null>(null);
  const [orders, setOrders] = useState<Array<{ id: number; orderNumber: string; customerName: string; totalVnd: number; paymentStatus: string; paymentMethod: string }>>([]);
  const [paymentLinkResult, setPaymentLinkResult] = useState<{ checkoutUrl: string; qrCode: string; mode: string; orderCode: number; note: string } | null>(null);
  const [creatingLink, setCreatingLink] = useState(false);

  useEffect(() => {
    Promise.all([
      authFetch('/api/analytics/overview').then((r) => (r.ok ? r.json() : null)),
      authFetch('/api/orders').then((r) => (r.ok ? r.json() : { orders: [] })),
    ]).then(([a, o]) => {
      if (a) setOverview(a);
      setOrders(o.orders ?? []);
    });
  }, []);

  const createPayosLink = async (orderId: number) => {
    setCreatingLink(true);
    try {
      const res = await authFetch('/api/payments/payos/create-link', {
        method: 'POST',
        body: JSON.stringify({ orderId }),
      });
      const json = await res.json();
      if (!res.ok) {
        showToast(json.error || 'Không thể tạo liên kết thanh toán PayOS.', 'error');
        return;
      }
      setPaymentLinkResult(json);
      showToast(`Đã tạo liên kết PayOS (${json.mode.toUpperCase()}).`, 'success');
    } finally {
      setCreatingLink(false);
    }
  };

  const gmv = overview?.kpis.gmvVnd ?? 0;
  const collected = overview?.kpis.collectedVnd ?? 0;
  const receivable = Math.max(0, gmv - collected);
  const estGrossProfit = Math.round((gmv * (overview?.kpis.avgGrossMarginPct ?? 58)) / 100);

  return (
    <div className="space-y-6">
      <div>
        <div className="inline-flex items-center gap-1.5 text-xs font-medium uppercase tracking-widest text-[#B98246]">
          <Wallet className="h-4 w-4" /> Finance · Receivables · PayOS v2 Reconciliation
        </div>
        <h1 className="mt-1 font-serif text-2xl font-medium text-[#543724]">Tài chính, Công nợ & Đối soát PayOS</h1>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[
          { label: 'Tổng doanh thu ghi nhận (GMV)', value: formatVnd(gmv, locale) },
          { label: 'Tiền đã thực thu (Paid)', value: formatVnd(collected, locale) },
          { label: 'Công nợ phải thu (Receivable)', value: formatVnd(receivable, locale) },
          { label: 'Lợi nhuận gộp ước tính', value: formatVnd(estGrossProfit, locale) },
        ].map((card) => (
          <div key={card.label} className="rounded-sm border border-[#543724]/15 bg-[#FFFDF8] p-5">
            <div className="text-xs text-[#543724]/65">{card.label}</div>
            <div className="mt-1.5 font-mono text-2xl font-semibold text-[#543724]">{card.value}</div>
          </div>
        ))}
      </div>

      {paymentLinkResult && (
        <div className="rounded-sm border border-[#B98246] bg-[#F5EDE1]/70 p-4 text-xs space-y-1.5">
          <div className="font-semibold text-[#543724]">
            Liên kết thanh toán PayOS #{paymentLinkResult.orderCode} ({paymentLinkResult.mode.toUpperCase()})
          </div>
          <div className="font-mono text-[11px] break-all text-[#543724]/80">URL: {paymentLinkResult.checkoutUrl}</div>
          <div className="text-[11px] text-[#543724]/75">{paymentLinkResult.note}</div>
        </div>
      )}

      <div className="rounded-sm border border-[#543724]/15 bg-[#FFFDF8] p-5 overflow-x-auto">
        <h2 className="mb-3 font-serif text-lg font-medium text-[#543724]">Sổ đối soát thanh toán đơn hàng (PostgreSQL)</h2>
        <table className="w-full text-xs">
          <thead>
            <tr className="border-b border-[#543724]/15 text-left text-[#543724]/60">
              <th className="py-2">Mã đơn</th>
              <th className="py-2">Khách hàng</th>
              <th className="py-2">Phương thức</th>
              <th className="py-2">Trạng thái</th>
              <th className="py-2 text-right">Giá trị</th>
              <th className="py-2 text-right">PayOS QR</th>
            </tr>
          </thead>
          <tbody>
            {orders.slice(0, 12).map((o) => (
              <tr key={o.id} className="border-b border-[#543724]/10">
                <td className="py-2.5 font-mono font-semibold text-[#543724]">{o.orderNumber}</td>
                <td className="py-2.5">{o.customerName}</td>
                <td className="py-2.5 font-mono">{o.paymentMethod}</td>
                <td className="py-2.5 font-mono uppercase text-[#35483D]">{o.paymentStatus}</td>
                <td className="py-2.5 text-right font-mono font-semibold">{formatVnd(o.totalVnd, locale)}</td>
                <td className="py-2.5 text-right">
                  <button
                    type="button"
                    disabled={creatingLink}
                    onClick={() => createPayosLink(o.id)}
                    className="inline-flex items-center gap-1 rounded-sm border border-[#543724]/25 px-2.5 py-1 text-[11px] font-medium text-[#543724] hover:bg-[#F5EDE1] cursor-pointer"
                  >
                    <QrCode className="h-3 w-3" /> Tạo link PayOS
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

// ============================================================
// 2. WORKSPACE ANALYTICS & 16 INTELLIGENCE ENGINES (/workspace/analytics)
// ============================================================
export const WorkspaceAnalyticsPage: React.FC = () => {
  const { locale, showToast } = useApp();
  const [overview, setOverview] = useState<{
    revenueByChannel: Array<{ channel: string; revenueVnd: number; orders: number }>;
    metricDefinitions: Array<{ metric: string; formula: string }>;
  } | null>(null);
  const [selectedCode, setSelectedCode] = useState<string>(SIXTEEN_INTELLIGENCE_ENGINES[0].code);
  const [running, setRunning] = useState(false);
  const [engineOutput, setEngineOutput] = useState<Record<string, unknown> | null>(null);

  useEffect(() => {
    authFetch('/api/analytics/overview')
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (d) setOverview(d);
      });
  }, []);

  const runEngine = async (code: string) => {
    setSelectedCode(code);
    setRunning(true);
    try {
      const res = await authFetch('/api/intelligence/run', {
        method: 'POST',
        body: JSON.stringify({ code, payload: { locale, targetLocale: locale } }),
      });
      const json = await res.json();
      if (!res.ok) {
        showToast(json.error || 'Không thể chạy động cơ phân tích.', 'error');
        return;
      }
      setEngineOutput(json);
    } finally {
      setRunning(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <div className="inline-flex items-center gap-1.5 text-xs font-medium uppercase tracking-widest text-[#B98246]">
          <Cpu className="h-4 w-4" /> Business Intelligence & 16 Executable Intelligence Engines
        </div>
        <h1 className="mt-1 font-serif text-2xl font-medium text-[#543724]">Phân tích BI & Trình chạy 16 Động cơ trí tuệ BAKERA</h1>
      </div>

      {/* Live Engine Runner */}
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="grid gap-2.5 sm:grid-cols-2 lg:col-span-7">
          {SIXTEEN_INTELLIGENCE_ENGINES.map((eng) => (
            <button
              key={eng.code}
              type="button"
              onClick={() => runEngine(eng.code)}
              className={`rounded-sm border p-3.5 text-left text-xs transition cursor-pointer ${
                selectedCode === eng.code
                  ? 'border-[#543724] bg-[#543724] text-[#FFFDF8]'
                  : 'border-[#543724]/15 bg-[#FFFDF8] text-[#543724] hover:border-[#B98246]'
              }`}
            >
              <div className="flex items-center justify-between font-mono text-[11px]">
                <span className="font-semibold">{eng.code}</span>
                <span className="inline-flex items-center gap-1 opacity-80"><Play className="h-3 w-3" /> Chạy</span>
              </div>
              <div className="mt-1 font-medium">{eng.name}</div>
              <div className="mt-0.5 text-[11px] opacity-75">{eng.mode}</div>
            </button>
          ))}
        </div>

        <div className="rounded-sm border border-[#543724]/15 bg-[#FFFDF8] p-5 space-y-4 lg:col-span-5">
          <h2 className="font-serif text-lg font-medium text-[#543724]">Kết quả thực thi: {selectedCode}</h2>
          {running ? (
            <div className="py-10 text-center text-xs text-[#543724]/65">Đang thực thi động cơ trên máy chủ...</div>
          ) : engineOutput ? (
            <pre className="max-h-96 overflow-auto rounded-sm bg-[#2A1C12] p-4 font-mono text-[11px] leading-relaxed text-[#F5EDE1]">
              {JSON.stringify(engineOutput, null, 2)}
            </pre>
          ) : (
            <div className="py-10 text-center text-xs text-[#543724]/65">
              Chọn bất kỳ động cơ nào trong 16 động cơ bên trái (bao gồm #16 BAKERA LINGUA) để chạy phân tích trực tiếp qua API.
            </div>
          )}
        </div>
      </div>

      {/* Orders by Channel Chart */}
      {overview && (
        <div className="rounded-sm border border-[#543724]/15 bg-[#FFFDF8] p-5">
          <h2 className="mb-3 font-serif text-lg font-medium text-[#543724]">Sản lượng đơn hàng theo kênh</h2>
          <div className="h-56 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={overview.revenueByChannel}>
                <CartesianGrid strokeDasharray="3 3" stroke="#5437241A" />
                <XAxis dataKey="channel" tick={{ fontSize: 11, fill: '#543724' }} />
                <YAxis tick={{ fontSize: 11, fill: '#543724' }} />
                <Tooltip formatter={(val) => `${val} đơn`} />
                <Bar dataKey="orders" fill="#B98246" radius={[2, 2, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}
    </div>
  );
};

// ============================================================
// 3. WORKSPACE SETTINGS: PRODUCTS, BRANCHES & STAFF (/workspace/settings)
// ============================================================
export const WorkspaceSettingsPage: React.FC = () => {
  const { showToast } = useApp();
  const [prodName, setProdName] = useState('');
  const [prodPrice, setProdPrice] = useState(85000);
  const [prodCategory, setProdCategory] = useState('pastry');

  const [branchName, setBranchName] = useState('');
  const [branchCity, setBranchCity] = useState('TP. Hồ Chí Minh');
  const [branchAddress, setBranchAddress] = useState('');

  const [inviteEmail, setInviteEmail] = useState('');
  const [inviteRole, setInviteRole] = useState('cashier');
  const [inviteName, setInviteName] = useState('');

  const createProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await authFetch('/api/workspace/products', {
      method: 'POST',
      body: JSON.stringify({
        name: prodName.trim(),
        category: prodCategory,
        priceVnd: prodPrice,
        stockQty: 25,
      }),
    });
    const json = await res.json();
    if (!res.ok) {
      showToast(json.error || 'Không thể thêm sản phẩm.', 'error');
      return;
    }
    setProdName('');
    showToast(`Đã tạo sản phẩm mới "${json.product.name}" (SKU: ${json.product.sku}) trong PostgreSQL.`, 'success');
  };

  const createBranch = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await authFetch('/api/workspace/branches', {
      method: 'POST',
      body: JSON.stringify({
        name: branchName.trim(),
        city: branchCity.trim(),
        address: branchAddress.trim(),
      }),
    });
    const json = await res.json();
    if (!res.ok) {
      showToast(json.error || 'Không thể tạo chi nhánh.', 'error');
      return;
    }
    setBranchName('');
    setBranchAddress('');
    showToast(`Đã thêm chi nhánh "${json.branch.name}" thành công.`, 'success');
  };

  const inviteStaff = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await authFetch('/api/workspace/invitations', {
      method: 'POST',
      body: JSON.stringify({
        email: inviteEmail.trim(),
        role: inviteRole,
        fullName: inviteName.trim(),
      }),
    });
    const json = await res.json();
    if (!res.ok) {
      showToast(json.error || 'Không thể gửi lời mời nhân viên.', 'error');
      return;
    }
    setInviteEmail('');
    setInviteName('');
    showToast(`Đã tạo phân quyền "${inviteRole}" cho ${json.invitedEmail} và ghi nhận thông báo email.`, 'success');
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-serif text-2xl font-medium text-[#543724]">Quản trị Sản phẩm, Chi nhánh & Nhân sự tổ chức</h1>
        <p className="text-xs text-[#543724]/70">Tất cả thao tác được kiểm tra quyền RBAC, phạm vi tổ chức (Multi-tenant) và ghi vào bảng audit_logs.</p>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Create Product */}
        <form onSubmit={createProduct} className="rounded-sm border border-[#543724]/15 bg-[#FFFDF8] p-5 space-y-3">
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#B98246]">
            <Plus className="h-4 w-4" /> Thêm sản phẩm mới
          </div>
          <input
            type="text"
            required
            value={prodName}
            onChange={(e) => setProdName(e.target.value)}
            placeholder="Tên bánh (VD: Kouign-Amann Bơ Muối)"
            className="w-full rounded-sm border border-[#543724]/20 px-3 py-2 text-xs"
          />
          <select
            value={prodCategory}
            onChange={(e) => setProdCategory(e.target.value)}
            className="w-full rounded-sm border border-[#543724]/20 px-3 py-2 text-xs"
          >
            <option value="pastry">Pastry / Bánh ngàn lớp</option>
            <option value="bread">Bread / Sourdough</option>
            <option value="cake">Bánh kem / Entremets</option>
            <option value="wholesale">Bán sỉ B2B</option>
          </select>
          <input
            type="number"
            min={1000}
            step={1000}
            value={prodPrice}
            onChange={(e) => setProdPrice(Number(e.target.value))}
            className="w-full rounded-sm border border-[#543724]/20 px-3 py-2 font-mono text-xs"
          />
          <button type="submit" className="w-full rounded-sm bg-[#543724] py-2 text-xs font-semibold text-[#FFFDF8] cursor-pointer">
            Lưu sản phẩm vào PostgreSQL
          </button>
        </form>

        {/* Create Branch */}
        <form onSubmit={createBranch} className="rounded-sm border border-[#543724]/15 bg-[#FFFDF8] p-5 space-y-3">
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#B98246]">
            <Building2 className="h-4 w-4" /> Mở chi nhánh mới
          </div>
          <input
            type="text"
            required
            value={branchName}
            onChange={(e) => setBranchName(e.target.value)}
            placeholder="Tên chi nhánh (VD: Chi nhánh Thảo Điền)"
            className="w-full rounded-sm border border-[#543724]/20 px-3 py-2 text-xs"
          />
          <input
            type="text"
            required
            value={branchCity}
            onChange={(e) => setBranchCity(e.target.value)}
            placeholder="Thành phố"
            className="w-full rounded-sm border border-[#543724]/20 px-3 py-2 text-xs"
          />
          <input
            type="text"
            required
            value={branchAddress}
            onChange={(e) => setBranchAddress(e.target.value)}
            placeholder="Địa chỉ đầy đủ"
            className="w-full rounded-sm border border-[#543724]/20 px-3 py-2 text-xs"
          />
          <button type="submit" className="w-full rounded-sm bg-[#543724] py-2 text-xs font-semibold text-[#FFFDF8] cursor-pointer">
            Tạo chi nhánh
          </button>
        </form>

        {/* Invite Staff */}
        <form onSubmit={inviteStaff} className="rounded-sm border border-[#543724]/15 bg-[#FFFDF8] p-5 space-y-3">
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#B98246]">
            <Users className="h-4 w-4" /> Mời nhân viên & Gán vai trò
          </div>
          <input
            type="text"
            value={inviteName}
            onChange={(e) => setInviteName(e.target.value)}
            placeholder="Họ tên nhân viên"
            className="w-full rounded-sm border border-[#543724]/20 px-3 py-2 text-xs"
          />
          <input
            type="email"
            required
            value={inviteEmail}
            onChange={(e) => setInviteEmail(e.target.value)}
            placeholder="Email nhân viên"
            className="w-full rounded-sm border border-[#543724]/20 px-3 py-2 text-xs"
          />
          <select
            value={inviteRole}
            onChange={(e) => setInviteRole(e.target.value)}
            className="w-full rounded-sm border border-[#543724]/20 px-3 py-2 text-xs"
          >
            <option value="cashier">Thu ngân POS</option>
            <option value="branch_manager">Quản lý chi nhánh</option>
            <option value="baker">Thợ làm bánh mì</option>
            <option value="pastry_chef">Bếp trưởng bánh ngọt</option>
            <option value="warehouse_staff">Nhân viên kho FEFO</option>
            <option value="quality_controller">Kiểm soát chất lượng (QC)</option>
          </select>
          <button type="submit" className="w-full rounded-sm bg-[#543724] py-2 text-xs font-semibold text-[#FFFDF8] cursor-pointer">
            Gửi lời mời & Cấp quyền RBAC
          </button>
        </form>
      </div>
    </div>
  );
};
