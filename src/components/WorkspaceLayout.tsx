import React, { useEffect, useState } from 'react';
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  BarChart3,
  BookOpenCheck,
  Building2,
  ClipboardList,
  Cpu,
  Factory,
  Lock,
  Menu,
  Network,
  PackageCheck,
  PanelLeftClose,
  PanelLeftOpen,
  Search,
  Settings,
  ShieldAlert,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  UserCheck,
  Wallet,
  X,
} from 'lucide-react';
import { BakeraLogo } from './BakeraLogo.tsx';
import { useApp } from '../context/AppContext.tsx';
import { BAKERA_ROLES, ROLE_MAP, hasPermission } from '../domain/roles.ts';
import { LOCALE_OPTIONS } from '../domain/i18n.ts';

export const WorkspaceLayout: React.FC = () => {
  const {
    t,
    activeRole,
    setActiveRole,
    locale,
    setLocale,
    toast,
    firebaseUser,
    profile,
    authLoading,
    demoMode,
    explicitDemoRole,
    activateDemoRole,
    signIn,
    emailSignIn,
    signOut,
  } = useApp();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [cmdOpen, setCmdOpen] = useState(false);
  const [cmdQuery, setCmdQuery] = useState('');
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [loggingIn, setLoggingIn] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const roleDef = ROLE_MAP[activeRole] ?? BAKERA_ROLES[0];

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setCmdOpen((prev) => !prev);
        setCmdQuery('');
      } else if (e.key === 'Escape') {
        setCmdOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const NAV_ITEMS = [
    { to: '/workspace/dashboard', end: false, label: t.dashboardTitle, icon: BarChart3 },
    { to: '/workspace/pos', end: false, label: t.posTitle, icon: ShoppingBag },
    { to: '/workspace/orders', end: false, label: 'Đơn hàng (16 trạng thái)', icon: ClipboardList },
    { to: '/workspace/production', end: false, label: t.productionTitle, icon: Factory },
    { to: '/workspace/recipes', end: false, label: t.recipesTitle, icon: BookOpenCheck },
    { to: '/workspace/inventory', end: false, label: t.inventoryTitle, icon: PackageCheck },
    { to: '/workspace/quality', end: false, label: t.qualityTitle, icon: ShieldCheck },
    { to: '/workspace/finance', end: false, label: t.financeTitle, icon: Wallet },
    { to: '/workspace/analytics', end: false, label: t.analyticsTitle, icon: Cpu },
    { to: '/workspace/growth', end: false, label: 'Tăng trưởng & Graph', icon: Network },
    { to: '/workspace/settings', end: false, label: 'Sản phẩm, Chi nhánh & Nhân sự', icon: Settings },
    { to: '/admin', end: false, label: t.adminTitle, icon: ShieldAlert },
    { to: '/experience', end: false, label: 'Trung tâm Trải nghiệm', icon: Sparkles },
  ];

  const currentNav = NAV_ITEMS.find((n) => (n.end ? location.pathname === n.to : location.pathname.startsWith(n.to)));

  const isAuthenticated = Boolean(firebaseUser) || (demoMode && Boolean(explicitDemoRole));
  const hasWorkspaceAccess =
    hasPermission(activeRole, 'finance:view') ||
    hasPermission(activeRole, 'pos:operate') ||
    hasPermission(activeRole, 'orders:manage') ||
    hasPermission(activeRole, 'production:view') ||
    hasPermission(activeRole, 'inventory:view') ||
    hasPermission(activeRole, 'admin:platform');

  const handleEmailSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!loginEmail || !loginPassword) return;
    setLoggingIn(true);
    await emailSignIn(loginEmail, loginPassword);
    setLoggingIn(false);
  };

  if (authLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#F5EDE1]/45 text-sm text-[#543724]">
        {t.loading}
      </div>
    );
  }

  // Strict auth gate: unauthenticated guests never enter business ERP without signing in (or opting into explicit local Demo Mode)
  if (!isAuthenticated) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-[#F5EDE1]/60 px-4 py-12 text-[#543724]">
        <div className="w-full max-w-md rounded-sm border border-[#543724]/15 bg-[#FFFDF8] p-7 shadow-sm space-y-5">
          <div className="flex items-center justify-between border-b border-[#543724]/10 pb-4">
            <BakeraLogo variant="horizontal" size="sm" />
            <Lock className="h-4 w-4 text-[#B98246]" />
          </div>
          <div>
            <h1 className="font-serif text-2xl font-medium text-[#543724]">{t.authRequiredTitle}</h1>
            <p className="mt-1 text-xs leading-relaxed text-[#543724]/75">{t.authRequiredDesc}</p>
          </div>

          <button
            type="button"
            onClick={signIn}
            className="inline-flex w-full items-center justify-center gap-2 rounded-sm bg-[#543724] px-4 py-2.5 text-xs font-medium text-[#FFFDF8] hover:bg-[#3d281a] cursor-pointer"
          >
            <UserCheck className="h-4 w-4" /> {t.navSignIn} (Google)
          </button>

          <form onSubmit={handleEmailSubmit} className="space-y-3 border-t border-[#543724]/10 pt-4">
            <input
              type="email"
              required
              value={loginEmail}
              onChange={(e) => setLoginEmail(e.target.value)}
              placeholder="Email"
              className="w-full rounded-sm border border-[#543724]/20 bg-white px-3 py-2 text-xs"
            />
            <input
              type="password"
              required
              value={loginPassword}
              onChange={(e) => setLoginPassword(e.target.value)}
              placeholder="Mật khẩu"
              className="w-full rounded-sm border border-[#543724]/20 bg-white px-3 py-2 text-xs"
            />
            <button
              type="submit"
              disabled={loggingIn}
              className="w-full rounded-sm border border-[#543724] px-4 py-2 text-xs font-medium text-[#543724] hover:bg-[#F5EDE1] cursor-pointer"
            >
              {loggingIn ? '...' : `${t.navSignIn} (Email)`}
            </button>
          </form>

          {demoMode && (
            <div className="rounded-sm border border-[#B98246]/35 bg-[#F5EDE1]/70 p-3.5 text-xs space-y-2">
              <div className="font-semibold text-[#543724]">Hộp cát trải nghiệm (DEMO_MODE)</div>
              <p className="text-[11px] text-[#543724]/75">
                Chỉ bật trong môi trường phát triển/demo với dữ liệu tổng hợp tách biệt. Không cấp quyền sản xuất.
              </p>
              <button
                type="button"
                onClick={() => activateDemoRole('bakery_owner')}
                className="w-full rounded-sm bg-[#B98246] px-3 py-2 text-xs font-medium text-[#FFFDF8] hover:bg-[#a67139] cursor-pointer"
              >
                Vào Demo Sandbox (Chủ tiệm bánh mẫu)
              </button>
            </div>
          )}

          <div className="flex items-center justify-between border-t border-[#543724]/10 pt-3 text-xs">
            <Link to="/account" className="text-[#B98246] underline">
              Đăng ký tài khoản / Tổ chức
            </Link>
            <Link to="/" className="text-[#543724]/70 hover:text-[#543724]">
              ← {t.navDiscover}
            </Link>
          </div>
        </div>
      </div>
    );
  }

  // Signed-in consumer without organization membership: guide to register an organization
  if (firebaseUser && !hasWorkspaceAccess) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-[#F5EDE1]/60 px-4 py-12 text-[#543724]">
        <div className="w-full max-w-lg rounded-sm border border-[#543724]/15 bg-[#FFFDF8] p-7 shadow-sm space-y-4">
          <div className="flex items-center gap-2 text-[#B98246]">
            <Building2 className="h-5 w-5" />
            <span className="text-xs font-semibold uppercase tracking-widest">RBAC Access Guard</span>
          </div>
          <h1 className="font-serif text-2xl font-medium text-[#543724]">
            Tài khoản hiện đang ở vai trò {roleDef.labelVi}
          </h1>
          <p className="text-xs leading-relaxed text-[#543724]/80">
            Tài khoản mới đăng ký mặc định nhận quyền tối thiểu (Người tiêu dùng / Khách hàng) để bảo vệ dữ liệu doanh nghiệp. Để mở Không gian làm việc ERP, hãy đăng ký tổ chức tiệm bánh / nhà máy của bạn tại trang Tài khoản hoặc yêu cầu chủ tiệm mời vào chi nhánh.
          </p>
          <div className="flex flex-wrap gap-2 pt-2">
            <Link
              to="/account"
              className="rounded-sm bg-[#543724] px-4 py-2.5 text-xs font-medium text-[#FFFDF8] hover:bg-[#3d281a]"
            >
              Đăng ký tổ chức doanh nghiệp →
            </Link>
            <Link
              to="/market"
              className="rounded-sm border border-[#543724]/25 px-4 py-2.5 text-xs font-medium text-[#543724] hover:bg-[#F5EDE1]"
            >
              Quay lại Chợ bánh
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const canSwitchDemoRole = !firebaseUser && demoMode && Boolean(explicitDemoRole);
  const isSuperAdmin = activeRole === 'super_administrator';

  const sidebarContent = (
    <div className="flex h-full flex-col bg-[#543724] text-[#FFFDF8]">
      <div className="flex items-center justify-between border-b border-[#FFFDF8]/15 px-5 py-4">
        <Link to="/" className="flex items-center gap-2">
          <BakeraLogo variant="horizontal" theme="light" size="sm" />
        </Link>
        <button type="button" onClick={() => setSidebarOpen(false)} className="lg:hidden text-[#FFFDF8]/80">
          <X className="h-5 w-5" />
        </button>
      </div>

      <div className="border-b border-[#FFFDF8]/15 px-4 py-3 space-y-2">
        <div className="text-[10px] font-medium uppercase tracking-widest text-[#F5EDE1]/70">
          {canSwitchDemoRole ? 'Hộp cát Demo (Isolated Demo Mode)' : 'Vai trò xác thực máy chủ'}
        </div>
        {canSwitchDemoRole || isSuperAdmin ? (
          <select
            value={activeRole}
            onChange={(e) => setActiveRole(e.target.value as typeof activeRole)}
            className="w-full rounded-sm border border-[#FFFDF8]/25 bg-[#3d281a] px-2.5 py-1.5 text-xs text-[#FFFDF8]"
          >
            {BAKERA_ROLES.map((r) => (
              <option key={r.id} value={r.id}>
                #{r.index} {r.labelVi}
              </option>
            ))}
          </select>
        ) : (
          <div className="rounded-sm bg-[#3d281a] px-2.5 py-2 text-xs font-medium text-[#FFFDF8]">
            #{roleDef.index} {roleDef.labelVi}
          </div>
        )}
        <div className="flex items-center justify-between text-[11px] text-[#F5EDE1]/75">
          <span>
            Quyền: <span className="font-mono">{roleDef.permissions.length}</span>
          </span>
          {canSwitchDemoRole ? (
            <button
              type="button"
              onClick={() => activateDemoRole(null)}
              className="underline hover:text-[#FFFDF8] cursor-pointer"
            >
              Thoát Demo
            </button>
          ) : (
            <button type="button" onClick={signOut} className="underline hover:text-[#FFFDF8] cursor-pointer">
              {t.navSignOut}
            </button>
          )}
        </div>
      </div>

      <nav className="flex-1 space-y-0.5 overflow-y-auto px-3 py-3">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              onClick={() => setSidebarOpen(false)}
              className={({ isActive }) =>
                `flex items-center gap-2.5 rounded-sm px-3 py-2 text-xs font-medium transition ${
                  isActive
                    ? 'bg-[#B98246] text-[#FFFDF8]'
                    : 'text-[#F5EDE1]/85 hover:bg-[#FFFDF8]/10 hover:text-[#FFFDF8]'
                }`
              }
            >
              <Icon className="h-4 w-4 shrink-0" />
              <span>{item.label}</span>
            </NavLink>
          );
        })}
        <div className="mt-4 border-t border-[#FFFDF8]/15 pt-3">
          <p className="px-3 pb-1.5 text-[10px] font-medium uppercase tracking-widest text-[#F5EDE1]/55">
            Hệ sinh thái hỗ trợ B2B
          </p>
          <div className="space-y-0.5 text-xs text-[#F5EDE1]/75">
            <Link to="/wholesale" className="block rounded-sm px-3 py-1.5 hover:bg-[#FFFDF8]/10 hover:text-[#FFFDF8]">
              Bán sỉ & HoReCa
            </Link>
            <Link to="/suppliers" className="block rounded-sm px-3 py-1.5 hover:bg-[#FFFDF8]/10 hover:text-[#FFFDF8]">
              Nguyên liệu & RFQ
            </Link>
            <Link to="/equipment" className="block rounded-sm px-3 py-1.5 hover:bg-[#FFFDF8]/10 hover:text-[#FFFDF8]">
              Thiết bị & Bảo trì
            </Link>
            <Link to="/factories" className="block rounded-sm px-3 py-1.5 hover:bg-[#FFFDF8]/10 hover:text-[#FFFDF8]">
              Gia công OEM / ODM
            </Link>
            <Link to="/franchise" className="block rounded-sm px-3 py-1.5 hover:bg-[#FFFDF8]/10 hover:text-[#FFFDF8]">
              Nhượng quyền
            </Link>
          </div>
        </div>
      </nav>

      <div className="border-t border-[#FFFDF8]/15 p-4 space-y-3">
        <div className="flex flex-wrap gap-1">
          {LOCALE_OPTIONS.map((opt) => (
            <button
              key={opt.code}
              type="button"
              onClick={() => setLocale(opt.code)}
              className={`rounded-sm px-2 py-1 font-mono text-[10px] cursor-pointer ${
                locale === opt.code ? 'bg-[#FFFDF8] text-[#543724] font-semibold' : 'text-[#F5EDE1]/70 hover:bg-[#FFFDF8]/10'
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
        <Link
          to="/"
          className="flex items-center gap-2 rounded-sm border border-[#FFFDF8]/25 px-3 py-2 text-xs text-[#F5EDE1] hover:bg-[#FFFDF8]/10"
        >
          <ArrowLeft className="h-3.5 w-3.5" /> Về trang công khai BAKERA
        </Link>
      </div>
    </div>
  );

  const commandTargets = [
    ...NAV_ITEMS.map((n) => ({ label: n.label, to: n.to, group: 'Không gian làm việc' })),
    { label: 'Trang chủ BAKERA', to: '/', group: 'Công khai' },
    { label: 'Chợ bánh', to: '/market', group: 'Công khai' },
    { label: 'Ưu đãi & Voucher', to: '/promotions', group: 'Công khai' },
    { label: 'Bản đồ tiệm bánh', to: '/map', group: 'Công khai' },
    { label: 'Mua sỉ B2B', to: '/wholesale', group: 'Hệ sinh thái' },
    { label: 'Nhà cung cấp nguyên liệu', to: '/suppliers', group: 'Hệ sinh thái' },
  ].filter((c) => !cmdQuery.trim() || c.label.toLowerCase().includes(cmdQuery.trim().toLowerCase()));

  return (
    <div className="flex min-h-screen bg-[#FAF5EC] text-[#2A1C12]">
      <aside className={`hidden lg:block shrink-0 transition-all duration-200 ${sidebarCollapsed ? 'w-[72px]' : 'w-64'}`}>
        {sidebarCollapsed ? (
          <div className="flex h-full flex-col items-center bg-[#543724] text-[#FFFDF8] py-4 gap-3">
            <Link to="/" title="BAKERA">
              <BakeraLogo variant="icon" theme="light" size="sm" />
            </Link>
            <button
              type="button"
              onClick={() => setSidebarCollapsed(false)}
              title="Mở rộng thanh bên"
              className="p-2 rounded-lg text-[#F5EDE1]/80 hover:bg-[#FFFDF8]/10 cursor-pointer"
            >
              <PanelLeftOpen className="w-4 h-4" />
            </button>
            <nav className="flex-1 flex flex-col gap-1 overflow-y-auto px-2">
              {NAV_ITEMS.map((item) => {
                const Icon = item.icon;
                return (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    end={item.end}
                    title={item.label}
                    className={({ isActive }) =>
                      `w-10 h-10 rounded-xl flex items-center justify-center transition ${
                        isActive ? 'bg-[#B88635] text-[#FFFDF8]' : 'text-[#F5EDE1]/80 hover:bg-[#FFFDF8]/10'
                      }`
                    }
                  >
                    <Icon className="w-4 h-4" />
                  </NavLink>
                );
              })}
            </nav>
          </div>
        ) : (
          sidebarContent
        )}
      </aside>

      {sidebarOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div className="w-64 shrink-0">{sidebarContent}</div>
          <div className="flex-1 bg-black/40" onClick={() => setSidebarOpen(false)} />
        </div>
      )}

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex items-center justify-between gap-3 border-b border-[#543724]/12 bg-[#FFFDF8]/95 backdrop-blur px-4 py-3 sm:px-6">
          <div className="flex items-center gap-2.5 min-w-0">
            <button type="button" onClick={() => setSidebarOpen(true)} className="rounded-xl border border-[#543724]/15 p-2 lg:hidden cursor-pointer">
              <Menu className="h-4 w-4 text-[#543724]" />
            </button>
            <button
              type="button"
              onClick={() => setSidebarCollapsed((c) => !c)}
              aria-label="Thu gọn hoặc mở thanh bên"
              className="hidden lg:inline-flex rounded-xl border border-[#543724]/12 p-2 text-[#543724]/75 hover:bg-[#F5EDE1] cursor-pointer"
            >
              {sidebarCollapsed ? <PanelLeftOpen className="h-4 w-4" /> : <PanelLeftClose className="h-4 w-4" />}
            </button>
            <div className="min-w-0">
              <div className="text-[11px] text-[#543724]/60 truncate">
                {roleDef.labelVi} · {profile?.email || (canSwitchDemoRole ? 'Chế độ Demo' : '')}
              </div>
              <div className="font-serif text-base sm:text-lg font-medium text-[#2A1C12] truncate">
                {currentNav?.label ?? t.navWorkspace}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2 text-xs shrink-0">
            <button
              type="button"
              onClick={() => { setCmdOpen(true); setCmdQuery(''); }}
              className="hidden sm:inline-flex items-center gap-2 px-3 py-1.5 rounded-full border border-[#543724]/15 bg-[#FAF5EC] text-[#543724]/75 hover:border-[#B88635] cursor-pointer"
            >
              <Search className="w-3.5 h-3.5" />
              <span>Tìm nhanh</span>
              <span className="font-mono text-[10px] opacity-60">Ctrl+K</span>
            </button>
            <Link to="/workspace/pos" className="rounded-full bg-[#543724] px-3.5 py-1.5 font-semibold text-[#FFFDF8] hover:bg-[#3E281A] whitespace-nowrap">
              {t.posTitle}
            </Link>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8">
          <Outlet />
        </main>
      </div>

      {/* Command Palette (Ctrl/Cmd+K) */}
      {cmdOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/45 flex items-start justify-center pt-20 px-4"
          role="dialog"
          aria-modal="true"
          aria-label="Tìm nhanh chức năng"
          onClick={() => setCmdOpen(false)}
        >
          <div
            className="w-full max-w-lg rounded-2xl bg-[#FFFDF8] border border-[#543724]/15 shadow-2xl overflow-hidden bakera-fade-up"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center gap-2.5 px-4 py-3 border-b border-[#543724]/10">
              <Search className="w-4 h-4 text-[#B88635]" />
              <input
                autoFocus
                value={cmdQuery}
                onChange={(e) => setCmdQuery(e.target.value)}
                placeholder="Gõ tên phân hệ (POS, kho, đơn hàng, tăng trưởng...)"
                className="flex-1 text-sm bg-transparent focus:outline-none text-[#2A1C12]"
              />
              <button type="button" onClick={() => setCmdOpen(false)} className="text-xs text-[#543724]/60 cursor-pointer">
                Esc
              </button>
            </div>
            <div className="max-h-72 overflow-y-auto p-2 space-y-0.5">
              {commandTargets.map((item) => (
                <button
                  key={`${item.group}-${item.to}`}
                  type="button"
                  onClick={() => {
                    navigate(item.to);
                    setCmdOpen(false);
                  }}
                  className="w-full px-3 py-2 rounded-xl hover:bg-[#F5EDE1] text-left flex items-center justify-between text-xs sm:text-sm cursor-pointer"
                >
                  <span className="font-medium text-[#2A1C12]">{item.label}</span>
                  <span className="text-[11px] text-[#543724]/55">{item.group}</span>
                </button>
              ))}
              {commandTargets.length === 0 && (
                <p className="p-4 text-center text-xs text-[#543724]/60">Không tìm thấy phân hệ phù hợp.</p>
              )}
            </div>
          </div>
        </div>
      )}

      {toast && (
        <div
          className={`fixed bottom-5 right-5 z-50 rounded-full px-4 py-2.5 text-xs font-medium text-[#FFFDF8] shadow-lg ${
            toast.tone === 'error' ? 'bg-[#9E3C26]' : toast.tone === 'info' ? 'bg-[#35483D]' : 'bg-[#543724]'
          }`}
        >
          {toast.message}
        </div>
      )}
    </div>
  );
};
