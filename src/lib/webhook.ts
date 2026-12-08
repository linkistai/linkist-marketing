import { createHmac, timingSafeEqual } from 'node:crypto';

/**
 * The Admin Console's webhook signature (spec "Connecting the Admin Console to linkist.ai", D97):
 * X-Linkist-Signature = "sha256=" + hex(HMAC_SHA256(secret, timestamp + "." + raw body)), with
 * X-Linkist-Timestamp in Unix seconds, refused when more than 5 minutes off.
 */
export const MAX_SKEW_SECONDS = 300;

export function sign(secret: string, timestamp: string, body: string): string {
  return 'sha256=' + createHmac('sha256', secret).update(`${timestamp}.${body}`).digest('hex');
}

export type Verdict = { ok: true } | { ok: false; reason: string };

export function verifySignature(secret: string, timestamp: string | null, signature: string | null, body: string, nowSeconds: number): Verdict {
  if (!timestamp || !/^\d{9,11}$/.test(timestamp)) return { ok: false, reason: 'missing or malformed X-Linkist-Timestamp' };
  if (Math.abs(nowSeconds - Number(timestamp)) > MAX_SKEW_SECONDS) return { ok: false, reason: 'timestamp more than 5 minutes off' };
  if (!signature || !/^sha256=[0-9a-f]{64}$/.test(signature)) return { ok: false, reason: 'missing or malformed X-Linkist-Signature' };
  const expected = Buffer.from(sign(secret, timestamp, body));
  const given = Buffer.from(signature);
  if (expected.length !== given.length || !timingSafeEqual(expected, given)) return { ok: false, reason: 'signature does not match' };
  return { ok: true };
}

export type WebhookEvent = { eventId: string; type: 'plans' | 'legal' | 'all'; slug?: 'terms' | 'privacy' };

/** Reads the body: {eventId?, type, slug?}. Returns null when it is not understood (the console shows a 400 and does not retry). */
export function readEvent(body: string): WebhookEvent | null {
  let v: unknown;
  try {
    v = JSON.parse(body);
  } catch {
    return null;
  }
  if (!v || typeof v !== 'object' || Array.isArray(v)) return null;
  const o = v as Record<string, unknown>;
  const type = o['type'];
  if (type !== 'plans' && type !== 'legal' && type !== 'all') return null;
  const eventId = typeof o['eventId'] === 'string' ? o['eventId'].slice(0, 100) : '';
  const slug = o['slug'];
  if (slug !== undefined && slug !== 'terms' && slug !== 'privacy') return null;
  return { eventId, type, ...(slug ? { slug } : {}) };
}
