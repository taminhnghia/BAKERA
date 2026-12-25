import React, { useEffect, useMemo, useState } from 'react';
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
} from 'lucide-react';
import { BakeraLogo } from './BakeraLogo.tsx';
import { SafeImage } from './SafeImage.tsx';
import { useApp, type CartItem } from '../context/AppContext.tsx';
import { formatVnd, LOCALE_OPTIONS } from '../domain/i18n.ts';
import { authFetch } from '../lib/firebase.ts';
import { APP_VERSION, BUILD_DATE } from '../config/version.ts';
import { trackEvent } from '../lib/analytics.ts';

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
    deliveryAddress: savedAddress,
    firebaseUser,
    signIn,
    signOut,
    toast,
    showToast,
  } = useApp();
  const location = useLocation();
  const navigate = useNavigate();

  // SECURITY / PRIVACY: Never hardcode fake sample customer PII defaults
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [deliveryAddress, setDeliveryAddress] = useState('');
  const [fulfillmentType, setFulfillmentType] = useState<'delivery' | 'pickup'>('delivery');
  const [paymentMethod, setPaymentMethod] = useState<'qr_payos_demo' | 'cash'>('qr_payos_demo');
  const [voucherCode, setVoucherCode] = useState('');
  const [voucherState, setVoucherState] = useState<{ valid: boolean; discountVnd: number; message: string } | null>(null);
  const [checkingOut, setCheckingOut] = useState(false);
  const [orderConfirmation, setOrderConfirmation] = useState<{
    batchCode: string;
    orders: Array<{ orderNumber: string; bakeryName: string; totalVnd: number }>;
    grandTotalVnd: number;
  } | null>(null);

  useEffect(() => {
    if (profile?.fullName && !customerName) setCustomerName(profile.fullName);
  }, [profile?.fullName, customerName]);

  useEffect(() => {
    if (savedAddress && !deliveryAddress) setDeliveryAddress(savedAddress);
  }, [savedAddress, deliveryAddress]);

  // Multi-Vendor Grouping (fixes single-vendor checkout bug)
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

  // Strict 3-zone top bar: single wordmark, 5 concise single-line links, 1 primary action
  const navLinks = [
    { to: '/market', label: t.navMarket },
    { to: '/promotions', label: 'Ưu đãi' },
    { to: '/moments', label: 'Dịp lễ' },
    { to: '/office', label: 'Văn phòng' },
    { to: '/map', label: t.navMap },
  ];

  const handleAnchorScrollTop = (e: React.MouseEvent<HTMLElement>) => {
    const anchor = (e.target as HTMLElement).closest('a');
    if (anchor) {
      window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#FFFDF8] text-[#2A1C12] pb-14 lg:pb-0">
      {/* Clean 3-Zone Top Navigation Bar */}
      <header
        onClick={handleAnchorScrollTop}
        className="sticky top-0 z-40 bg-[#FFFCF4]/95 backdrop-blur-md border-b border-[#D4A657]/30 shadow-[0_2px_16px_-10px_rgba(169,121,45,0.25)]"
      >
        <div className="max-w-[1320px] mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-6">
          <Link to="/" className="focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B98246] rounded shrink-0">
            <BakeraLogo variant="horizontal" size="md" />
          </Link>

          <nav className="hidden lg:flex items-center gap-7 text-sm font-medium text-[#543724]/80" aria-label="Main navigation">
            {navLinks.map((link) => {
              const active =
                location.pathname === link.to ||
                (link.to !== '/' && location.pathname.startsWith(link.to));
              return (
                <Link
                  key={link.to}
                  to={link.to}
                  className={`whitespace-nowrap shrink-0 py-1 transition-colors border-b-2 ${
                    active
                      ? 'text-[#543724] border-[#B98246] font-semibold'
                      : 'border-transparent hover:text-[#543724] hover:border-[#543724]/30'
                  }`}
                >
                  {link.label}
                </Link>
              );
            })}
          </nav>

          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            <Link
              to="/favorites"
              className="hidden sm:inline-flex items-center justify-center p-2 rounded-lg text-[#543724] hover:bg-[#F5EDE1] transition-colors relative"
              aria-label="Yêu thích"
              title={`Yêu thích (${favorites.length})`}
            >
              <Heart className="w-4 h-4" />
              {favorites.length > 0 && (
                <span className="absolute -top-0.5 -right-0.5 min-w-[16px] h-4 px-1 rounded-full bg-[#B88635] text-white text-[10px] font-mono flex items-center justify-center">
                  {favorites.length}
                </span>
              )}
            </Link>
            <button
              type="button"
              onClick={() => {
                setOrderConfirmation(null);
                setCartOpen(true);
              }}
              className="inline-flex items-center gap-2 px-3.5 sm:px-4 py-2 rounded-lg gold-cta text-sm font-medium whitespace-nowrap shrink-0 cursor-pointer"
            >
              <ShoppingBag className="w-4 h-4 text-[#EBD29B]" />
              <span className="tabular-nums">
                {t.cartTitle.split(' ')[0]} ({totalItems})
              </span>
            </button>
          </div>
        </div>
      </header>

      <main className="flex-1">{children}</main>

      {/* Consumer-First Ecosystem Footer */}
      <footer onClick={handleAnchorScrollTop} className="bg-[#23160E] text-[#F7EFE0] mt-20 border-t border-[#D4A657]/35">
        <div className="max-w-[1320px] mx-auto px-4 sm:px-6 py-14 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-10">
          <div className="lg:col-span-2 space-y-4">
            <BakeraLogo variant="horizontal" theme="light" size="md" />
            <p className="text-sm text-[#F5EDE1]/80 max-w-sm leading-relaxed">
              {t.tagline} — Sàn thương mại điện tử chuyên ngành bánh đa thương hiệu, kết nối người tiêu dùng, tiệm bánh thủ công và nghệ nhân Việt Nam.
            </p>
            <div className="flex flex-wrap items-center gap-2 pt-2">
              <Globe className="w-4 h-4 text-[#B98246]" />
              {LOCALE_OPTIONS.map((opt) => (
                <button
                  key={opt.code}
                  type="button"
                  onClick={() => setLocale(opt.code)}
                  className={`px-2.5 py-1 text-xs rounded transition-colors cursor-pointer whitespace-nowrap ${
                    locale === opt.code
                      ? 'bg-[#B98246] text-[#FFFDF8] font-semibold'
                      : 'text-[#F5EDE1]/75 hover:text-[#FFFDF8] bg-white/5'
                  }`}
                >
                  {opt.nativeName}
                </button>
              ))}
            </div>
            <div className="pt-2 flex items-center gap-4 text-xs text-[#F5EDE1]/80">
              {firebaseUser ? (
                <>
                  <span>{firebaseUser.email}</span>
                  <button type="button" onClick={signOut} className="underline hover:text-[#B98246] cursor-pointer">
                    {t.navSignOut}
                  </button>
                </>
              ) : (
                <button
                  type="button"
                  onClick={signIn}
                  className="px-3.5 py-1.5 rounded border border-[#B98246] text-[#F5EDE1] hover:bg-[#B98246] transition-colors cursor-pointer"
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
              © 2026 BAKERA — Consumer-First Bakery Marketplace ·{' '}
              <span className="font-mono text-[#F5EDE1]/80">v{APP_VERSION}</span>{' '}
              <span className="text-[#F5EDE1]/50">({BUILD_DATE})</span>
            </span>
            <span>Asia/Ho_Chi_Minh · VND · 6 Languages (VI / EN / 中文 / 日本語 / 한국어 / ES)</span>
          </div>
        </div>
      </footer>

      {/* Mobile Bottom Navigation (5 core consumer routes, h-14 = 56px <= 15% cap) */}
      <nav
        onClick={handleAnchorScrollTop}
        className="lg:hidden fixed bottom-0 inset-x-0 z-30 bg-[#FFFDF8]/95 backdrop-blur border-t border-[#543724]/15 h-14 flex items-center justify-around px-1 text-[11px] font-medium text-[#543724]"
        aria-label="Mobile navigation"
      >
        <Link to="/" className={`flex flex-col items-center gap-0.5 px-2 py-1 ${location.pathname === '/' ? 'text-[#B88635] font-semibold' : ''}`}>
          <Home className="w-4 h-4" />
          <span>Trang chủ</span>
        </Link>
        <Link to="/market" className={`flex flex-col items-center gap-0.5 px-2 py-1 ${location.pathname.startsWith('/market') ? 'text-[#B88635] font-semibold' : ''}`}>
          <Compass className="w-4 h-4" />
          <span>Khám phá</span>
        </Link>
        <Link to="/map" className={`flex flex-col items-center gap-0.5 px-2 py-1 ${location.pathname.startsWith('/map') ? 'text-[#B88635] font-semibold' : ''}`}>
          <MapPin className="w-4 h-4" />
          <span>Bản đồ</span>
        </Link>
        <Link to="/favorites" className={`flex flex-col items-center gap-0.5 px-2 py-1 ${location.pathname.startsWith('/favorites') ? 'text-[#B88635] font-semibold' : ''}`}>
          <Heart className="w-4 h-4" />
          <span>Yêu thích</span>
        </Link>
        <Link to="/account" className={`flex flex-col items-center gap-0.5 px-2 py-1 ${location.pathname.startsWith('/account') ? 'text-[#B88635] font-semibold' : ''}`}>
          <User className="w-4 h-4" />
          <span>Tài khoản</span>
        </Link>
      </nav>

      {/* Slide-Over Multi-Vendor Cart & Checkout Drawer */}
      {cartOpen && (
        <div className="fixed inset-0 z-50 flex justify-end bg-black/45">
          <div className="w-full max-w-md bg-[#FFFDF8] h-full flex flex-col shadow-2xl">
            <div className="px-6 py-4 border-b border-[#543724]/10 flex items-center justify-between">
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
                className="p-2 rounded-lg hover:bg-[#F5EDE1] text-[#543724] cursor-pointer"
                aria-label="Close cart"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-6 space-y-5">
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
                  <p className="text-xs text-[#543724]/65">{t.demoPaymentLabel}</p>
                  <button
                    type="button"
                    onClick={() => {
                      setCartOpen(false);
                      navigate('/account');
                    }}
                    className="px-5 py-2.5 rounded-lg bg-[#543724] text-[#FFFDF8] text-sm font-medium cursor-pointer"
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
                    className="inline-block px-4 py-2 rounded-lg bg-[#543724] text-[#FFFDF8] text-xs font-medium"
                  >
                    Khám phá bánh tươi
                  </Link>
                </div>
              ) : (
                <>
                  {/* Grouped by Vendor */}
                  <div className="space-y-4">
                    {vendorGroups.map((group) => (
                      <div key={group.organizationId} className="border border-[#543724]/12 rounded-xl overflow-hidden bg-white">
                        <div className="px-3.5 py-2 bg-[#F5EDE1]/65 flex items-center justify-between text-xs">
                          <span className="font-semibold text-[#543724] truncate">{group.bakeryName}</span>
                          {fulfillmentType === 'delivery' && (
                            <span className="font-mono text-[#543724]/70 whitespace-nowrap ml-2">
                              Phí giao: {formatVnd(group.deliveryFeeVnd, locale)}
                            </span>
                          )}
                        </div>
                        <div className="divide-y divide-[#543724]/10 px-3.5">
                          {group.items.map((item) => (
                            <div key={`${item.productId}-${item.variantSummary}`} className="py-3 flex gap-3">
                              <div className="w-14 h-14 rounded-lg overflow-hidden shrink-0 bg-[#F5EDE1]">
                                <SafeImage src={item.imageUrl} alt={item.name} />
                              </div>
                              <div className="flex-1 min-w-0">
                                <p className="text-xs font-semibold text-[#2A1C12] truncate">{item.name}</p>
                                <p className="text-[11px] text-[#543724]/65 truncate">{item.variantSummary}</p>
                                <div className="mt-1.5 flex items-center justify-between">
                                  <span className="text-xs font-mono font-semibold text-[#543724] tabular-nums">
                                    {formatVnd(item.unitPriceVnd * item.quantity, locale)}
                                  </span>
                                  <div className="inline-flex items-center border border-[#543724]/20 rounded-md">
                                    <button
                                      type="button"
                                      onClick={() => updateCartQty(item.productId, item.variantSummary, item.quantity - 1)}
                                      className="p-1 hover:bg-[#F5EDE1] cursor-pointer"
                                      aria-label="Decrease quantity"
                                    >
                                      <Minus className="w-3 h-3" />
                                    </button>
                                    <span className="px-2 text-xs font-mono tabular-nums">{item.quantity}</span>
                                    <button
                                      type="button"
                                      onClick={() => updateCartQty(item.productId, item.variantSummary, item.quantity + 1)}
                                      className="p-1 hover:bg-[#F5EDE1] cursor-pointer"
                                      aria-label="Increase quantity"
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
                  <div className="space-y-1.5 pt-2">
                    <div className="flex gap-2">
                      <div className="relative flex-1">
                        <Tag className="w-3.5 h-3.5 text-[#B88635] absolute left-3 top-1/2 -translate-y-1/2" />
                        <input
                          value={voucherCode}
                          onChange={(e) => setVoucherCode(e.target.value)}
                          placeholder="Mã ưu đãi (vd: BAKERA50)"
                          className="w-full pl-8 pr-3 py-2 text-xs rounded-lg border border-[#543724]/20 bg-white focus:outline-none focus:border-[#B98246] uppercase"
                        />
                      </div>
                      <button
                        type="button"
                        onClick={handleApplyVoucher}
                        className="px-3.5 py-2 text-xs font-medium rounded-lg border border-[#543724]/25 bg-[#F5EDE1] text-[#543724] hover:bg-[#EBD29B]/50 cursor-pointer whitespace-nowrap"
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
                        className="font-semibold text-[#8A5A19] underline"
                      >
                        Xem phụ kiện tiệc →
                      </Link>
                    </div>
                  </div>

                  <form onSubmit={handleCheckout} className="space-y-3 pt-4 border-t border-[#543724]/10">
                    <div className="grid grid-cols-2 gap-2 p-1 bg-[#F5EDE1] rounded-lg">
                      <button
                        type="button"
                        onClick={() => setFulfillmentType('delivery')}
                        className={`py-1.5 text-xs font-medium rounded-md cursor-pointer ${
                          fulfillmentType === 'delivery' ? 'bg-[#FFFDF8] text-[#543724] shadow-sm' : 'text-[#543724]/70'
                        }`}
                      >
                        Giao lạnh tận nơi
                      </button>
                      <button
                        type="button"
                        onClick={() => setFulfillmentType('pickup')}
                        className={`py-1.5 text-xs font-medium rounded-md cursor-pointer ${
                          fulfillmentType === 'pickup' ? 'bg-[#FFFDF8] text-[#543724] shadow-sm' : 'text-[#543724]/70'
                        }`}
                      >
                        Nhận tại tiệm
                      </button>
                    </div>

                    <input
                      required
                      value={customerName}
                      onChange={(e) => setCustomerName(e.target.value)}
                      placeholder="Họ tên người nhận"
                      className="w-full px-3 py-2 text-sm rounded-lg border border-[#543724]/20 bg-white focus:outline-none focus:border-[#B98246]"
                    />
                    <input
                      required
                      value={customerPhone}
                      onChange={(e) => setCustomerPhone(e.target.value)}
                      placeholder="Số điện thoại liên hệ"
                      className="w-full px-3 py-2 text-sm rounded-lg border border-[#543724]/20 bg-white focus:outline-none focus:border-[#B98246]"
                    />
                    {fulfillmentType === 'delivery' && (
                      <input
                        required
                        value={deliveryAddress}
                        onChange={(e) => setDeliveryAddress(e.target.value)}
                        placeholder="Địa chỉ giao bánh (Số nhà, Đường, Quận/Huyện)"
                        className="w-full px-3 py-2 text-sm rounded-lg border border-[#543724]/20 bg-white focus:outline-none focus:border-[#B98246]"
                      />
                    )}

                    <select
                      value={paymentMethod}
                      onChange={(e) => setPaymentMethod(e.target.value as 'qr_payos_demo' | 'cash')}
                      className="w-full px-3 py-2 text-sm rounded-lg border border-[#543724]/20 bg-white"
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

                    <p className="text-[11px] text-[#543724]/65">{t.demoPaymentLabel}</p>

                    <button
                      type="submit"
                      disabled={checkingOut}
                      className="w-full py-3 rounded-lg bg-[#543724] text-[#FFFDF8] font-medium text-sm hover:bg-[#3F281A] disabled:opacity-50 cursor-pointer"
                    >
                      {checkingOut ? 'Đang xử lý...' : t.checkoutNow}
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
          className={`fixed bottom-20 lg:bottom-6 right-6 z-50 px-4 py-3 rounded-lg text-sm font-medium shadow-lg ${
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
