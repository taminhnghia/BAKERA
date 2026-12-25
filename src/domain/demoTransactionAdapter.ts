/**
 * Isolated Demo Transaction Adapter (SMP09 ULTRA)
 *
 * Enables FULL END-TO-END simulated commerce in EXPERIENCE MODE:
 * - Multi-vendor cart split (parent order + child vendor orders)
 * - Atomic idempotency check (prevents double-submit duplicate orders)
 * - Payment simulation outcomes (success, failure, timeout, cancel, refund)
 * - Full order lifecycle transitions
 * - Strictly isolated in localStorage (NEVER writes to PostgreSQL production!)
 */

export type TransactionExecutionMode =
  | 'EXPERIENCE_DEMO'
  | 'READ_ONLY_FALLBACK'
  | 'STAGING_SANDBOX'
  | 'PRODUCTION_LIVE';

export type DemoOrderStatus =
  | 'pending_confirmation'
  | 'confirmed'
  | 'preparing'
  | 'shipping'
  | 'completed'
  | 'cancelled'
  | 'refunded';

export type DemoPaymentOutcome = 'success' | 'failure' | 'timeout' | 'cancel' | 'refund';

export interface DemoOrderLine {
  productId: number;
  organizationId: number;
  name: string;
  bakeryName: string;
  variantSummary: string;
  unitPriceVnd: number;
  quantity: number;
  imageUrl: string;
  accessories?: string[];
  cakeMessage?: string;
}

export interface DemoVendorSubOrder {
  subOrderCode: string;
  organizationId: number;
  bakeryName: string;
  subtotalVnd: number;
  deliveryFeeVnd: number;
  status: DemoOrderStatus;
  items: DemoOrderLine[];
}

export interface DemoOrderRecord {
  parentOrderCode: string;
  idempotencyKey: string;
  createdAt: string;
  updatedAt: string;
  customerName: string;
  customerPhone: string;
  deliveryAddress: string;
  deliveryCity: string;
  deliverySlot: string;
  voucherCode?: string;
  discountVnd: number;
  subtotalVnd: number;
  deliveryFeeTotalVnd: number;
  grandTotalVnd: number;
  paymentOutcome: DemoPaymentOutcome;
  paymentStatus: 'paid_simulated' | 'failed_simulated' | 'timeout_simulated' | 'cancelled' | 'refunded_simulated';
  status: DemoOrderStatus;
  vendorOrders: DemoVendorSubOrder[];
  simulatedEvents: Array<{ channel: 'email' | 'sms' | 'invoice' | 'payment'; note: string; at: string }>;
  isSimulated: true;
}

export const DEMO_ORDERS_STORAGE_KEY = 'bakera_demo_orders_v1';

export const DEMO_STATUS_LABELS_VI: Record<DemoOrderStatus, string> = {
  pending_confirmation: 'Chờ xác nhận',
  confirmed: 'Đã xác nhận',
  preparing: 'Đang chuẩn bị',
  shipping: 'Đang giao',
  completed: 'Hoàn thành',
  cancelled: 'Đã hủy',
  refunded: 'Hoàn tiền',
};

const VALID_TRANSITIONS: Record<DemoOrderStatus, DemoOrderStatus[]> = {
  pending_confirmation: ['confirmed', 'cancelled'],
  confirmed: ['preparing', 'cancelled', 'refunded'],
  preparing: ['shipping', 'cancelled', 'refunded'],
  shipping: ['completed', 'refunded'],
  completed: ['refunded'],
  cancelled: [],
  refunded: [],
};

export function loadDemoOrders(): DemoOrderRecord[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(DEMO_ORDERS_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as DemoOrderRecord[]) : [];
  } catch {
    return [];
  }
}

function saveDemoOrders(orders: DemoOrderRecord[]): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(DEMO_ORDERS_STORAGE_KEY, JSON.stringify(orders.slice(0, 50)));
    window.dispatchEvent(new Event('bakera-demo-orders-updated'));
  } catch {
    // ignore storage quota
  }
}

export function clearDemoOrders(): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.removeItem(DEMO_ORDERS_STORAGE_KEY);
    window.dispatchEvent(new Event('bakera-demo-orders-updated'));
  } catch {
    // ignore
  }
}

export interface CreateDemoOrderInput {
  idempotencyKey: string;
  customerName: string;
  customerPhone: string;
  deliveryAddress: string;
  deliveryCity: string;
  deliverySlot: string;
  voucherCode?: string;
  discountVnd?: number;
  paymentOutcome?: DemoPaymentOutcome;
  items: DemoOrderLine[];
}

