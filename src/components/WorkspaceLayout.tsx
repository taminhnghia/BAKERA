import React, { useState } from 'react';
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom';
import {
  ArrowLeft,
  BarChart3,
  BookOpenCheck,
  ClipboardList,
  Factory,
  Menu,
  PackageCheck,
  ShieldAlert,
  ShieldCheck,
  ShoppingBag,
  X,
} from 'lucide-react';
import { BakeraLogo } from './BakeraLogo.tsx';
import { useApp } from '../context/AppContext.tsx';
import { BAKERA_ROLES, ROLE_MAP } from '../domain/roles.ts';
import { LOCALE_OPTIONS } from '../domain/i18n.ts';

const NAV_ITEMS = [
  { to: '/workspace', end: true, label: 'Tổng quan BI & AI Copilot', icon: BarChart3 },
  { to: '/workspace/pos', end: false, label: 'Bán hàng tại quầy (POS)', icon: ShoppingBag },
  { to: '/workspace/orders', end: false, label: 'Đơn hàng (16 trạng thái)', icon: ClipboardList },
  { to: '/workspace/production', end: false, label: 'Nhà máy & 12 công đoạn', icon: Factory },
  { to: '/workspace/recipes', end: false, label: 'Công thức, BOM & Giá vốn', icon: BookOpenCheck },
  { to: '/workspace/inventory', end: false, label: 'Kho FEFO & Lô hạn dùng', icon: PackageCheck },
  { to: '/workspace/quality', end: false, label: 'Food Passport & Thu hồi', icon: ShieldCheck },
  { to: '/admin', end: false, label: 'Quản trị & Audit Logs', icon: ShieldAlert },
];

export const WorkspaceLayout: React.FC = () => {
  const { activeRole, setActiveRole, locale, setLocale, toast } = useApp();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const location = useLocation();
  const roleDef = ROLE_MAP[activeRole] ?? BAKERA_ROLES[3];

  const currentNav = NAV_ITEMS.find((n) => (n.end ? location.pathname === n.to : location.pathname.startsWith(n.to)));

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

      <div className="border-b border-[#FFFDF8]/15 px-4 py-3">
        <div className="text-[10px] font-medium uppercase tracking-widest text-[#F5EDE1]/70">
          30-Role RBAC Workspace (Demo Switcher)
        </div>
        <select
          value={activeRole}
          onChange={(e) => setActiveRole(e.target.value as typeof activeRole)}
          className="mt-1.5 w-full rounded-sm border border-[#FFFDF8]/25 bg-[#3d281a] px-2.5 py-1.5 text-xs text-[#FFFDF8]"
        >
          {BAKERA_ROLES.map((r) => (
            <option key={r.id} value={r.id}>
              #{r.index} {r.labelVi}
            </option>
          ))}
        </select>
        <div className="mt-1.5 text-[11px] text-[#F5EDE1]/75">
          Quyền hiện tại: <span className="font-mono">{roleDef.permissions.length}</span> nhóm quyền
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
                `flex items-center gap-2.5 rounded-sm px-3 py-2.5 text-xs font-medium transition ${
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
      </nav>

      <div className="border-t border-[#FFFDF8]/15 p-4 space-y-3">
        <div className="flex flex-wrap gap-1">
          {LOCALE_OPTIONS.map((opt) => (
            <button
              key={opt.code}
              type="button"
              onClick={() => setLocale(opt.code)}
              className={`rounded-sm px-2 py-1 font-mono text-[10px] ${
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

  return (
    <div className="flex min-h-screen bg-[#F5EDE1]/45 text-[#543724]">
      {/* Desktop sidebar */}
      <aside className="hidden w-64 shrink-0 lg:block">{sidebarContent}</aside>

      {/* Mobile drawer */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div className="w-64 shrink-0">{sidebarContent}</div>
          <div className="flex-1 bg-black/40" onClick={() => setSidebarOpen(false)} />
        </div>
      )}

      {/* Main ERP stage */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex items-center justify-between border-b border-[#543724]/15 bg-[#FFFDF8] px-4 py-3 sm:px-6">
          <div className="flex items-center gap-3">
            <button type="button" onClick={() => setSidebarOpen(true)} className="rounded-sm border border-[#543724]/20 p-1.5 lg:hidden">
              <Menu className="h-4 w-4 text-[#543724]" />
            </button>
            <div>
              <div className="text-[11px] uppercase tracking-wider text-[#543724]/60">
                BAKERA Unified ERP · {roleDef.labelVi}
              </div>
              <div className="font-serif text-lg font-medium text-[#543724]">
                {currentNav?.label ?? 'Không gian vận hành BAKERA'}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-3 text-xs">
            <Link to="/market" className="hidden text-[#543724]/75 hover:text-[#543724] sm:inline">Chợ bánh</Link>
            <Link to="/cake-studio" className="hidden text-[#543724]/75 hover:text-[#543724] sm:inline">Cake Studio 3D</Link>
            <Link to="/workspace/pos" className="rounded-sm bg-[#543724] px-3 py-1.5 font-medium text-[#FFFDF8] hover:bg-[#3d281a]">
              Mở POS
            </Link>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8">
          <Outlet />
        </main>
      </div>

      {toast && (
        <div
          className={`fixed bottom-5 right-5 z-50 rounded-sm px-4 py-3 text-xs font-medium text-[#FFFDF8] shadow-lg ${
            toast.tone === 'error' ? 'bg-[#9E3C26]' : toast.tone === 'info' ? 'bg-[#35483D]' : 'bg-[#543724]'
          }`}
        >
          {toast.message}
        </div>
      )}
    </div>
  );
};
