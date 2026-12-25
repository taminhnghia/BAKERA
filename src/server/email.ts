import type { SupportedLocale } from '../domain/i18n.ts';

export type EmailTemplateKey =
  | 'registration_verification'
  | 'password_recovery'
  | 'order_confirmation'
  | 'cake_quotation'
  | 'deposit_received'
  | 'production_update'
  | 'delivery_update'
  | 'employee_invitation'
  | 'refund_notification';

export interface NotificationRecord {
  id: string;
  template: EmailTemplateKey;
  locale: SupportedLocale;
  to: string;
  subject: string;
  status: 'sent_live' | 'blocked_demo_mode' | 'failed';
  provider: 'resend' | 'demo_sandbox';
  attempts: number;
  createdAt: string;
  error?: string;
}

const notificationHistory: NotificationRecord[] = [];

const TEMPLATE_SUBJECTS: Record<EmailTemplateKey, Record<SupportedLocale, string>> = {
  registration_verification: {
    vi: 'BAKERA — Xác minh địa chỉ email tài khoản của bạn',
    en: 'BAKERA — Verify your account email address',
    'zh-CN': 'BAKERA — 验证您的账户邮箱',
    ja: 'BAKERA — メールアドレスの確認',
    ko: 'BAKERA — 이메일 주소 인증 안내',
    es: 'BAKERA — Verifica tu dirección de correo electrónico',
  },
  password_recovery: {
    vi: 'BAKERA — Hướng dẫn đặt lại mật khẩu',
    en: 'BAKERA — Password recovery instructions',
    'zh-CN': 'BAKERA — 密码重置说明',
    ja: 'BAKERA — パスワード再設定のご案内',
    ko: 'BAKERA — 비밀번호 재설정 안내',
    es: 'BAKERA — Instrucciones para restablecer tu contraseña',
  },
  order_confirmation: {
    vi: 'BAKERA — Xác nhận đơn hàng bánh của bạn',
    en: 'BAKERA — Your bakery order is confirmed',
    'zh-CN': 'BAKERA — 您的烘焙订单已确认',
    ja: 'BAKERA — ご注文が確定しました',
    ko: 'BAKERA — 베이커리 주문이 확정되었습니다',
    es: 'BAKERA — Tu pedido de panadería ha sido confirmado',
  },
  cake_quotation: {
    vi: 'BAKERA — Bạn nhận được báo giá thiết kế bánh mới',
    en: 'BAKERA — You received a new custom cake quotation',
    'zh-CN': 'BAKERA — 您收到一份新的定制蛋糕报价',
    ja: 'BAKERA — カスタムケーキの新しい見積もりが届きました',
    ko: 'BAKERA — 새로운 맞춤 케이크 견적이 도착했습니다',
    es: 'BAKERA — Has recibido una nueva cotización de pastel personalizado',
  },
  deposit_received: {
    vi: 'BAKERA — Đã ghi nhận tiền đặt cọc đơn bánh',
    en: 'BAKERA — Custom cake deposit received',
    'zh-CN': 'BAKERA — 已收到您的蛋糕定金',
    ja: 'BAKERA — ご予約金を受領しました',
    ko: 'BAKERA — 맞춤 케이크 예약금이 확인되었습니다',
    es: 'BAKERA — Depósito de pastel personalizado recibido',
  },
  production_update: {
    vi: 'BAKERA — Cập nhật tiến độ sản xuất đơn bánh',
    en: 'BAKERA — Production stage update for your order',
    'zh-CN': 'BAKERA — 订单生产进度更新',
    ja: 'BAKERA — ご注文の製造進捗アップデート',
    ko: 'BAKERA — 주문 제작 진행 상황 안내',
    es: 'BAKERA — Actualización de producción de tu pedido',
  },
  delivery_update: {
    vi: 'BAKERA — Đơn bánh của bạn đang được giao lạnh',
    en: 'BAKERA — Your order is out for cold-chain delivery',
    'zh-CN': 'BAKERA — 您的烘焙订单正在冷链配送中',
    ja: 'BAKERA — 冷蔵配送で出荷されました',
    ko: 'BAKERA — 주문하신 제품이 냉장 배송 중입니다',
    es: 'BAKERA — Tu pedido está en camino con entrega refrigerada',
  },
  employee_invitation: {
    vi: 'BAKERA — Lời mời tham gia không gian làm việc tiệm bánh',
    en: 'BAKERA — Invitation to join a bakery workspace',
    'zh-CN': 'BAKERA — 邀请加入烘焙企业工作空间',
    ja: 'BAKERA — ベーカリーワークスペースへの招待',
    ko: 'BAKERA — 베이커리 워크스페이스 초대',
    es: 'BAKERA — Invitación para unirte al espacio de trabajo de panadería',
  },
  refund_notification: {
    vi: 'BAKERA — Thông báo xử lý hoàn tiền đơn hàng',
    en: 'BAKERA — Order refund status update',
    'zh-CN': 'BAKERA — 订单退款处理通知',
    ja: 'BAKERA — 返金処理のご案内',
    ko: 'BAKERA — 주문 환불 처리 안내',
    es: 'BAKERA — Actualización del reembolso de tu pedido',
  },
};

