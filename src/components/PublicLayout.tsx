import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { ShoppingBag, X, Plus, Minus, CheckCircle2, Globe } from 'lucide-react';
import { BakeraLogo } from './BakeraLogo.tsx';
import { SafeImage } from './SafeImage.tsx';
import { useApp } from '../context/AppContext.tsx';
import { formatVnd, LOCALE_OPTIONS } from '../domain/i18n.ts';
import { authFetch } from '../lib/firebase.ts';
import { APP_VERSION, BUILD_DATE } from '../config/version.ts';

export const PublicLayout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const {
    t,
    locale,
    setLocale,
    cart,
    cartOpen,
    setCartOpen,
    updateCartQty,
    clearCart,
    firebaseUser,
    signIn,
    signOut,
    toast,
    showToast,
  } = useApp();
  const location = useLocation();
  const navigate = useNavigate();

  const [customerName, setCustomerName] = useState('Nguyễn Minh Khang');
  const [customerPhone, setCustomerPhone] = useState('0908 456 789');
  const [deliveryAddress, setDeliveryAddress] = useState('42 Lý Tự Trọng, Quận 1, TP. Hồ Chí Minh');
  const [fulfillmentType, setFulfillmentType] = useState<'delivery' | 'pickup'>('delivery');
  const [paymentMethod, setPaymentMethod] = useState<'qr_payos_demo' | 'cash'>('qr_payos_demo');
  const [checkingOut, setCheckingOut] = useState(false);
  const [orderConfirmation, setOrderConfirmation] = useState<{ orderNumber: string; totalVnd: number } | null>(null);

  const totalItems = cart.reduce((s, c) => s + c.quantity, 0);
  const subtotalVnd = cart.reduce((s, c) => s + c.unitPriceVnd * c.quantity, 0);
  const deliveryFeeVnd = fulfillmentType === 'delivery' && subtotalVnd > 0 ? 49000 : 0;
  const taxVnd = Math.round(subtotalVnd * 0.08);
  const grandTotalVnd = subtotalVnd + deliveryFeeVnd + taxVnd;

  const handleCheckout = async (e: React.FormEvent) => {
    e.preventDefault();
    if (cart.length === 0) return;
    setCheckingOut(true);
    try {
      const res = await authFetch('/api/orders', {
        method: 'POST',
        body: JSON.stringify({
          organizationId: cart[0].organizationId || 1,
          customerName,
          customerPhone,
          channel: cart.some((c) => c.isRescue) ? 'rescue' : 'marketplace',
          paymentMethod,
          fulfillmentType,
          deliveryAddress: fulfillmentType === 'delivery' ? deliveryAddress : 'Nhận tại cửa hàng',
          items: cart.map((c) => ({
            productId: c.productId,
            productName: c.name,
            variantSummary: c.variantSummary,
            quantity: c.quantity,
            unitPriceVnd: c.unitPriceVnd,
          })),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        showToast(data.error || 'Không thể tạo đơn hàng.', 'error');
      } else {
        setOrderConfirmation({
          orderNumber: data.order.orderNumber,
          totalVnd: data.order.totalVnd,
        });
        clearCart();
        showToast(`Đã xác nhận đơn hàng ${data.order.orderNumber}`, 'success');
      }
    } catch {
      showToast('Lỗi kết nối khi thanh toán.', 'error');
    } finally {
      setCheckingOut(false);
    }
  };

  const navLinks = [
    { to: '/market', label: t.navMarket },
    { to: '/map', label: t.navMap },
    { to: '/cake-studio', label: t.navCakeStudio },
    { to: '/corporate-gifts', label: 'Quà tặng & Tiệc' },
    { to: '/services', label: 'Dịch vụ' },
  ];

  const handleAnchorScrollTop = (e: React.MouseEvent<HTMLElement>) => {
    const anchor = (e.target as HTMLElement).closest('a');
    if (anchor) {
      window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#FFFDF8] text-[#2A1C12]">
      {/* Strict 3-Zone Top Bar Contract */}
      <header
        onClick={handleAnchorScrollTop}
        className="sticky top-0 z-40 bg-[#FFFCF4]/95 backdrop-blur-md border-b border-[#D4A657]/30 shadow-[0_2px_16px_-10px_rgba(169,121,45,0.25)]"
      >
        <div className="max-w-[1320px] mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-8">
          {/* Zone 1: Single-element brand wordmark */}
          <Link to="/" className="focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B98246] rounded">
            <BakeraLogo variant="horizontal" size="md" />
          </Link>

          {/* Zone 2: 5 concise single-line nav links */}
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

          {/* Zone 3: 1 primary action (Shopping Bag opens slide-over checkout) */}
          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => {
                setOrderConfirmation(null);
                setCartOpen(true);
              }}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg gold-cta text-sm font-medium whitespace-nowrap shrink-0 cursor-pointer"
            >
              <ShoppingBag className="w-4 h-4 text-[#EBD29B]" />
              <span className="tabular-nums">
                {t.cartTitle.split(' ')[0]} ({totalItems})
              </span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1">{children}</main>

      {/* Comprehensive Ecosystem Footer */}
      <footer onClick={handleAnchorScrollTop} className="bg-[#23160E] text-[#F7EFE0] mt-20 border-t border-[#D4A657]/35">
        <div className="max-w-[1320px] mx-auto px-4 sm:px-6 py-14 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-10">
          <div className="lg:col-span-2 space-y-4">
            <BakeraLogo variant="horizontal" theme="light" size="md" />
            <p className="text-sm text-[#F5EDE1]/80 max-w-sm leading-relaxed">
              {t.tagline} — Global Bakery Industry Ecosystem. Business · Artistry · Knowledge · Excellence · Responsibility · Advancement.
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
            <h3 className="font-semibold text-[#FFFDF8] mb-3">Mua sắm & Khám phá</h3>
            <ul className="space-y-2 text-[#F5EDE1]/75">
              <li><Link to="/market" className="hover:text-[#FFFDF8]">{t.navMarket}</Link></li>
              <li><Link to="/map" className="hover:text-[#FFFDF8]">{t.navMap}</Link></li>
              <li><Link to="/cake-studio" className="hover:text-[#FFFDF8]">{t.navCakeStudio}</Link></li>
              <li><Link to="/cake-request" className="hover:text-[#FFFDF8]">Đặt bánh theo yêu cầu</Link></li>
              <li><Link to="/fresh" className="hover:text-[#FFFDF8]">Giải cứu bánh tươi</Link></li>
              <li><Link to="/corporate-gifts" className="hover:text-[#FFFDF8]">Quà tặng & Tiệc</Link></li>
              <li><Link to="/services" className="hover:text-[#FFFDF8]">Dịch vụ ngành bánh</Link></li>
              <li><Link to="/promotions" className="hover:text-[#FFFDF8]">Ưu đãi & Voucher</Link></li>
              <li><Link to="/account" className="hover:text-[#FFFDF8]">Tài khoản của tôi</Link></li>
            </ul>
          </div>

          <div className="space-y-2.5 text-sm">
            <h3 className="font-semibold text-[#FFFDF8] mb-3">Dành cho Tiệm bánh</h3>
            <ul className="space-y-2 text-[#F5EDE1]/75">
              <li><Link to="/workspace/dashboard" className="hover:text-[#FFFDF8]">Kênh người bán (ERP)</Link></li>
              <li><Link to="/workspace/pos" className="hover:text-[#FFFDF8]">{t.posTitle}</Link></li>
              <li><Link to="/tools" className="hover:text-[#FFFDF8]">{t.toolsTitle}</Link></li>
              <li><Link to="/recipes" className="hover:text-[#FFFDF8]">Thư viện công thức</Link></li>
              <li><Link to="/academy" className="hover:text-[#FFFDF8]">Học viện & Workshop</Link></li>
              <li><Link to="/community" className="hover:text-[#FFFDF8]">Cộng đồng nghệ nhân</Link></li>
              <li><Link to="/journal" className="hover:text-[#FFFDF8]">Tạp chí nghề bánh</Link></li>
              <li><Link to="/careers" className="hover:text-[#FFFDF8]">Tuyển dụng</Link></li>
              <li><Link to="/pricing" className="hover:text-[#FFFDF8]">Bảng giá đối tác</Link></li>
            </ul>
          </div>

          <div className="space-y-2.5 text-sm">
            <h3 className="font-semibold text-[#FFFDF8] mb-3">Hệ sinh thái hỗ trợ</h3>
            <ul className="space-y-2 text-[#F5EDE1]/75">
              <li><Link to="/wholesale" className="hover:text-[#FFFDF8]">Mua sỉ B2B</Link></li>
              <li><Link to="/suppliers" className="hover:text-[#FFFDF8]">Nhà cung cấp nguyên liệu</Link></li>
              <li><Link to="/equipment" className="hover:text-[#FFFDF8]">Thiết bị & Bảo trì</Link></li>
              <li><Link to="/factories" className="hover:text-[#FFFDF8]">Gia công OEM / ODM</Link></li>
              <li><Link to="/franchise" className="hover:text-[#FFFDF8]">Nhượng quyền</Link></li>
              <li><Link to="/passport/FP-SGL-261225-01" className="hover:text-[#FFFDF8]">Food Passport QR</Link></li>
              <li><Link to="/taxonomy" className="hover:text-[#FFFDF8]">Danh mục chuẩn</Link></li>
              <li><Link to="/admin" className="hover:text-[#FFFDF8]">Quản trị hệ thống</Link></li>
            </ul>
          </div>
        </div>
        <div className="border-t border-white/10 py-5 text-xs text-[#F5EDE1]/60">
          <div className="max-w-[1320px] mx-auto px-4 sm:px-6 flex flex-col sm:flex-row justify-between gap-2">
            <span>
              © 2026 BAKERA — Global Bakery Industry Ecosystem ·{' '}
              <span className="font-mono text-[#F5EDE1]/80">v{APP_VERSION}</span>{' '}
              <span className="text-[#F5EDE1]/50">({BUILD_DATE})</span>
            </span>
            <span>Asia/Ho_Chi_Minh · VND · 6 Languages (VI / EN / 中文 / 日本語 / 한국어 / ES)</span>
          </div>
        </div>
      </footer>

      {/* Mobile Bottom Navigation (Compact <= 56px, well under 15% sticky cap) */}
      <nav
        onClick={handleAnchorScrollTop}
        className="lg:hidden fixed bottom-0 inset-x-0 z-30 bg-[#FFFDF8] border-t border-[#543724]/15 h-14 flex items-center justify-around px-2 text-xs font-medium text-[#543724]"
        aria-label="Mobile navigation"
      >
        <Link to="/market" className="px-2 py-1">{t.navMarket}</Link>
        <Link to="/map" className="px-2 py-1">{t.navMap}</Link>
        <Link to="/cake-studio" className="px-2 py-1">Bánh 3D</Link>
        <Link to="/corporate-gifts" className="px-2 py-1">Quà tặng</Link>
        <Link to="/account" className="px-2 py-1">Tài khoản</Link>
      </nav>

      {/* Slide-Over Cart & Checkout Drawer */}
      {cartOpen && (
        <div className="fixed inset-0 z-50 flex justify-end bg-black/45">
          <div className="w-full max-w-md bg-[#FFFDF8] h-full flex flex-col shadow-2xl">
            <div className="px-6 py-4 border-b border-[#543724]/10 flex items-center justify-between">
              <h2 className="font-editorial text-xl font-semibold text-[#543724]">{t.cartTitle}</h2>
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
                <div className="py-10 text-center space-y-4">
                  <CheckCircle2 className="w-12 h-12 text-[#35483D] mx-auto" />
                  <h3 className="font-editorial text-2xl font-semibold text-[#543724]">
                    {orderConfirmation.orderNumber}
                  </h3>
                  <p className="text-sm text-[#543724]/80">
                    Đơn hàng đã được ghi nhận vào cơ sở dữ liệu PostgreSQL. Tổng thanh toán:{' '}
                    <span className="font-mono font-semibold">{formatVnd(orderConfirmation.totalVnd, locale)}</span>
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
                <p className="text-sm text-[#543724]/70 py-12 text-center">{t.cartEmpty}</p>
              ) : (
                <>
                  <div className="divide-y divide-[#543724]/10">
                    {cart.map((item) => (
                      <div key={`${item.productId}-${item.variantSummary}`} className="py-3.5 flex gap-3.5">
                        <div className="w-16 h-16 rounded-lg overflow-hidden shrink-0 bg-[#F5EDE1]">
                          <SafeImage src={item.imageUrl} alt={item.name} />
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-semibold text-[#2A1C12] truncate">{item.name}</p>
                          <p className="text-xs text-[#543724]/65 truncate">
                            {item.bakeryName} · {item.variantSummary}
                          </p>
                          <div className="mt-2 flex items-center justify-between">
                            <span className="text-sm font-mono font-semibold text-[#543724] tabular-nums">
                              {formatVnd(item.unitPriceVnd * item.quantity, locale)}
                            </span>
                            <div className="inline-flex items-center border border-[#543724]/20 rounded-md">
                              <button
                                type="button"
                                onClick={() => updateCartQty(item.productId, item.variantSummary, item.quantity - 1)}
                                className="p-1 hover:bg-[#F5EDE1] cursor-pointer"
                                aria-label="Decrease quantity"
                              >
                                <Minus className="w-3.5 h-3.5" />
                              </button>
                              <span className="px-2.5 text-xs font-mono tabular-nums">{item.quantity}</span>
                              <button
                                type="button"
                                onClick={() => updateCartQty(item.productId, item.variantSummary, item.quantity + 1)}
                                className="p-1 hover:bg-[#F5EDE1] cursor-pointer"
                                aria-label="Increase quantity"
                              >
                                <Plus className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </div>
                        </div>
                      </div>
                    ))}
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
                      placeholder="Số điện thoại"
                      className="w-full px-3 py-2 text-sm rounded-lg border border-[#543724]/20 bg-white focus:outline-none focus:border-[#B98246]"
                    />
                    {fulfillmentType === 'delivery' && (
                      <input
                        required
                        value={deliveryAddress}
                        onChange={(e) => setDeliveryAddress(e.target.value)}
                        placeholder="Địa chỉ giao bánh"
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
                        <span>{t.deliveryFee}</span>
                        <span className="font-mono tabular-nums">{formatVnd(deliveryFeeVnd, locale)}</span>
                      </div>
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

      {/* Subtle Toast Feedback */}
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