export function createDemoMultiVendorOrder(input: CreateDemoOrderInput): {
  ok: boolean;
  error?: string;
  order?: DemoOrderRecord;
  duplicate?: boolean;
} {
  if (!input.items.length) {
    return { ok: false, error: 'Giỏ hàng đang trống.' };
  }
  if (!input.customerName.trim() || !input.customerPhone.trim() || !input.deliveryAddress.trim()) {
    return { ok: false, error: 'Vui lòng nhập đầy đủ họ tên, số điện thoại và địa chỉ giao hàng.' };
  }
  if (!input.idempotencyKey.trim()) {
    return { ok: false, error: 'Thiếu khóa chống trùng đơn (idempotencyKey).' };
  }
  if (input.items.some((i) => !i.organizationId || i.organizationId <= 0)) {
    return { ok: false, error: 'Phát hiện sản phẩm thiếu mã nhà bán (organizationId).' };
  }
  if (input.items.some((i) => i.quantity <= 0 || i.unitPriceVnd < 0)) {
    return { ok: false, error: 'Số lượng hoặc đơn giá không hợp lệ.' };
  }

  const existing = loadDemoOrders();
  const prev = existing.find((o) => o.idempotencyKey === input.idempotencyKey);
  if (prev) {
    return { ok: true, order: prev, duplicate: true };
  }

  // Split by vendor organizationId
  const byVendor = new Map<number, DemoOrderLine[]>();
  for (const item of input.items) {
    const bucket = byVendor.get(item.organizationId) || [];
    bucket.push(item);
    byVendor.set(item.organizationId, bucket);
  }

  const nowIso = new Date().toISOString();
  const shortId = `${Date.now().toString(36).toUpperCase().slice(-5)}${Math.floor(10 + Math.random() * 89)}`;
  const parentCode = `BK-DEMO-${shortId}`;
  const outcome: DemoPaymentOutcome = input.paymentOutcome || 'success';

  const paymentStatusMap: Record<DemoPaymentOutcome, DemoOrderRecord['paymentStatus']> = {
    success: 'paid_simulated',
    failure: 'failed_simulated',
    timeout: 'timeout_simulated',
    cancel: 'cancelled',
    refund: 'refunded_simulated',
  };

  const initialOrderStatus: DemoOrderStatus =
    outcome === 'success'
      ? 'pending_confirmation'
      : outcome === 'refund'
        ? 'refunded'
        : 'cancelled';

  let vIdx = 1;
  const vendorOrders: DemoVendorSubOrder[] = [];
  for (const [orgId, lines] of byVendor.entries()) {
    const subTotal = lines.reduce((sum, l) => sum + l.unitPriceVnd * l.quantity, 0);
    const fee = subTotal >= 500_000 ? 0 : 25_000;
    vendorOrders.push({
      subOrderCode: `${parentCode}-V${vIdx++}`,
      organizationId: orgId,
      bakeryName: lines[0].bakeryName,
      subtotalVnd: subTotal,
      deliveryFeeVnd: fee,
      status: initialOrderStatus,
      items: lines,
    });
  }

  const subtotalVnd = vendorOrders.reduce((s, v) => s + v.subtotalVnd, 0);
  const deliveryFeeTotalVnd = vendorOrders.reduce((s, v) => s + v.deliveryFeeVnd, 0);
  const discountVnd = Math.max(0, Math.min(input.discountVnd || 0, subtotalVnd));
  const grandTotalVnd = Math.max(0, subtotalVnd + deliveryFeeTotalVnd - discountVnd);

  const order: DemoOrderRecord = {
    parentOrderCode: parentCode,
    idempotencyKey: input.idempotencyKey,
    createdAt: nowIso,
    updatedAt: nowIso,
    customerName: input.customerName.trim(),
    customerPhone: input.customerPhone.trim(),
    deliveryAddress: input.deliveryAddress.trim(),
    deliveryCity: input.deliveryCity,
    deliverySlot: input.deliverySlot || 'Trong ngày (14:00 – 17:00)',
    voucherCode: input.voucherCode?.trim() || undefined,
    discountVnd,
    subtotalVnd,
    deliveryFeeTotalVnd,
    grandTotalVnd,
    paymentOutcome: outcome,
    paymentStatus: paymentStatusMap[outcome],
    status: initialOrderStatus,
    vendorOrders,
    simulatedEvents: [
      { channel: 'payment', note: `Mô phỏng thanh toán: ${outcome.toUpperCase()} (không thu tiền thật)`, at: nowIso },
      { channel: 'email', note: `Giả lập gửi email xác nhận đơn ${parentCode} (không gửi thật)`, at: nowIso },
      { channel: 'sms', note: `Giả lập thông báo SMS cho ${input.customerPhone.trim()} (không gửi thật)`, at: nowIso },
      { channel: 'invoice', note: `Tạo hóa đơn nháp mô phỏng ${parentCode}`, at: nowIso },
    ],
    isSimulated: true,
  };

  saveDemoOrders([order, ...existing]);
  return { ok: true, order };
}

export function transitionDemoOrderStatus(
  parentOrderCode: string,
  nextStatus: DemoOrderStatus,
): { ok: boolean; error?: string; order?: DemoOrderRecord } {
  const all = loadDemoOrders();
  const idx = all.findIndex((o) => o.parentOrderCode === parentOrderCode);
  if (idx === -1) return { ok: false, error: 'Không tìm thấy đơn hàng mô phỏng.' };
  const current = all[idx];
  const allowed = VALID_TRANSITIONS[current.status] || [];
  if (!allowed.includes(nextStatus)) {
    return {
      ok: false,
      error: `Không thể chuyển từ "${DEMO_STATUS_LABELS_VI[current.status]}" sang "${DEMO_STATUS_LABELS_VI[nextStatus]}".`,
    };
  }
  const nowIso = new Date().toISOString();
  const updated: DemoOrderRecord = {
    ...current,
    status: nextStatus,
    updatedAt: nowIso,
    paymentStatus: nextStatus === 'refunded' ? 'refunded_simulated' : current.paymentStatus,
    vendorOrders: current.vendorOrders.map((v) => ({ ...v, status: nextStatus })),
    simulatedEvents: [
      { channel: 'email', note: `Trạng thái cập nhật: ${DEMO_STATUS_LABELS_VI[nextStatus]}`, at: nowIso },
      ...current.simulatedEvents,
    ],
  };
  all[idx] = updated;
  saveDemoOrders(all);
  return { ok: true, order: updated };
}
