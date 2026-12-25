import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  ShoppingBag,
  X,
  Plus,
  Minus,
  CheckCircle2,
  Globe,
  Heart,
  Home,
  Compass,
  MapPin,
  User,
  Tag,
  Menu,
  ChevronDown,
  Search,
  ChevronRight,
} from 'lucide-react';
import { BakeraLogo } from './BakeraLogo.tsx';
import { SafeImage } from './SafeImage.tsx';
import { useApp, type CartItem } from '../context/AppContext.tsx';
import { useCapabilities } from '../context/CapabilityContext.tsx';
import { formatVnd, LOCALE_OPTIONS } from '../domain/i18n.ts';
import { authFetch } from '../lib/firebase.ts';
import { APP_VERSION, BUILD_DATE } from '../config/version.ts';
import { trackEvent } from '../lib/analytics.ts';
import {
  loadMegaMenuGroups,
  localizeMenuLabel,
  type MegaMenuGroup,
} from '../domain/navigationConfig.ts';
import { VIETNAM_PROVINCES_34 } from '../domain/taxonomy.ts';
import {
  createDemoMultiVendorOrder,
  type DemoPaymentOutcome,
} from '../domain/demoTransactionAdapter.ts';
import { fetchPublicJson } from '../lib/apiClient.ts';

interface VendorGroup {
  organizationId: number;
  bakeryName: string;
  items: CartItem[];
  subtotalVnd: number;
  deliveryFeeVnd: number;
}

