import crypto from 'crypto';

export interface PayosConfigStatus {
  configured: boolean;
  liveEnabled: boolean;
  mode: 'live_payos' | 'demo_mode';
  missingEnvVars: string[];
}

export interface PayosCreateLinkInput {
  orderCode: number;
  orderNumber: string;
  amountVnd: number;
  description: string;
  returnUrl: string;
  cancelUrl: string;
  buyerName?: string;
  buyerEmail?: string;
}

export interface PayosCreateLinkResult {
  mode: 'live_payos' | 'demo_mode';
  orderCode: number;
  checkoutUrl: string;
  qrCode: string;
  status: 'PENDING' | 'DEMO_SIMULATED';
  note: string;
}

export function getPayosConfigStatus(): PayosConfigStatus {
  const missing: string[] = [];
  if (!process.env['PAYOS_CLIENT_ID']) missing.push('PAYOS_CLIENT_ID');
  if (!process.env['PAYOS_API_KEY']) missing.push('PAYOS_API_KEY');
  if (!process.env['PAYOS_CHECKSUM_KEY']) missing.push('PAYOS_CHECKSUM_KEY');

  const configured = missing.length === 0;
  const liveEnabled = configured && process.env['PAYOS_LIVE_ENABLED'] === 'true' && process.env['DEMO_MODE'] !== 'true';
  return {
    configured,
    liveEnabled,
    mode: liveEnabled ? 'live_payos' : 'demo_mode',
    missingEnvVars: missing,
  };
}

/**
 * Canonical PayOS v2 HMAC-SHA256 signature calculation over alphabetically sorted key=value pairs.
 */
export function computePayosSignature(data: Record<string, unknown>, checksumKey: string): string {
  const sortedKeys = Object.keys(data).sort();
  const canonical = sortedKeys
    .map((key) => {
      const val = data[key];
      if (val === null || val === undefined || val === 'null' || val === 'undefined') {
        return `${key}=`;
      }
      if (typeof val === 'object') {
        return `${key}=${JSON.stringify(val)}`;
      }
      return `${key}=${String(val)}`;
    })
    .join('&');

  return crypto.createHmac('sha256', checksumKey).update(canonical).digest('hex');
}

/**
 * Constant-time webhook signature verification preventing forgery and timing attacks.
 */
export function verifyPayosWebhookSignature(
  payloadData: Record<string, unknown>,
  providedSignature: string,
  checksumKey = process.env['PAYOS_CHECKSUM_KEY'] || '',
): boolean {
  if (!checksumKey || !providedSignature) return false;
  const expected = computePayosSignature(payloadData, checksumKey);
  const a = Buffer.from(expected, 'utf8');
  const b = Buffer.from(providedSignature.trim().toLowerCase(), 'utf8');
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

/**
 * Creates a PayOS VietQR payment link when live credentials & PAYOS_LIVE_ENABLED=true are active;
 * otherwise returns an explicitly marked non-billing Demo Mode preview payload.
 */
export async function createPayosPaymentLink(input: PayosCreateLinkInput): Promise<PayosCreateLinkResult> {
  const status = getPayosConfigStatus();
  if (!status.liveEnabled) {
    return {
      mode: 'demo_mode',
      orderCode: input.orderCode,
      checkoutUrl: `${input.returnUrl}?demoPayment=1&order=${encodeURIComponent(input.orderNumber)}`,
      qrCode: `BAKERA-DEMO-VIETQR|${input.orderNumber}|${input.amountVnd}VND`,
      status: 'DEMO_SIMULATED',
      note: 'Demo mode payment preview — no live financial transaction was initiated. Configure PAYOS_* secrets and PAYOS_LIVE_ENABLED=true to activate commercial PayOS billing.',
    };
  }

  const checksumKey = process.env['PAYOS_CHECKSUM_KEY']!;
  const signaturePayload = {
    amount: Math.round(input.amountVnd),
    cancelUrl: input.cancelUrl,
    description: input.description.slice(0, 25),
    orderCode: input.orderCode,
    returnUrl: input.returnUrl,
  };
  const signature = computePayosSignature(signaturePayload, checksumKey);

  const response = await fetch('https://api-merchant.payos.vn/v2/payment-requests', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-client-id': process.env['PAYOS_CLIENT_ID']!,
      'x-api-key': process.env['PAYOS_API_KEY']!,
    },
    body: JSON.stringify({
      ...signaturePayload,
      buyerName: input.buyerName,
      buyerEmail: input.buyerEmail,
      signature,
    }),
  });

  if (!response.ok) {
    const errText = await response.text();
    throw new Error(`PayOS payment request failed (${response.status}): ${errText.slice(0, 200)}`);
  }

  const json = (await response.json()) as {
    data?: { checkoutUrl?: string; qrCode?: string; status?: string };
  };

  return {
    mode: 'live_payos',
    orderCode: input.orderCode,
    checkoutUrl: json.data?.checkoutUrl || input.returnUrl,
    qrCode: json.data?.qrCode || '',
    status: 'PENDING',
    note: 'Live PayOS VietQR payment link created.',
  };
}
