import React, { useEffect, useMemo, useState } from 'react';
import { Banknote, CheckCircle2, CreditCard, Minus, Plus, Printer, QrCode, Search, Trash2 } from 'lucide-react';
import { useApp } from '../context/AppContext.tsx';
import { formatVnd } from '../domain/i18n.ts';
import { authFetch } from '../lib/firebase.ts';
import { SafeImage } from '../components/SafeImage.tsx';

interface PosProduct {
  id: number;
  organizationId: number;
  sku: string;
  name: string;
  category: string;
  priceVnd: number;
  stockQty: number;
  imageUrl: string;
}

interface PosShift {
  id: number;
  branchName: string;
  cashierName: string;
  openingCashVnd: number;
  expectedCashVnd: number;
  actualCashVnd: number | null;
  totalSalesVnd: number;
  orderCount: number;
  status: string;
}

interface PosCartLine {
  product: PosProduct;
  qty: number;
}

export const WorkspacePosPage: React.FC = () => {
  const { locale, showToast, t } = useApp();
  const [products, setProducts] = useState<PosProduct[]>([]);
  const [shifts, setShifts] = useState<PosShift[]>([]);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('all');
  const [lines, setLines] = useState<PosCartLine[]>([]);
  const [customerName, setCustomerName] = useState('Khách lẻ tại quầy');
  const [discountVnd, setDiscountVnd] = useState(0);
  const [paymentMethod, setPaymentMethod] = useState<'cash' | 'qr_payos_demo' | 'card' | 'split'>('cash');
  const [submitting, setSubmitting] = useState(false);
  const [receipt, setReceipt] = useState<{ orderNumber: string; totalVnd: number; items: PosCartLine[]; method: string } | null>(null);
  const [closingCash, setClosingCash] = useState('');

  const loadPosData = () => {
    Promise.all([
      fetch('/api/products').then((r) => r.json()),
      authFetch('/api/pos/shifts').then((r) => (r.ok ? r.json() : { shifts: [] })),
    ]).then(([p, s]) => {
      setProducts(p.products ?? []);
      setShifts(s.shifts ?? []);
    });
  };

  useEffect(() => {
    loadPosData();
  }, []);

  const activeShift = shifts.find((s) => s.status === 'open') ?? null;

  const categories = useMemo(
    () => ['all', ...Array.from(new Set(products.map((p) => p.category)))],
    [products],
  );

  const visibleProducts = useMemo(() => {
    const q = search.trim().toLowerCase();
    return products.filter((p) => {
      if (category !== 'all' && p.category !== category) return false;
      if (!q) return true;
      return p.name.toLowerCase().includes(q) || p.sku.toLowerCase().includes(q);
    });
  }, [products, search, category]);

  const addProduct = (product: PosProduct) => {
    setLines((prev) => {
      const found = prev.find((l) => l.product.id === product.id);
      if (found) {
        return prev.map((l) => (l.product.id === product.id ? { ...l, qty: l.qty + 1 } : l));
      }
      return [...prev, { product, qty: 1 }];
    });
  };

  const updateQty = (id: number, delta: number) => {
    setLines((prev) =>
      prev
        .map((l) => (l.product.id === id ? { ...l, qty: l.qty + delta } : l))
        .filter((l) => l.qty > 0),
    );
  };

  const subtotal = lines.reduce((s, l) => s + l.product.priceVnd * l.qty, 0);
  const discounted = Math.max(0, subtotal - discountVnd);
  const tax = Math.round(discounted * 0.08);
  const total = discounted + tax;

  const handleCheckout = async () => {
    if (lines.length === 0 || submitting) return;
    setSubmitting(true);
    try {
      const res = await authFetch('/api/orders', {
        method: 'POST',
        body: JSON.stringify({
          organizationId: lines[0].product.organizationId || 1,
          customerName,
          customerPhone: '0900000000',
          channel: 'pos',
          paymentMethod,
          fulfillmentType: 'counter',
          discountVnd,
          items: lines.map((l) => ({
            productId: l.product.id,
            productName: l.product.name,
            variantSummary: 'Counter POS',
            quantity: l.qty,
            unitPriceVnd: l.product.priceVnd,
          })),
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        showToast(json.error || 'Lỗi tạo hóa đơn POS.', 'error');
        return;
      }
      setReceipt({
        orderNumber: json.order.orderNumber,
        totalVnd: json.order.totalVnd,
        items: lines,
        method: paymentMethod,
      });
      setLines([]);
      setDiscountVnd(0);
      showToast(`Thanh toán POS thành công: ${json.order.orderNumber}`, 'success');
      loadPosData();
    } finally {
      setSubmitting(false);
    }
  };

  const openShift = async () => {
    const res = await authFetch('/api/pos/shifts/open', {
      method: 'POST',
      body: JSON.stringify({ cashierName: 'Thu ngân Ca Hiện Tại', openingCashVnd: 2000000 }),
    });
    if (res.ok) {
      showToast('Đã mở ca thu ngân POS mới.', 'success');
      loadPosData();
    }
  };

  const closeShift = async () => {
    if (!activeShift) return;
    const actual = Number(closingCash || activeShift.expectedCashVnd);
    const res = await authFetch(`/api/pos/shifts/${activeShift.id}/close`, {
      method: 'POST',
      body: JSON.stringify({ actualCashVnd: actual }),
    });
    if (res.ok) {
      showToast('Đã chốt ca POS và ghi nhận đối soát tiền mặt.', 'info');
      setClosingCash('');
      loadPosData();
    }
  };

  return (
    <div className="space-y-6">
      {/* Shift status ribbon */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-sm border border-[#543724]/15 bg-[#FFFDF8] p-4">
        {activeShift ? (
          <>
            <div className="text-xs">
              <div className="font-semibold text-[#543724]">
                Ca đang mở: {activeShift.branchName} · {activeShift.cashierName}
              </div>
              <div className="mt-1 text-[#543724]/75">
                Đầu ca: <span className="font-mono">{formatVnd(activeShift.openingCashVnd, locale)}</span> · Doanh thu ca:{' '}
                <span className="font-mono font-semibold text-[#35483D]">{formatVnd(activeShift.totalSalesVnd, locale)}</span> ({activeShift.orderCount} đơn) · Tiền mặt kỳ vọng:{' '}
                <span className="font-mono font-semibold">{formatVnd(activeShift.expectedCashVnd, locale)}</span>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <input
                type="number"
                value={closingCash}
                onChange={(e) => setClosingCash(e.target.value)}
                placeholder="Tiền mặt thực đếm (₫)"
                className="w-44 rounded-sm border border-[#543724]/20 px-2.5 py-1.5 font-mono text-xs"
              />
              <button type="button" onClick={closeShift} className="rounded-sm border border-[#543724]/30 px-3 py-1.5 text-xs font-medium text-[#543724] hover:bg-[#F5EDE1]">
                Chốt ca
              </button>
            </div>
          </>
        ) : (
          <div className="flex w-full items-center justify-between">
            <span className="text-xs text-[#9E3C26]">Chưa có ca thu ngân mở. Mở ca để bắt đầu đối soát tiền mặt.</span>
            <button type="button" onClick={openShift} className="rounded-sm bg-[#543724] px-3.5 py-1.5 text-xs font-medium text-[#FFFDF8]">
              Mở ca POS mới (2.000.000 ₫)
            </button>
          </div>
        )}
      </div>

      {/* Main POS 2-column layout */}
      <div className="grid gap-6 lg:grid-cols-12">
        {/* Left: Product grid */}
        <section className="space-y-4 lg:col-span-7">
          <div className="flex flex-wrap items-center gap-2">
            <div className="relative flex-1 min-w-[200px]">
              <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-[#543724]/45" />
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Quét mã SKU hoặc tìm tên bánh nhanh..."
                className="w-full rounded-sm border border-[#543724]/20 bg-[#FFFDF8] py-2 pl-9 pr-3 text-sm"
              />
            </div>
            <div className="flex flex-wrap gap-1">
              {categories.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setCategory(cat)}
                  className={`rounded-sm px-2.5 py-1.5 text-xs font-medium ${
                    category === cat ? 'bg-[#543724] text-[#FFFDF8]' : 'border border-[#543724]/15 bg-[#FFFDF8] text-[#543724]'
                  }`}
                >
                  {cat === 'all' ? t.filterAll : cat}
                </button>
              ))}
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-2 md:grid-cols-3">
            {visibleProducts.map((p) => (
              <button
                key={p.id}
                type="button"
                disabled={p.stockQty <= 0}
                onClick={() => addProduct(p)}
                className="group flex flex-col overflow-hidden rounded-sm border border-[#543724]/15 bg-[#FFFDF8] text-left transition hover:border-[#543724] disabled:opacity-50"
              >
                <div className="aspect-[4/3] w-full overflow-hidden bg-[#F5EDE1]">
                  <SafeImage src={p.imageUrl} alt={p.name} className="h-full w-full object-cover transition group-hover:scale-105" />
                </div>
                <div className="p-3">
                  <div className="font-mono text-[10px] text-[#543724]/60">{p.sku} · Tồn {p.stockQty}</div>
                  <div className="mt-0.5 line-clamp-1 text-xs font-semibold text-[#543724]">{p.name}</div>
                  <div className="mt-1 font-mono text-sm font-semibold text-[#B98246]">{formatVnd(p.priceVnd, locale)}</div>
                </div>
              </button>
            ))}
          </div>
        </section>

        {/* Right: POS Cart & Checkout */}
        <aside className="flex flex-col rounded-sm border border-[#543724]/15 bg-[#FFFDF8] p-5 lg:col-span-5">
          <div className="flex items-center justify-between border-b border-[#543724]/10 pb-3">
            <h2 className="font-serif text-lg font-medium text-[#543724]">Hóa đơn tại quầy</h2>
            <button type="button" onClick={() => setLines([])} className="text-xs text-[#9E3C26] hover:underline">
              Xóa giỏ
            </button>
          </div>

          <label className="mt-3 block text-xs">
            <span className="text-[#543724]/70">Khách hàng</span>
            <input
              type="text"
              value={customerName}
              onChange={(e) => setCustomerName(e.target.value)}
              className="mt-1 w-full rounded-sm border border-[#543724]/20 px-3 py-1.5 text-xs"
            />
          </label>

          <div className="mt-4 flex-1 space-y-2.5 overflow-y-auto max-h-64">
            {lines.length === 0 ? (
              <div className="py-10 text-center text-xs text-[#543724]/55">Chạm vào sản phẩm bên trái để thêm vào hóa đơn.</div>
            ) : (
              lines.map((l) => (
                <div key={l.product.id} className="flex items-center justify-between gap-2 border-b border-[#543724]/10 pb-2 text-xs">
                  <div className="min-w-0 flex-1">
                    <div className="truncate font-medium text-[#543724]">{l.product.name}</div>
                    <div className="font-mono text-[11px] text-[#543724]/65">{formatVnd(l.product.priceVnd, locale)}</div>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <button type="button" onClick={() => updateQty(l.product.id, -1)} className="rounded-sm border border-[#543724]/20 p-1"><Minus className="h-3 w-3" /></button>
                    <span className="w-6 text-center font-mono font-semibold">{l.qty}</span>
                    <button type="button" onClick={() => updateQty(l.product.id, 1)} className="rounded-sm border border-[#543724]/20 p-1"><Plus className="h-3 w-3" /></button>
                    <button type="button" onClick={() => updateQty(l.product.id, -l.qty)} className="p-1 text-[#9E3C26]"><Trash2 className="h-3.5 w-3.5" /></button>
                  </div>
                </div>
              ))
            )}
          </div>

          <div className="mt-4 space-y-3 border-t border-[#543724]/15 pt-4 text-xs">
            <label className="flex items-center justify-between gap-2">
              <span>Giảm giá hóa đơn (₫)</span>
              <input
                type="number"
                min={0}
                value={discountVnd}
                onChange={(e) => setDiscountVnd(Math.max(0, Number(e.target.value)))}
                className="w-32 rounded-sm border border-[#543724]/20 px-2 py-1 text-right font-mono"
              />
            </label>
            <div className="flex justify-between"><span>Tạm tính</span><span className="font-mono">{formatVnd(subtotal, locale)}</span></div>
            <div className="flex justify-between"><span>VAT (8%)</span><span className="font-mono">{formatVnd(tax, locale)}</span></div>
            <div className="flex justify-between border-t border-[#543724]/15 pt-2 text-base font-semibold text-[#543724]">
              <span>Tổng thanh toán</span>
              <span className="font-mono">{formatVnd(total, locale)}</span>
            </div>

            <div className="grid grid-cols-2 gap-2 pt-1">
              {[
                { id: 'cash', label: 'Tiền mặt', icon: Banknote },
                { id: 'qr_payos_demo', label: 'VietQR (Demo)', icon: QrCode },
                { id: 'card', label: 'Thẻ POS (Demo)', icon: CreditCard },
                { id: 'split', label: 'Thanh toán gộp', icon: CheckCircle2 },
              ].map((m) => {
                const Icon = m.icon;
                return (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => setPaymentMethod(m.id as typeof paymentMethod)}
                    className={`flex items-center justify-center gap-1.5 rounded-sm border px-2.5 py-2 text-xs font-medium ${
                      paymentMethod === m.id ? 'border-[#543724] bg-[#543724] text-[#FFFDF8]' : 'border-[#543724]/20 text-[#543724]'
                    }`}
                  >
                    <Icon className="h-3.5 w-3.5" /> {m.label}
                  </button>
                );
              })}
            </div>

            <div className="text-[11px] text-[#543724]/65">{t.demoPaymentLabel}</div>

            <button
              type="button"
              disabled={lines.length === 0 || submitting}
              onClick={handleCheckout}
              className="w-full rounded-sm bg-[#B98246] py-3 text-sm font-semibold text-[#FFFDF8] hover:bg-[#a67139] disabled:opacity-50"
            >
              {submitting ? 'Đang xử lý...' : `Thanh toán & Xuất biên lai (${formatVnd(total, locale)})`}
            </button>
          </div>
        </aside>
      </div>

      {/* Printable receipt preview modal */}
      {receipt && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-sm rounded-sm bg-[#FFFDF8] p-6 text-xs text-[#543724] shadow-xl">
            <div className="border-b border-dashed border-[#543724]/30 pb-3 text-center">
              <div className="font-serif text-xl font-semibold">BAKERA POS RECEIPT</div>
              <div className="mt-0.5 font-mono text-[11px]">{receipt.orderNumber} · {receipt.method}</div>
            </div>
            <div className="my-3 space-y-1.5 border-b border-dashed border-[#543724]/30 pb-3">
              {receipt.items.map((l) => (
                <div key={l.product.id} className="flex justify-between">
                  <span>{l.qty}× {l.product.name}</span>
                  <span className="font-mono">{formatVnd(l.qty * l.product.priceVnd, locale)}</span>
                </div>
              ))}
            </div>
            <div className="flex justify-between text-sm font-semibold">
              <span>Tổng đã thanh toán</span>
              <span className="font-mono">{formatVnd(receipt.totalVnd, locale)}</span>
            </div>
            <div className="mt-4 flex gap-2">
              <button
                type="button"
                onClick={() => window.print()}
                className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-sm bg-[#543724] py-2 font-medium text-[#FFFDF8]"
              >
                <Printer className="h-3.5 w-3.5" /> In biên lai
              </button>
              <button
                type="button"
                onClick={() => setReceipt(null)}
                className="flex-1 rounded-sm border border-[#543724]/25 py-2 font-medium text-[#543724]"
              >
                Đóng
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
