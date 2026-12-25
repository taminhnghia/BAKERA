/**
 * BAKERA Loyalty Ledger (Anti-Fraud Idempotent Design) & Celebration Calendar
 *
 * Honesty & privacy rules:
 * - Loyalty balance is always derived directly from the immutable ledger entries.
 * - Duplicate idempotencyKey entries are rejected (anti-fraud).
 * - Clearly labeled as Demo/Simulated points in Experience mode (no real cash value).
 * - Celebration Calendar reminders default to `reminderOptIn: false` (explicit consent).
 */

export type LoyaltyTxType = 'earn' | 'redeem' | 'bonus' | 'referral' | 'expire' | 'reversal';

export interface LoyaltyLedgerEntry {
  id: string;
  idempotencyKey: string;
  type: LoyaltyTxType;
  pointsDelta: number; // positive for earn/bonus/referral, negative for redeem/expire/reversal
  reasonVi: string;
  orderRef?: string;
  createdAt: string;
  isDemoValue: boolean;
}

export interface LoyaltyTierInfo {
  tier: 'Member' | 'Cream' | 'Gold' | 'Reserve';
  labelVi: string;
  minPoints: number;
  nextTierMin: number | null;
  perkSummaryVi: string;
}

export type CelebrationEventType =
  | 'birthday'
  | 'anniversary'
  | 'wedding'
  | 'family'
  | 'corporate'
  | 'holiday'
  | 'delivery';

export interface CelebrationDateItem {
  id: string;
  title: string;
  date: string; // YYYY-MM-DD
  eventType: CelebrationEventType;
  occasionSlug: string;
  guestsEstimate: number;
  budgetVnd?: number;
  reminderOptIn: boolean; // Explicit opt-in only!
  notes?: string;
  createdAt: string;
}

const LOYALTY_TIERS: LoyaltyTierInfo[] = [
  { tier: 'Member', labelVi: 'Thành viên Mới', minPoints: 0, nextTierMin: 500, perkSummaryVi: 'Tích 1 điểm / 10.000đ đơn bánh hợp lệ (Mô phỏng demo).' },
  { tier: 'Cream', labelVi: 'Hạng Kem Sữa', minPoints: 500, nextTierMin: 1500, perkSummaryVi: 'Ưu đãi sinh nhật & gợi ý chọn bánh sớm theo mùa.' },
  { tier: 'Gold', labelVi: 'Hạng Vàng Champagne', minPoints: 1500, nextTierMin: 4000, perkSummaryVi: 'Hỗ trợ phí giao lạnh & quyền đổi hộp quà Vàng Kem.' },
  { tier: 'Reserve', labelVi: 'Hạng Reserve', minPoints: 4000, nextTierMin: null, perkSummaryVi: 'Tư vấn đặt bánh riêng 1-1 & ưu đãi tiệc doanh nghiệp.' },
];

export function computeLoyaltyBalance(entries: LoyaltyLedgerEntry[]): number {
  const total = entries.reduce((sum, e) => sum + e.pointsDelta, 0);
  return Math.max(0, total);
}

export function resolveLoyaltyTier(balance: number): LoyaltyTierInfo {
  let matched = LOYALTY_TIERS[0];
  for (const t of LOYALTY_TIERS) {
    if (balance >= t.minPoints) matched = t;
  }
  return matched;
}

/** Anti-fraud append: rejects duplicate idempotencyKey and prevents negative balance on redeem */
export function appendLoyaltyEntry(
  entries: LoyaltyLedgerEntry[],
  candidate: Omit<LoyaltyLedgerEntry, 'id' | 'createdAt'>,
): { ok: boolean; entries: LoyaltyLedgerEntry[]; errorVi?: string } {
  if (!candidate.idempotencyKey.trim()) {
    return { ok: false, entries, errorVi: 'Thiếu mã chống trùng lặp (idempotencyKey).' };
  }
  if (entries.some((e) => e.idempotencyKey === candidate.idempotencyKey)) {
    return { ok: false, entries, errorVi: 'Giao dịch điểm này đã được ghi nhận trước đó.' };
  }
  const currentBalance = computeLoyaltyBalance(entries);
  if (candidate.pointsDelta < 0 && currentBalance + candidate.pointsDelta < 0) {
    return { ok: false, entries, errorVi: 'Số dư điểm không đủ để đổi ưu đãi này.' };
  }
  const next: LoyaltyLedgerEntry = {
    ...candidate,
    id: `loy-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`,
    createdAt: new Date().toISOString(),
  };
  return { ok: true, entries: [next, ...entries] };
}

export function getInitialDemoLoyaltyLedger(): LoyaltyLedgerEntry[] {
  return [
    {
      id: 'loy-seed-1',
      idempotencyKey: 'demo-welcome-bonus',
      type: 'bonus',
      pointsDelta: 150,
      reasonVi: 'Quà chào mừng trải nghiệm BAKERA (Điểm mô phỏng demo)',
      createdAt: '2026-12-20T08:00:00.000Z',
      isDemoValue: true,
    },
    {
      id: 'loy-seed-2',
      idempotencyKey: 'demo-sample-order-earn',
      type: 'earn',
      pointsDelta: 85,
      reasonVi: 'Ví dụ tích điểm đơn bánh mẫu 850.000đ (Mô phỏng demo)',
      orderRef: 'DEMO-ORD-101',
      createdAt: '2026-12-22T10:30:00.000Z',
      isDemoValue: true,
    },
  ];
}

export function daysUntilDate(dateStr: string, refDate = new Date()): number {
  const target = new Date(`${dateStr}T00:00:00`);
  if (Number.isNaN(target.getTime())) return 0;
  const start = new Date(refDate.getFullYear(), refDate.getMonth(), refDate.getDate());
  return Math.round((target.getTime() - start.getTime()) / (1000 * 60 * 60 * 24));
}

export const EVENT_TYPE_META: Record<CelebrationEventType, { labelVi: string; occasionSlug: string }> = {
  birthday: { labelVi: 'Sinh nhật', occasionSlug: 'birthday' },
  anniversary: { labelVi: 'Kỷ niệm', occasionSlug: 'anniversary' },
  wedding: { labelVi: 'Đám cưới', occasionSlug: 'wedding' },
  family: { labelVi: 'Sự kiện gia đình', occasionSlug: 'weekend-family' },
  corporate: { labelVi: 'Sự kiện công ty', occasionSlug: 'corporate-event' },
  holiday: { labelVi: 'Ngày lễ / Tết', occasionSlug: 'tet' },
  delivery: { labelVi: 'Lịch giao bánh', occasionSlug: 'office-birthday' },
};