export const PublicLayout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const {
    t,
    locale,
    setLocale,
    profile,
    cart,
    cartOpen,
    setCartOpen,
    updateCartQty,
    clearCart,
    favorites,
    deliveryCity,
    setDeliveryCity,
    deliveryAddress: savedAddress,
    recordSearchQuery,
    firebaseUser,
    signIn,
    signOut,
    toast,
    showToast,
  } = useApp();
  const { capabilities } = useCapabilities();
  const location = useLocation();
  const navigate = useNavigate();

  // Dynamic Mega Menu & Smart Header states
  const [menuGroups, setMenuGroups] = useState<MegaMenuGroup[]>(() => loadMegaMenuGroups());
  const [activeMegaId, setActiveMegaId] = useState<string | null>(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [quickSearchOpen, setQuickSearchOpen] = useState(false);
  const [quickSearchText, setQuickSearchText] = useState('');
  const [scrolled, setScrolled] = useState(false);
  const megaCloseTimer = useRef<number | null>(null);

  // Checkout state (never hardcode fake customer PII)
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [deliveryAddress, setDeliveryAddress] = useState('');
  const [fulfillmentType, setFulfillmentType] = useState<'delivery' | 'pickup'>('delivery');
  const [paymentMethod, setPaymentMethod] = useState<'qr_payos_demo' | 'cash'>('qr_payos_demo');
  const [demoPaymentOutcome, setDemoPaymentOutcome] = useState<DemoPaymentOutcome>('success');
  const [voucherCode, setVoucherCode] = useState('');
  const [voucherState, setVoucherState] = useState<{ valid: boolean; discountVnd: number; message: string } | null>(null);
  const [checkingOut, setCheckingOut] = useState(false);
  const [orderConfirmation, setOrderConfirmation] = useState<{
    batchCode: string;
    orders: Array<{ orderNumber: string; bakeryName: string; totalVnd: number }>;
    grandTotalVnd: number;
    isSimulated?: boolean;
    paymentOutcome?: DemoPaymentOutcome;
  } | null>(null);

  useEffect(() => {
    const syncMenu = () => setMenuGroups(loadMegaMenuGroups());
    window.addEventListener('bakera-menu-updated', syncMenu);
    window.addEventListener('storage', syncMenu);
    fetchPublicJson<{ megaMenuGroups?: MegaMenuGroup[] }>('/api/public/cms/config', { ttlMs: 30_000 })
      .then((cms) => {
        if (cms?.megaMenuGroups?.length) setMenuGroups(cms.megaMenuGroups);
      })
      .catch(() => {});
    return () => {
      window.removeEventListener('bakera-menu-updated', syncMenu);
      window.removeEventListener('storage', syncMenu);
    };
  }, []);

  useEffect(() => {
    let ticking = false;
    const onScroll = () => {
      if (ticking) return;
      ticking = true;
      window.requestAnimationFrame(() => {
        setScrolled(window.scrollY > 44);
        ticking = false;
      });
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    setActiveMegaId(null);
    setMobileMenuOpen(false);
  }, [location.pathname, location.search]);

  useEffect(() => {
    if (profile?.fullName && !customerName) setCustomerName(profile.fullName);
  }, [profile?.fullName, customerName]);

  useEffect(() => {
    if (savedAddress && !deliveryAddress) setDeliveryAddress(savedAddress);
  }, [savedAddress, deliveryAddress]);

  const enabledGroups = useMemo(
    () => menuGroups.filter((g) => g.enabled).sort((a, b) => a.order - b.order),
    [menuGroups],
  );
  const primaryBarGroups = enabledGroups.slice(0, 5);
  const activeMegaGroup = enabledGroups.find((g) => g.id === activeMegaId) || null;

  const openMega = (id: string) => {
    if (megaCloseTimer.current) window.clearTimeout(megaCloseTimer.current);
    setActiveMegaId(id);
  };

  const scheduleCloseMega = () => {
    if (megaCloseTimer.current) window.clearTimeout(megaCloseTimer.current);
    megaCloseTimer.current = window.setTimeout(() => setActiveMegaId(null), 160);
  };

  const handleQuickSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const q = quickSearchText.trim();
    setQuickSearchOpen(false);
    if (!q) {
      navigate('/market');
      return;
    }
    recordSearchQuery(q);
    navigate(`/market?search=${encodeURIComponent(q)}`);
    setQuickSearchText('');
  };

  // Multi-Vendor Grouping
  const vendorGroups: VendorGroup[] = useMemo(() => {
    const map = new Map<number, VendorGroup>();
    for (const item of cart) {
      const orgId = item.organizationId || 1;
      let g = map.get(orgId);
      if (!g) {
        g = {
          organizationId: orgId,
          bakeryName: item.bakeryName || `Tiệm bánh #${orgId}`,
          items: [],
          subtotalVnd: 0,
          deliveryFeeVnd: 0,
        };
        map.set(orgId, g);
      }
      g.items.push(item);
      g.subtotalVnd += item.unitPriceVnd * item.quantity;
    }
    const groups = Array.from(map.values());
    groups.forEach((g) => {
      g.deliveryFeeVnd = fulfillmentType === 'delivery' && g.subtotalVnd > 0 ? 35000 : 0;
    });
    return groups;
  }, [cart, fulfillmentType]);

  const totalItems = cart.reduce((s, c) => s + c.quantity, 0);
  const subtotalVnd = vendorGroups.reduce((s, g) => s + g.subtotalVnd, 0);
  const deliveryFeeVnd = vendorGroups.reduce((s, g) => s + g.deliveryFeeVnd, 0);
  const discountVnd = voucherState?.valid ? Math.min(subtotalVnd + deliveryFeeVnd, voucherState.discountVnd) : 0;
  const discountedSubtotal = Math.max(0, subtotalVnd - Math.min(subtotalVnd, discountVnd));
  const taxVnd = Math.round(discountedSubtotal * 0.08);
  const grandTotalVnd = Math.max(0, subtotalVnd - discountVnd) + deliveryFeeVnd + taxVnd;

  const handleApplyVoucher = async () => {
    if (!voucherCode.trim()) return;
    try {
      const res = await fetch('/api/public/promotions/validate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ code: voucherCode.trim(), subtotalVnd, deliveryFeeVnd }),
      });
      const data = await res.json();
      setVoucherState({ valid: Boolean(data.valid), discountVnd: Number(data.discountVnd) || 0, message: data.message || '' });
    } catch {
      setVoucherState({ valid: false, discountVnd: 0, message: 'Không thể kiểm tra mã ưu đãi lúc này.' });
    }
  };

  const handleCheckout = async (e: React.FormEvent) => {
    e.preventDefault();
    if (cart.length === 0) return;
    if (!customerName.trim() || !customerPhone.trim() || (fulfillmentType === 'delivery' && !deliveryAddress.trim())) {
      showToast('Vui lòng điền đầy đủ họ tên, số điện thoại và địa chỉ giao hàng.', 'error');
      return;
    }

    if (capabilities.checkoutDisabled) {
      showToast(capabilities.readOnlyReason || 'Đặt hàng đang tạm khóa để bảo vệ an toàn hệ thống.', 'error');
      return;
    }

    setCheckingOut(true);
    trackEvent('checkout_start', { vendorCount: vendorGroups.length, totalItems, totalVnd: grandTotalVnd });
    try {
      const idempotencyKey = `mv-${Date.now()}-${cart.map((c) => `${c.productId}x${c.quantity}`).join('-')}`;
      const res = await authFetch('/api/orders/multi-vendor', {
        method: 'POST',
        headers: { 'Idempotency-Key': idempotencyKey },
        body: JSON.stringify({
          customerName: customerName.trim(),
          customerPhone: customerPhone.trim(),
          fulfillmentType,
          deliveryAddress: fulfillmentType === 'delivery' ? deliveryAddress.trim() : 'Nhận tại cửa hàng',
          paymentMethod,
          voucherCode: voucherState?.valid ? voucherCode.trim().toUpperCase() : undefined,
          groups: vendorGroups.map((g) => ({
            organizationId: g.organizationId,
            bakeryName: g.bakeryName,
            channel: g.items.some((c) => c.isRescue) ? 'rescue' : 'marketplace',
            items: g.items.map((c) => ({
              productId: c.productId,
              productName: c.name,
              variantSummary: c.variantSummary,
              quantity: c.quantity,
              unitPriceVnd: c.unitPriceVnd,
            })),
          })),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        if (res.status === 503 && data?.code === 'DATABASE_NOT_CONFIGURED') {
          if (!capabilities.canCreateDemoOrder) {
            showToast(
              'Hệ thống đặt hàng Production đang tạm gián đoạn. Không tạo đơn mô phỏng ngoài chế độ Trải nghiệm.',
              'error',
            );
            return;
          }
          const demoRes = createDemoMultiVendorOrder({
            idempotencyKey,
            customerName: customerName.trim(),
            customerPhone: customerPhone.trim(),
            deliveryAddress: fulfillmentType === 'delivery' ? deliveryAddress.trim() : 'Nhận tại cửa hàng',
            deliveryCity,
            deliverySlot: fulfillmentType === 'delivery' ? 'Trong ngày (14:00 – 17:00)' : 'Nhận tại quầy',
            voucherCode: voucherState?.valid ? voucherCode.trim().toUpperCase() : undefined,
            discountVnd: voucherState?.valid ? voucherState.discountVnd : 0,
            paymentOutcome: demoPaymentOutcome,
            items: cart.map((c) => ({
              productId: c.productId,
              organizationId: c.organizationId,
              name: c.name,
              bakeryName: c.bakeryName,
              variantSummary: c.variantSummary,
              unitPriceVnd: c.unitPriceVnd,
              quantity: c.quantity,
              imageUrl: c.imageUrl,
            })),
          });
          if (!demoRes.ok || !demoRes.order) {
            showToast(demoRes.error || 'Không thể tạo đơn hàng mô phỏng.', 'error');
            return;
          }
          const ord = demoRes.order;
          trackEvent('purchase', {
            batchCode: ord.parentOrderCode,
            orderCount: ord.vendorOrders.length,
            grandTotalVnd: ord.grandTotalVnd,
            simulated: true,
          });
          setOrderConfirmation({
            batchCode: ord.parentOrderCode,
            orders: ord.vendorOrders.map((v) => ({
              orderNumber: v.subOrderCode,
              bakeryName: v.bakeryName,
              totalVnd: v.subtotalVnd + v.deliveryFeeVnd,
            })),
            grandTotalVnd: ord.grandTotalVnd,
            isSimulated: true,
            paymentOutcome: ord.paymentOutcome,
          });
          if (ord.paymentOutcome === 'success') {
            setVoucherState(null);
            setVoucherCode('');
            clearCart();
            showToast(`Đã tạo đơn mô phỏng ${ord.parentOrderCode} (không thu tiền thật).`, 'success');
          } else {
            showToast(`Đã mô phỏng kịch bản ${ord.paymentOutcome.toUpperCase()} — giỏ hàng vẫn được giữ nguyên.`, 'info');
          }
          return;
        }
        showToast(data.error || 'Không thể tạo đơn hàng.', 'error');
      } else {
        trackEvent('purchase', { batchCode: data.batchCode, orderCount: data.orderCount, grandTotalVnd: data.grandTotalVnd });
        setOrderConfirmation({
          batchCode: data.batchCode,
          orders: data.orders || [],
          grandTotalVnd: data.grandTotalVnd,
        });
        setVoucherState(null);
        setVoucherCode('');
        clearCart();
        showToast(`Đã xác nhận ${data.orderCount} đơn hàng (Lô ${data.batchCode})`, 'success');
      }
    } catch {
      showToast('Lỗi kết nối khi thanh toán.', 'error');
    } finally {
      setCheckingOut(false);
    }
  };

  const handleAnchorScrollTop = (e: React.MouseEvent<HTMLElement>) => {
    const anchor = (e.target as HTMLElement).closest('a');
    if (anchor) {
      window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#FFFDF8] text-[#2A1C12] pb-16 lg:pb-0">
      {/* Compact Smart Header (auto-shrinks on scroll, flat luxury V2) */}
      <header
        onClick={handleAnchorScrollTop}
        onMouseLeave={scheduleCloseMega}
        className={`sticky top-0 z-40 bg-[#FFFDF8]/96 backdrop-blur-md border-b border-[#543724]/10 transition-all duration-200 ${
          scrolled ? 'shadow-[0_4px_16px_-10px_rgba(42,28,18,0.18)]' : ''
        }`}
      >
        <div
          className={`max-w-[1320px] mx-auto px-3.5 sm:px-6 flex items-center justify-between gap-3 sm:gap-5 transition-all duration-200 ${
            scrolled ? 'h-13' : 'h-14 sm:h-16'
          }`}
        >
          {/* Left: Mobile Menu Trigger + Brand Mark */}
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Mở danh mục"
              className="lg:hidden w-9 h-9 rounded-full flex items-center justify-center text-[#543724] hover:bg-[#F5EDE1] cursor-pointer"
            >
              <Menu className="w-5 h-5" />
            </button>
            <Link
              to="/"
              className="focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B88635] rounded shrink-0"
            >
              <BakeraLogo variant="horizontal" size={scrolled ? 'sm' : 'md'} />
            </Link>
          </div>

          {/* Center: Dynamic Desktop Mega Menu Links */}
          <nav
            className="hidden lg:flex items-center gap-6 text-[13px] font-medium text-[#543724]/85"
            aria-label="Điều hướng chính"
          >
            {primaryBarGroups.map((group) => {
              const active =
                location.pathname === group.to ||
                (group.to !== '/' && location.pathname.startsWith(group.to));
              const megaOpen = activeMegaId === group.id;
              return (
                <div
                  key={group.id}
                  onMouseEnter={() => openMega(group.id)}
                  className="relative py-2"
                >
                  <Link
                    to={group.to}
                    className={`inline-flex items-center gap-1 whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors ${
                      active || megaOpen
                        ? 'text-[#2A1C12] border-[#B88635] font-semibold'
                        : 'border-transparent hover:text-[#2A1C12]'
                    }`}
                  >
                    <span>{localizeMenuLabel(group, locale)}</span>
                    {group.children.length > 0 && (
                      <ChevronDown className={`w-3.5 h-3.5 opacity-60 transition-transform duration-150 ${megaOpen ? 'rotate-180' : ''}`} />
                    )}
                  </Link>
                </div>
              );
            })}
          </nav>

          {/* Right: Compact Utility Actions (Search, Favorites, Cart, Account) */}
          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setQuickSearchOpen(true)}
              aria-label="Tìm bánh nhanh"
              className="w-9 h-9 rounded-full flex items-center justify-center text-[#543724] hover:bg-[#F5EDE1] transition-colors cursor-pointer"
            >
              <Search className="w-4 h-4" />
            </button>
            <Link
              to="/favorites"
              aria-label="Yêu thích"
              className="hidden sm:inline-flex w-9 h-9 rounded-full items-center justify-center text-[#543724] hover:bg-[#F5EDE1] transition-colors relative"
            >
              <Heart className="w-4 h-4" />
              {favorites.length > 0 && (
                <span className="absolute top-0.5 right-0.5 min-w-[15px] h-[15px] px-1 rounded-full bg-[#B88635] text-[#FFFDF8] text-[9px] font-mono font-bold flex items-center justify-center">
                  {favorites.length}
                </span>
              )}
            </Link>
            <Link
              to="/account"
              aria-label="Tài khoản"
              className="hidden md:inline-flex w-9 h-9 rounded-full items-center justify-center text-[#543724] hover:bg-[#F5EDE1] transition-colors"
            >
              <User className="w-4 h-4" />
            </Link>
            <button
              type="button"
              onClick={() => {
                setOrderConfirmation(null);
                setCartOpen(true);
              }}
              className="inline-flex items-center gap-1.5 h-9 px-3 sm:px-4 rounded-full bg-[#543724] text-[#FFFDF8] text-xs font-semibold hover:bg-[#3E281A] active:scale-95 transition-all whitespace-nowrap shrink-0 cursor-pointer"
            >
              <ShoppingBag className="w-3.5 h-3.5 text-[#EBD29B]" />
              <span className="tabular-nums">{totalItems}</span>
              <span className="hidden sm:inline">Giỏ</span>
            </button>
          </div>
        </div>

        {/* Desktop Dynamic Mega Menu Panel */}
        {activeMegaGroup && (
          <div
            onMouseEnter={() => openMega(activeMegaGroup.id)}
            onMouseLeave={scheduleCloseMega}
            className="hidden lg:block absolute left-0 right-0 top-full bg-[#FFFDF8] border-b border-[#543724]/12 shadow-[0_18px_40px_-24px_rgba(42,28,18,0.28)] bakera-fade-up"
          >
            <div className="max-w-[1320px] mx-auto px-6 py-6 grid grid-cols-12 gap-6 items-start">
              <div className="col-span-8">
                <div className="flex items-center justify-between mb-3.5">
                  <p className="text-xs font-semibold text-[#B88635]">
                    {localizeMenuLabel(activeMegaGroup, locale)}
                  </p>
                  <Link
                    to={activeMegaGroup.to}
                    className="text-xs font-medium text-[#543724] hover:text-[#B88635] inline-flex items-center gap-1"
                  >
                    Xem tất cả <ChevronRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
                <div className="grid grid-cols-2 xl:grid-cols-3 gap-2">
                  {activeMegaGroup.children
                    .filter((c) => c.enabled)
                    .sort((a, b) => a.order - b.order)
                    .map((child) => (
                      <Link
                        key={child.id}
                        to={child.to}
                        className="p-3 rounded-xl hover:bg-[#F5EDE1]/70 transition-colors flex items-center justify-between gap-2 group"
                      >
                        <div className="min-w-0">
                          <p className="text-sm font-medium text-[#2A1C12] group-hover:text-[#543724] truncate">
                            {localizeMenuLabel(child, locale)}
                          </p>
                          {child.subtitleVi && (
                            <p className="text-[11px] text-[#543724]/60 truncate">{child.subtitleVi}</p>
                          )}
                        </div>
                        {child.badge && (
                          <span className="text-[10px] font-semibold text-[#8F651D] shrink-0">
                            {child.badge}
                          </span>
                        )}
                      </Link>
                    ))}
                </div>
              </div>

              <div className="col-span-4 space-y-3">
                {activeMegaGroup.featuredImage && activeMegaGroup.featuredTo ? (
                  <Link
                    to={activeMegaGroup.featuredTo}
                    className="block rounded-2xl overflow-hidden bg-[#F5EDE1] border border-[#543724]/10 group"
                  >
                    <div className="aspect-[16/9] overflow-hidden">
                      <SafeImage
                        src={activeMegaGroup.featuredImage}
                        alt={activeMegaGroup.featuredTitleVi || activeMegaGroup.labelVi}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                      />
                    </div>
                    <div className="p-3.5">
                      <p className="text-sm font-semibold text-[#2A1C12]">{activeMegaGroup.featuredTitleVi}</p>
                      <p className="text-xs text-[#543724]/70 mt-0.5">{activeMegaGroup.featuredSubtitleVi}</p>
                    </div>
                  </Link>
                ) : (
                  <div className="rounded-2xl bg-[#FAF5EC] p-4 space-y-2 border border-[#543724]/10">
                    <p className="text-xs font-semibold text-[#543724]">Nhóm khác trong hệ sinh thái</p>
                    {enabledGroups.slice(5).map((extra) => (
                      <Link
                        key={extra.id}
                        to={extra.to}
                        className="flex items-center justify-between text-xs py-1 text-[#543724]/80 hover:text-[#2A1C12]"
                      >
                        <span>{localizeMenuLabel(extra, locale)}</span>
                        <ChevronRight className="w-3.5 h-3.5" />
                      </Link>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </header>

      {/* Instant Quick Search Modal / Sheet */}
      {quickSearchOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/45 flex items-start justify-center pt-16 px-4"
          role="dialog"
          aria-modal="true"
          aria-label="Tìm kiếm nhanh"
          onClick={() => setQuickSearchOpen(false)}
        >
          <div
            className="w-full max-w-xl rounded-2xl bg-[#FFFDF8] p-4 shadow-xl space-y-3 bakera-fade-up"
            onClick={(e) => e.stopPropagation()}
          >
            <form onSubmit={handleQuickSearchSubmit} className="flex items-center gap-2">
              <div className="relative flex-1">
                <Search className="w-4 h-4 text-[#543724]/50 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  autoFocus
                  type="search"
                  value={quickSearchText}
                  onChange={(e) => setQuickSearchText(e.target.value)}
                  placeholder="Tìm bánh sinh nhật, croissant, ít đường, combo tiệc..."
                  className="w-full pl-10 pr-4 py-2.5 rounded-full border border-[#543724]/20 bg-white text-sm text-[#2A1C12] focus:outline-none focus:border-[#B88635]"
                />
              </div>
              <button
                type="submit"
                className="px-4 py-2.5 rounded-full bg-[#543724] text-[#FFFDF8] text-xs font-semibold cursor-pointer"
              >
                Tìm
              </button>
              <button
                type="button"
                onClick={() => setQuickSearchOpen(false)}
                aria-label="Đóng tìm kiếm"
                className="w-9 h-9 rounded-full hover:bg-[#F5EDE1] flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </form>
            <div className="flex flex-wrap gap-1.5 pt-1">
              {['Bánh sinh nhật', 'Croissant bơ Pháp', 'Sourdough', 'Tea break văn phòng', 'Nến & phụ kiện'].map((tag) => (
                <button
                  key={tag}
                  type="button"
                  onClick={() => {
                    recordSearchQuery(tag);
                    setQuickSearchOpen(false);
                    navigate(`/market?search=${encodeURIComponent(tag)}`);
                  }}
                  className="px-3 py-1.5 rounded-full bg-[#F5EDE1] text-xs font-medium text-[#543724] hover:bg-[#D4A657]/35 cursor-pointer"
                >
                  {tag}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Mobile Dynamic Grouped Drawer / Bottom Sheet */}
      {mobileMenuOpen && (
        <div
          className="fixed inset-0 z-50 lg:hidden bg-black/45 flex items-end sm:items-stretch sm:justify-start"
          role="dialog"
          aria-modal="true"
          aria-label="Danh mục điều hướng"
          onClick={() => setMobileMenuOpen(false)}
        >
          <div
            className="w-full sm:max-w-sm max-h-[86vh] sm:max-h-full bg-[#FFFDF8] rounded-t-3xl sm:rounded-none flex flex-col overflow-hidden bakera-sheet-in pb-safe"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="w-10 h-1 rounded-full bg-[#543724]/20 mx-auto mt-2.5 sm:hidden" />
            <div className="px-5 py-3.5 border-b border-[#543724]/10 flex items-center justify-between">
              <BakeraLogo variant="horizontal" size="sm" />
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                aria-label="Đóng danh mục"
                className="w-9 h-9 rounded-full hover:bg-[#F5EDE1] flex items-center justify-center cursor-pointer"
              >
                <X className="w-5 h-5 text-[#543724]" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto px-5 py-4 space-y-5">
              {/* Delivery Province selector */}
              <div className="flex items-center gap-2 px-3.5 py-2.5 rounded-2xl bg-[#FAF5EC] border border-[#543724]/10">
                <MapPin className="w-4 h-4 text-[#B88635] shrink-0" />
                <span className="text-xs text-[#543724]/70 shrink-0">Giao tại:</span>
                <select
                  value={deliveryCity}
                  onChange={(e) => setDeliveryCity(e.target.value)}
                  className="flex-1 text-xs font-semibold text-[#2A1C12] bg-transparent focus:outline-none"
                >
                  {VIETNAM_PROVINCES_34.map((p) => (
                    <option key={p.code} value={p.nameVi}>{p.nameVi}</option>
                  ))}
                </select>
              </div>

              {enabledGroups.map((group) => (
                <div key={group.id} className="space-y-2">
                  <Link
                    to={group.to}
                    className="flex items-center justify-between text-sm font-semibold text-[#2A1C12]"
                  >
                    <span>{localizeMenuLabel(group, locale)}</span>
                    <ChevronRight className="w-4 h-4 text-[#B88635]" />
                  </Link>
                  <div className="grid grid-cols-2 gap-1.5">
                    {group.children
                      .filter((c) => c.enabled)
                      .slice(0, 6)
                      .map((child) => (
                        <Link
                          key={child.id}
                          to={child.to}
                          className="px-3 py-2 rounded-xl bg-[#FAF5EC] text-xs text-[#543724] hover:bg-[#F5EDE1] truncate"
                        >
                          {localizeMenuLabel(child, locale)}
                        </Link>
                      ))}
                  </div>
                </div>
              ))}

              {/* Language selector */}
              <div className="pt-3 border-t border-[#543724]/10 space-y-2">
                <p className="text-xs font-semibold text-[#543724]/70 inline-flex items-center gap-1.5">
                  <Globe className="w-3.5 h-3.5" /> Ngôn ngữ hiển thị
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {LOCALE_OPTIONS.map((opt) => (
                    <button
                      key={opt.code}
                      type="button"
                      onClick={() => setLocale(opt.code)}
                      className={`px-3 py-1.5 rounded-full text-xs cursor-pointer ${
                        locale === opt.code
                          ? 'bg-[#543724] text-[#FFFDF8] font-semibold'
                          : 'bg-[#F5EDE1] text-[#543724]'
                      }`}
                    >
                      {opt.nativeName}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      <main className="flex-1">{children}</main>

      {/* Consumer-First Ecosystem Footer */}
      <footer onClick={handleAnchorScrollTop} className="bg-[#23160E] text-[#F5EDE1] mt-16 border-t border-[#D4A657]/25">
        <div className="max-w-[1320px] mx-auto px-4 sm:px-6 py-12 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-8">
          <div className="lg:col-span-2 space-y-4">
            <BakeraLogo variant="horizontal" theme="light" size="md" />
            <p className="text-sm text-[#F5EDE1]/80 max-w-sm leading-relaxed">
              {t.tagline} — Sàn thương mại điện tử chuyên ngành bánh đa thương hiệu, kết nối người tiêu dùng, tiệm bánh thủ công và nghệ nhân Việt Nam.
            </p>
            <div className="flex flex-wrap items-center gap-1.5 pt-1">
              <Globe className="w-4 h-4 text-[#D4A657] mr-1" />
              {LOCALE_OPTIONS.map((opt) => (
                <button
                  key={opt.code}
                  type="button"
                  onClick={() => setLocale(opt.code)}
                  className={`px-2.5 py-1 text-xs rounded-full transition-colors cursor-pointer whitespace-nowrap ${
                    locale === opt.code
                      ? 'bg-[#B88635] text-[#FFFDF8] font-semibold'
                      : 'text-[#F5EDE1]/75 hover:text-[#FFFDF8] bg-white/8'
                  }`}
                >
                  {opt.nativeName}
                </button>
              ))}
            </div>
            <div className="pt-2 flex items-center gap-4 text-xs text-[#F5EDE1]/80">
              {firebaseUser ? (
                <>
                  <span className="truncate">{firebaseUser.email}</span>
                  <button type="button" onClick={signOut} className="underline hover:text-[#D4A657] cursor-pointer shrink-0">
                    {t.navSignOut}
                  </button>
                </>
              ) : (
                <button
                  type="button"
                  onClick={signIn}
                  className="px-4 py-1.5 rounded-full border border-[#D4A657]/60 text-[#F5EDE1] hover:bg-[#B88635] transition-colors cursor-pointer"
                >
                  {t.navSignIn} (Google)
                </button>
              )}
            </div>
          </div>

          <div className="space-y-2.5 text-sm">
            <h3 className="font-semibold text-[#FFFDF8] mb-3">Mua sắm & Ưu đãi</h3>
            <ul className="space-y-2 text-[#F5EDE1]/75">
              <li><Link to="/market" className="hover:text-[#FFFDF8]">{t.navMarket}</Link></li>
              <li><Link to="/promotions" className="hover:text-[#FFFDF8] font-medium text-[#EBD29B]">Ưu đãi & Voucher</Link></li>
              <li><Link to="/moments" className="hover:text-[#FFFDF8]">Dịp lễ (20 dịp)</Link></li>
              <li><Link to="/party-planner" className="hover:text-[#FFFDF8]">Lập kế hoạch tiệc</Link></li>
              <li><Link to="/office" className="hover:text-[#FFFDF8]">Bánh văn phòng & Tea Break</Link></li>
              <li><Link to="/subscriptions" className="hover:text-[#FFFDF8]">Đặt bánh định kỳ</Link></li>
              <li><Link to="/fresh" className="hover:text-[#FFFDF8]">Giải cứu bánh tươi</Link></li>
              <li><Link to="/favorites" className="hover:text-[#FFFDF8]">Yêu thích & Lịch kỷ niệm</Link></li>
              <li><Link to="/cake-studio" className="hover:text-[#FFFDF8]">{t.navCakeStudio} (Phụ trợ)</Link></li>
            </ul>
          </div>

          <div className="space-y-2.5 text-sm">
            <h3 className="font-semibold text-[#FFFDF8] mb-3">Khám phá & Người bán</h3>
            <ul className="space-y-2 text-[#F5EDE1]/75">
              <li><Link to="/map" className="hover:text-[#FFFDF8]">{t.navMap}</Link></li>
              <li><Link to="/cake-request" className="hover:text-[#FFFDF8]">Đặt bánh theo yêu cầu</Link></li>
              <li><Link to="/services" className="hover:text-[#FFFDF8]">Dịch vụ ngành bánh</Link></li>
              <li><Link to="/workspace/dashboard" className="hover:text-[#FFFDF8]">Kênh người bán (ERP)</Link></li>
              <li><Link to="/workspace/pos" className="hover:text-[#FFFDF8]">{t.posTitle}</Link></li>
              <li><Link to="/tools" className="hover:text-[#FFFDF8]">{t.toolsTitle}</Link></li>
              <li><Link to="/recipes" className="hover:text-[#FFFDF8]">Thư viện công thức</Link></li>
              <li><Link to="/academy" className="hover:text-[#FFFDF8]">Học viện & Workshop</Link></li>
              <li><Link to="/account" className="hover:text-[#FFFDF8]">Tài khoản của tôi</Link></li>
            </ul>
          </div>

          <div className="space-y-2.5 text-sm">
            <h3 className="font-semibold text-[#FFFDF8] mb-3">Hệ sinh thái B2B</h3>
            <ul className="space-y-2 text-[#F5EDE1]/75">
              <li><Link to="/wholesale" className="hover:text-[#FFFDF8]">Mua sỉ B2B</Link></li>
              <li><Link to="/suppliers" className="hover:text-[#FFFDF8]">Nhà cung cấp nguyên liệu</Link></li>
              <li><Link to="/equipment" className="hover:text-[#FFFDF8]">Thiết bị & Bảo trì</Link></li>
              <li><Link to="/factories" className="hover:text-[#FFFDF8]">Gia công OEM / ODM</Link></li>
              <li><Link to="/franchise" className="hover:text-[#FFFDF8]">Nhượng quyền</Link></li>
              <li><Link to="/corporate-gifts" className="hover:text-[#FFFDF8]">Quà tặng doanh nghiệp</Link></li>
              <li><Link to="/passport/FP-SGL-261225-01" className="hover:text-[#FFFDF8]">Food Passport QR</Link></li>
              <li><Link to="/taxonomy" className="hover:text-[#FFFDF8]">Danh mục chuẩn</Link></li>
              <li><Link to="/experience" className="hover:text-[#FFFDF8] text-[#EBD29B]">Trung tâm Trải nghiệm</Link></li>
              <li><Link to="/admin" className="hover:text-[#FFFDF8]">Quản trị hệ thống</Link></li>
            </ul>
          </div>
        </div>
        <div className="border-t border-white/10 py-5 text-xs text-[#F5EDE1]/60">
          <div className="max-w-[1320px] mx-auto px-4 sm:px-6 flex flex-col sm:flex-row justify-between gap-2">
            <span>
              © 2026 BAKERA ·{' '}
              <span className="font-mono text-[#F5EDE1]/80">v{APP_VERSION}</span>{' '}
              <span className="text-[#F5EDE1]/50">({BUILD_DATE})</span>
            </span>
            <span>Việt Nam · VND · 6 ngôn ngữ</span>
          </div>
        </div>
      </footer>

      {/* Premium Mobile Bottom Navigation (5 destinations + safe-area inset + favorites badge) */}
      <nav
        onClick={handleAnchorScrollTop}
        className="lg:hidden fixed bottom-0 inset-x-0 z-30 bg-[#FFFDF8]/96 backdrop-blur-md border-t border-[#543724]/12 pb-safe"
        aria-label="Điều hướng nhanh di động"
      >
        <div className="grid grid-cols-5 h-14 items-center text-[10px] font-medium text-[#543724]/75">
          <Link
            to="/"
            className={`flex flex-col items-center justify-center gap-0.5 h-full ${location.pathname === '/' ? 'text-[#543724] font-semibold' : ''}`}
          >
            <Home className={`w-[18px] h-[18px] ${location.pathname === '/' ? 'text-[#B88635]' : ''}`} />
            <span>Trang chủ</span>
          </Link>
          <Link
            to="/market"
            className={`flex flex-col items-center justify-center gap-0.5 h-full ${location.pathname.startsWith('/market') ? 'text-[#543724] font-semibold' : ''}`}
          >
            <Compass className={`w-[18px] h-[18px] ${location.pathname.startsWith('/market') ? 'text-[#B88635]' : ''}`} />
            <span>Chợ bánh</span>
          </Link>
          <Link
            to="/map"
            className={`flex flex-col items-center justify-center gap-0.5 h-full ${location.pathname.startsWith('/map') ? 'text-[#543724] font-semibold' : ''}`}
          >
            <MapPin className={`w-[18px] h-[18px] ${location.pathname.startsWith('/map') ? 'text-[#B88635]' : ''}`} />
            <span>Gần tôi</span>
          </Link>
          <Link
            to="/favorites"
            className={`flex flex-col items-center justify-center gap-0.5 h-full relative ${location.pathname.startsWith('/favorites') ? 'text-[#543724] font-semibold' : ''}`}
          >
            <span className="relative">
              <Heart className={`w-[18px] h-[18px] ${location.pathname.startsWith('/favorites') ? 'text-[#B88635]' : ''}`} />
              {favorites.length > 0 && (
                <span className="absolute -top-1 -right-2 min-w-[14px] h-[14px] px-0.5 rounded-full bg-[#B88635] text-[#FFFDF8] text-[8px] font-mono flex items-center justify-center">
                  {favorites.length}
                </span>
              )}
            </span>
            <span>Yêu thích</span>
          </Link>
          <Link
            to="/account"
            className={`flex flex-col items-center justify-center gap-0.5 h-full ${location.pathname.startsWith('/account') ? 'text-[#543724] font-semibold' : ''}`}
          >
            <User className={`w-[18px] h-[18px] ${location.pathname.startsWith('/account') ? 'text-[#B88635]' : ''}`} />
            <span>Tài khoản</span>
          </Link>
        </div>
      </nav>

      {/* Slide-Over Multi-Vendor Cart & Checkout Drawer */}
      {cartOpen && (
        <div className="fixed inset-0 z-50 flex justify-end bg-black/45" onClick={() => setCartOpen(false)}>
          <div
            className="w-full max-w-md bg-[#FFFDF8] h-full flex flex-col shadow-2xl bakera-drawer-in pb-safe"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-5 py-4 border-b border-[#543724]/10 flex items-center justify-between">
              <div>
                <h2 className="font-editorial text-xl font-semibold text-[#543724]">{t.cartTitle}</h2>
                {vendorGroups.length > 1 && (
                  <p className="text-[11px] text-[#B88635]">
                    Tự động tách thành {vendorGroups.length} đơn theo từng tiệm bánh
                  </p>
                )}
              </div>
              <button
                type="button"
                onClick={() => setCartOpen(false)}
                className="w-9 h-9 rounded-full hover:bg-[#F5EDE1] text-[#543724] flex items-center justify-center cursor-pointer"
                aria-label="Đóng giỏ hàng"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-5 space-y-5">
              {orderConfirmation ? (
                <div className="py-8 text-center space-y-4">
                  <CheckCircle2 className="w-12 h-12 text-[#35483D] mx-auto" />
                  <h3 className="font-editorial text-2xl font-semibold text-[#543724]">
                    Lô đơn {orderConfirmation.batchCode}
                  </h3>
                  <div className="text-left space-y-2 border-y border-[#543724]/10 py-3">
                    {orderConfirmation.orders.map((o) => (
                      <div key={o.orderNumber} className="flex justify-between text-xs">
                        <span className="text-[#543724]">
                          <strong>{o.orderNumber}</strong> · {o.bakeryName}
                        </span>
                        <span className="font-mono font-semibold tabular-nums">{formatVnd(o.totalVnd, locale)}</span>
                      </div>
                    ))}
                  </div>
                  <p className="text-sm text-[#543724]/80">
                    Tổng cộng: <span className="font-mono font-semibold">{formatVnd(orderConfirmation.grandTotalVnd, locale)}</span>
                  </p>
                  <p className="text-xs text-[#543724]/65">
                    {orderConfirmation.isSimulated
                      ? 'Đơn hàng mô phỏng cô lập (Experience Mode) — không phát sinh thu tiền thật.'
                      : 'Đơn hàng đã được ghi nhận trên hệ thống.'}
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setCartOpen(false);
                      navigate('/account');
                    }}
                    className="px-6 py-2.5 rounded-full bg-[#543724] text-[#FFFDF8] text-sm font-medium cursor-pointer"
                  >
                    Theo dõi đơn hàng
                  </button>
                </div>
              ) : cart.length === 0 ? (
                <div className="py-16 text-center space-y-3">
                  <p className="text-sm text-[#543724]/70">{t.cartEmpty}</p>
                  <Link
                    to="/market"
                    onClick={() => setCartOpen(false)}
                    className="inline-block px-5 py-2.5 rounded-full bg-[#543724] text-[#FFFDF8] text-xs font-semibold"
                  >
                    Khám phá bánh tươi
                  </Link>
                </div>
              ) : (
                <>
                  <div className="space-y-4">
                    {vendorGroups.map((group) => (
                      <div key={group.organizationId} className="border border-[#543724]/12 rounded-2xl overflow-hidden bg-white">
                        <div className="px-3.5 py-2.5 bg-[#FAF5EC] flex items-center justify-between text-xs">
                          <span className="font-semibold text-[#543724] truncate">{group.bakeryName}</span>
                          {fulfillmentType === 'delivery' && (
                            <span className="font-mono text-[#543724]/70 whitespace-nowrap ml-2">
                              Phí giao: {formatVnd(group.deliveryFeeVnd, locale)}
                            </span>
                          )}
                        </div>
                        <div className="divide-y divide-[#543724]/8 px-3.5">
                          {group.items.map((item) => (
                            <div key={`${item.productId}-${item.variantSummary}`} className="py-3 flex gap-3">
                              <div className="w-14 h-14 rounded-xl overflow-hidden shrink-0 bg-[#F5EDE1]">
                                <SafeImage src={item.imageUrl} alt={item.name} />
                              </div>
                              <div className="flex-1 min-w-0">
                                <p className="text-xs font-semibold text-[#2A1C12] truncate">{item.name}</p>
                                <p className="text-[11px] text-[#543724]/65 truncate">{item.variantSummary}</p>
                                <div className="mt-1.5 flex items-center justify-between">
                                  <span className="text-xs font-mono font-semibold text-[#543724] tabular-nums">
                                    {formatVnd(item.unitPriceVnd * item.quantity, locale)}
                                  </span>
                                  <div className="inline-flex items-center border border-[#543724]/18 rounded-full">
                                    <button
                                      type="button"
                                      onClick={() => updateCartQty(item.productId, item.variantSummary, item.quantity - 1)}
                                      className="p-1.5 hover:bg-[#F5EDE1] rounded-l-full cursor-pointer"
                                      aria-label="Giảm số lượng"
                                    >
                                      <Minus className="w-3 h-3" />
                                    </button>
                                    <span className="px-2 text-xs font-mono tabular-nums">{item.quantity}</span>
                                    <button
                                      type="button"
                                      onClick={() => updateCartQty(item.productId, item.variantSummary, item.quantity + 1)}
                                      className="p-1.5 hover:bg-[#F5EDE1] rounded-r-full cursor-pointer"
                                      aria-label="Tăng số lượng"
                                    >
                                      <Plus className="w-3 h-3" />
                                    </button>
                                  </div>
                                </div>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Voucher Code Input */}
                  <div className="space-y-1.5 pt-1">
                    <div className="flex gap-2">
                      <div className="relative flex-1">
                        <Tag className="w-3.5 h-3.5 text-[#B88635] absolute left-3 top-1/2 -translate-y-1/2" />
                        <input
                          value={voucherCode}
                          onChange={(e) => setVoucherCode(e.target.value)}
                          placeholder="Mã ưu đãi (vd: BAKERA50)"
                          className="w-full pl-8 pr-3 py-2 text-xs rounded-full border border-[#543724]/20 bg-white focus:outline-none focus:border-[#B88635] uppercase"
                        />
                      </div>
                      <button
                        type="button"
                        onClick={handleApplyVoucher}
                        className="px-4 py-2 text-xs font-semibold rounded-full bg-[#F5EDE1] text-[#543724] hover:bg-[#D4A657]/35 cursor-pointer whitespace-nowrap"
                      >
                        Áp dụng
                      </button>
                    </div>
                    {voucherState && (
                      <p className={`text-[11px] ${voucherState.valid ? 'text-[#35483D]' : 'text-[#8B261D]'}`}>
                        {voucherState.message}
                      </p>
                    )}
                    <div className="flex flex-wrap items-center justify-between gap-2 pt-1 text-[11px]">
                      <span className="text-[#543724]/65">Cần thêm nến, thiệp hoặc bánh ăn kèm?</span>
                      <Link
                        to="/market/Party%20Accessories"
                        onClick={() => setCartOpen(false)}
                        className="font-semibold text-[#8F651D] underline"
                      >
                        Xem phụ kiện tiệc →
                      </Link>
                    </div>
                  </div>

                  <form onSubmit={handleCheckout} className="space-y-3 pt-4 border-t border-[#543724]/10">
                    <div className="grid grid-cols-2 gap-1.5 p-1 bg-[#F5EDE1] rounded-full">
                      <button
                        type="button"
                        onClick={() => setFulfillmentType('delivery')}
                        className={`py-2 text-xs font-medium rounded-full cursor-pointer transition-colors ${
                          fulfillmentType === 'delivery' ? 'bg-[#FFFDF8] text-[#543724] shadow-sm' : 'text-[#543724]/70'
                        }`}
                      >
                        Giao lạnh tận nơi
                      </button>
                      <button
                        type="button"
                        onClick={() => setFulfillmentType('pickup')}
                        className={`py-2 text-xs font-medium rounded-full cursor-pointer transition-colors ${
                          fulfillmentType === 'pickup' ? 'bg-[#FFFDF8] text-[#543724] shadow-sm' : 'text-[#543724]/70'
                        }`}
                      >
                        Nhận tại tiệm
                      </button>
                    </div>

                    {capabilities.canCreateDemoOrder && (
                      <label className="block space-y-1 text-[11px] text-[#543724]/75">
                        <span>Kịch bản thanh toán mô phỏng (Experience Mode)</span>
                        <select
                          value={demoPaymentOutcome}
                          onChange={(e) => setDemoPaymentOutcome(e.target.value as DemoPaymentOutcome)}
                          className="w-full px-3 py-2 text-xs rounded-xl border border-[#543724]/20 bg-white"
                        >
                          <option value="success">Thành công (tạo đơn + tách nhà bán)</option>
                          <option value="failure">Thất bại (giữ giỏ để thử lại)</option>
                          <option value="timeout">Timeout cổng thanh toán</option>
                          <option value="cancel">Khách hủy thanh toán</option>
                        </select>
                      </label>
                    )}

                    <input
                      required
                      value={customerName}
                      onChange={(e) => setCustomerName(e.target.value)}
                      placeholder="Họ tên người nhận"
                      className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-[#543724]/20 bg-white focus:outline-none focus:border-[#B88635]"
                    />
                    <input
                      required
                      value={customerPhone}
                      onChange={(e) => setCustomerPhone(e.target.value)}
                      placeholder="Số điện thoại liên hệ"
                      className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-[#543724]/20 bg-white focus:outline-none focus:border-[#B88635]"
                    />
                    {fulfillmentType === 'delivery' && (
                      <input
                        required
                        value={deliveryAddress}
                        onChange={(e) => setDeliveryAddress(e.target.value)}
                        placeholder="Địa chỉ giao bánh (Số nhà, Đường, Quận/Huyện)"
                        className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-[#543724]/20 bg-white focus:outline-none focus:border-[#B88635]"
                      />
                    )}

                    <select
                      value={paymentMethod}
                      onChange={(e) => setPaymentMethod(e.target.value as 'qr_payos_demo' | 'cash')}
                      className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-[#543724]/20 bg-white"
                    >
                      <option value="qr_payos_demo">VietQR PayOS (Demo Mode)</option>
                      <option value="cash">Thanh toán khi nhận hàng (COD)</option>
                    </select>

                    <div className="space-y-1.5 text-sm pt-2 border-t border-[#543724]/10">
                      <div className="flex justify-between text-[#543724]/75">
                        <span>{t.subtotal}</span>
                        <span className="font-mono tabular-nums">{formatVnd(subtotalVnd, locale)}</span>
                      </div>
                      <div className="flex justify-between text-[#543724]/75">
                        <span>{t.deliveryFee} ({vendorGroups.length} tiệm)</span>
                        <span className="font-mono tabular-nums">{formatVnd(deliveryFeeVnd, locale)}</span>
                      </div>
                      {discountVnd > 0 && (
                        <div className="flex justify-between text-[#35483D]">
                          <span>Giảm giá ưu đãi</span>
                          <span className="font-mono tabular-nums">-{formatVnd(discountVnd, locale)}</span>
                        </div>
                      )}
                      <div className="flex justify-between text-[#543724]/75">
                        <span>VAT (8%)</span>
                        <span className="font-mono tabular-nums">{formatVnd(taxVnd, locale)}</span>
                      </div>
                      <div className="flex justify-between font-semibold text-base text-[#543724] pt-2 border-t border-[#543724]/10">
                        <span>{t.total}</span>
                        <span className="font-mono tabular-nums">{formatVnd(grandTotalVnd, locale)}</span>
                      </div>
                    </div>

                    <p className="text-[11px] text-[#543724]/65">
                      {capabilities.checkoutDisabled
                        ? capabilities.readOnlyReason || 'Đặt hàng đang tạm khóa để bảo vệ an toàn hệ thống.'
                        : capabilities.canAcceptRealPayment
                          ? 'Thanh toán trực tuyến bảo mật theo đơn hàng thực tế.'
                          : t.demoPaymentLabel}
                    </p>

                    <button
                      type="submit"
                      disabled={checkingOut || capabilities.checkoutDisabled}
                      className="w-full py-3 rounded-full bg-[#543724] text-[#FFFDF8] font-semibold text-sm hover:bg-[#3E281A] disabled:opacity-50 cursor-pointer"
                    >
                      {checkingOut
                        ? 'Đang xử lý...'
                        : capabilities.checkoutDisabled
                          ? 'Đặt hàng tạm khóa'
                          : capabilities.canCreateDemoOrder
                            ? 'Đặt đơn mô phỏng ngay'
                            : t.checkoutNow}
                    </button>
                  </form>
                </>
              )}
            </div>
          </div>
        </div>
      )}

      {toast && (
        <div
          role="status"
          className={`fixed bottom-20 lg:bottom-6 right-4 sm:right-6 z-50 px-4 py-2.5 rounded-full text-xs sm:text-sm font-medium shadow-lg ${
            toast.tone === 'error'
              ? 'bg-[#8B261D] text-white'
              : toast.tone === 'info'
                ? 'bg-[#35483D] text-[#FFFDF8]'
                : 'bg-[#543724] text-[#FFFDF8]'
          }`}
        >
          {toast.message}
        </div>
      )}
    </div>
  );
};