export function renderEmailSubject(template: EmailTemplateKey, locale: SupportedLocale = 'vi'): string {
  return TEMPLATE_SUBJECTS[template][locale] || TEMPLATE_SUBJECTS[template].vi;
}

export function getEmailProviderStatus() {
  const configured = Boolean(process.env['RESEND_API_KEY'] && process.env['EMAIL_FROM']);
  const liveAllowed =
    configured &&
    process.env['NODE_ENV'] === 'production' &&
    process.env['DEMO_MODE'] !== 'true' &&
    process.env['ALLOW_LIVE_EMAILS'] === 'true';

  return {
    provider: 'resend',
    configured,
    liveAllowed,
    mode: liveAllowed ? 'live_resend' : 'demo_sandbox',
    historyCount: notificationHistory.length,
  };
}

export function getNotificationHistory(): NotificationRecord[] {
  return notificationHistory.slice(0, 50);
}

/**
 * Dispatches transactional email via Resend API when live production sending is explicitly enabled.
 * Strictly blocks outbound emails from demo or non-production environments.
 */
export async function sendTransactionalEmail(params: {
  to: string;
  template: EmailTemplateKey;
  locale?: SupportedLocale;
  summaryLine: string;
}): Promise<NotificationRecord> {
  const locale: SupportedLocale = params.locale || 'vi';
  const subject = renderEmailSubject(params.template, locale);
  const status = getEmailProviderStatus();

  if (!status.liveAllowed) {
    const rec: NotificationRecord = {
      id: `NTF-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      template: params.template,
      locale,
      to: params.to,
      subject,
      status: 'blocked_demo_mode',
      provider: 'demo_sandbox',
      attempts: 1,
      createdAt: new Date().toISOString(),
    };
    notificationHistory.unshift(rec);
    return rec;
  }

  let attempts = 0;
  let lastError = '';
  while (attempts < 2) {
    attempts += 1;
    try {
      const resp = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${process.env['RESEND_API_KEY']}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          from: process.env['EMAIL_FROM'],
          to: [params.to],
          subject,
          text: `${subject}\n\n${params.summaryLine}\n\nBAKERA — A New Era of Baking`,
        }),
      });
      if (resp.ok) {
        const rec: NotificationRecord = {
          id: `NTF-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          template: params.template,
          locale,
          to: params.to,
          subject,
          status: 'sent_live',
          provider: 'resend',
          attempts,
          createdAt: new Date().toISOString(),
        };
        notificationHistory.unshift(rec);
        return rec;
      }
      lastError = `HTTP ${resp.status}`;
    } catch (err) {
      lastError = err instanceof Error ? err.message : 'Network error';
    }
  }

  const failedRec: NotificationRecord = {
    id: `NTF-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    template: params.template,
    locale,
    to: params.to,
    subject,
    status: 'failed',
    provider: 'resend',
    attempts,
    createdAt: new Date().toISOString(),
    error: lastError,
  };
  notificationHistory.unshift(failedRec);
  return failedRec;
}
