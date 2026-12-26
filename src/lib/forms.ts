/**
 * What the site's form routes share on the server: reading a request without trusting it, holding back repeats
 * from one address, Cloudflare's check for people while it is switched on, and sending email through Resend.
 */
import { SUPPORT } from '@/content/company';

/** The largest request a route reads. A form with every field full is far smaller. */
export const MAX_BODY = 16 * 1024;

/** A step that worked, or the status and the sentence to answer with. */
export type Step = { readonly ok: true } | { readonly ok: false; readonly status: number; readonly reason: string };
const DONE: Step = { ok: true };
const stopped = (status: number, reason: string): Step => ({ ok: false, status, reason });

const isPlainObject = (data: unknown): data is Record<string, unknown> => typeof data === 'object' && data !== null && !Array.isArray(data);

/** The fields a form sent, or null when the request holds anything else or too much, which a route answers with 400. */
export async function readJsonObject(req: Request): Promise<Record<string, unknown> | null> {
  // The declared size saves reading a huge body, and the real one is checked too because the header may be wrong.
  if (Number(req.headers.get('content-length')) > MAX_BODY) return null;
  const sent = await req.text().catch(() => '');
  if (sent.length > MAX_BODY) return null;
  try {
    const data: unknown = JSON.parse(sent);
    return isPlainObject(data) ? data : null;
  } catch {
    return null;
  }
}

/** The visitor's address as the host reports it. Requests without one share a single name, and so a single limit. */
export function clientIp({ headers }: Request): string {
  const [visitor = ''] = (headers.get('x-forwarded-for') ?? '').split(',');
  return visitor.trim() || headers.get('x-real-ip') || 'unknown';
}

const buckets = new Map<string, number[]>();

/**
 * Sliding-window rate limit in process memory: limit hits per windowMs per key. Best effort
 * only: each serverless instance keeps its own counts, so treat it as a brake on naive scripts,
 * not a guarantee. Turnstile (when configured) is the real defence for the forms.
 */
export function rateLimit(key: string, limit: number, windowMs: number): { ok: true } | { ok: false; retryAfter: number } {
  const now = Date.now();
  const hits = (buckets.get(key) ?? []).filter((t) => now - t < windowMs);
  if (hits.length >= limit) {
    buckets.set(key, hits);
    return { ok: false, retryAfter: Math.ceil((windowMs - (now - hits[0]!)) / 1000) };
  }
  hits.push(now);
  buckets.set(key, hits);
  if (buckets.size > 5000) {
    for (const [k, v] of buckets) if (!v.some((t) => now - t < windowMs)) buckets.delete(k);
  }
  return { ok: true };
}

export function tooMany(retryAfter: number): Response {
  return Response.json({ error: 'That was a lot of tries in a short time. Please wait a few minutes and send it again.' }, { status: 429, headers: { 'retry-after': `${retryAfter}` } });
}

/** Posts JSON to another service. Null when the service cannot be reached. */
export function postJson(url: string, body: object, headers: Record<string, string> = {}): Promise<Response | null> {
  return fetch(url, { method: 'POST', headers: { 'content-type': 'application/json', ...headers }, body: JSON.stringify(body) }).catch(() => null);
}

/** Asks Cloudflare whether a person sent the form. Without a secret the check is switched off and everyone passes. */
export async function verifyTurnstile(token: string, ip: string | null): Promise<Step> {
  const secret = process.env['TURNSTILE_SECRET_KEY'];
  if (!secret) return DONE;
  if (!token) return stopped(400, 'Please finish the short check above the button first.');

  const res = await postJson('https://challenges.cloudflare.com/turnstile/v0/siteverify', { secret, response: token, remoteip: ip?.split(',')[0]?.trim() });
  const verdict: unknown = await res?.json().catch(() => null);
  if (!isPlainObject(verdict)) return stopped(502, 'The short check is not answering just now. Please try again soon.');
  return verdict['success'] === true ? DONE : stopped(403, 'The short check was not accepted. Please do it again.');
}

/** What a visitor reads while the site has no mail set up: the published support address, so nobody is stuck (D74). */
export const unconfiguredMessage = (): string => `We cannot take this form yet. Please write to ${SUPPORT}.`;

interface Mail {
  /** Nothing is sent without an address. */
  readonly to: string | undefined;
  readonly subject: string;
  readonly text: string;
  readonly html?: string;
  readonly replyTo?: string;
  /** The website's own address unless the sender matters. */
  readonly from?: string;
  /** Resend remembers a key for 24 hours and sends a repeated request with the same key only once. */
  readonly idempotencyKey?: string;
}

/** Sends one email through Resend. */
export async function sendMail({ to, from, replyTo, idempotencyKey, ...words }: Mail): Promise<Step> {
  const key = process.env['RESEND_API_KEY'];
  if (!key || !to) return stopped(503, unconfiguredMessage());
  const sender = from ?? process.env['LEAD_FROM'] ?? 'Linkist website <website@linkist.ai>';
  const res = await postJson(
    'https://api.resend.com/emails',
    { from: sender, to: [to], ...words, reply_to: replyTo },
    { authorization: `Bearer ${key}`, ...(idempotencyKey && { 'idempotency-key': idempotencyKey }) },
  );
  return res?.ok ? DONE : stopped(502, 'We could not send that just now. Please try again soon.');
}
