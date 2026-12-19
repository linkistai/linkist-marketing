import { execSync } from 'node:child_process';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { GET } from '@/app/api/early-access/approvals/route';
import { approvalCoupon, approvalHtml, approvalText, approvalUrl } from './approval-email';

const CODE = 'TEST-CODE';
const call = (auth = 'Bearer cron-secret-for-tests') => GET(new Request('https://www.linkist.ai/api/early-access/approvals', { headers: { authorization: auth } }));

interface Row {
  id: number;
  name: string;
  email: string;
  status: string;
  applied_at: string;
  approval_emailed_at: string | null;
  approval_email_tries: number;
}

/** A small stand-in for the table and for Resend: it applies the filters the website sends, and delivers a key once. */
function world(rows: Row[], opts: { mail?: () => number; markFails?: () => boolean } = {}) {
  const mails: { to: string[]; subject: string; html: string; text: string; from: string }[] = [];
  const keys = new Set<string>();
  const matches = (r: Row, q: URLSearchParams) =>
    [...q].every(([k, v]) => {
      const cell = r[k as keyof Row];
      if (v.startsWith('eq.')) return String(cell) === v.slice(3);
      if (v === 'is.null') return cell === null;
      if (v === 'not.is.null') return cell !== null;
      if (v.startsWith('lt.')) return typeof cell === 'number' ? cell < Number(v.slice(3)) : String(cell) < v.slice(3);
      return true;
    });
  vi.stubGlobal(
    'fetch',
    vi.fn<typeof fetch>(async (input, init) => {
      const url = new URL(String(input));
      if (url.host === 'api.resend.com') {
        const status = opts.mail?.() ?? 200;
        if (status === 200) {
          const key = new Headers(init?.headers).get('idempotency-key')!;
          if (!keys.has(key)) mails.push(JSON.parse(String(init?.body)));
          keys.add(key);
        }
        return new Response('{}', { status });
      }
      const hit = rows.filter((r) => matches(r, url.searchParams));
      if (init?.method !== 'PATCH') return Response.json(hit.map((r) => ({ ...r })));
      const patch = JSON.parse(String(init.body)) as Partial<Row>;
      if ('approval_emailed_at' in patch && opts.markFails?.()) return new Response(null, { status: 500 });
      hit.forEach((r) => Object.assign(r, patch));
      return Response.json(hit.map((r) => ({ id: r.id })));
    }),
  );
  return mails;
}

const row = (id: number, status = 'approved', more: Partial<Row> = {}): Row => ({ id, name: `Aisha ${'x'.repeat(id)}`, email: `a${id}@example.com`, status, applied_at: new Date().toISOString(), approval_emailed_at: null, approval_email_tries: 0, ...more });
const hoursAgo = (h: number) => new Date(Date.now() - h * 3_600_000).toISOString();

describe('the approval email for complimentary Pro (owner, 15 December 2026, D104)', () => {
  beforeEach(() => {
    vi.stubEnv('CRON_SECRET', 'cron-secret-for-tests');
    vi.stubEnv('COMPLIMENTARY_COUPON', CODE);
    vi.stubEnv('RESEND_API_KEY', 're_test');
    vi.stubEnv('SUPABASE_URL', 'https://example.supabase.co');
    vi.stubEnv('SUPABASE_SECRET_KEY', 'sb_secret_test');
    vi.spyOn(console, 'log').mockImplementation(() => {});
    vi.spyOn(console, 'error').mockImplementation(() => {});
  });
  afterEach(() => {
    vi.unstubAllEnvs();
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it('takes the applicant to Pro in the app with the coupon chosen, in both versions', () => {
    const html = approvalHtml('Aisha', CODE);
    expect(approvalUrl(CODE, 'button')).toContain('https://prm.linkist.ai/plans?plan=pro&period=annual&country=AE&coupon=TEST-CODE&');
    expect(html).toContain('Dear Aisha,');
    expect(html).toContain('Activate my year of Pro</a>');
    expect(html).toContain('coupon=TEST-CODE&amp;utm_source=linkist_ai');
    expect(html).toMatch(/worth <strong>AED&nbsp;[1-9]\d*<\/strong>/);
    expect(html).not.toMatch(/\$\{|\{\{|undefined/);
    expect(approvalText('Aisha', CODE)).toContain(approvalUrl(CODE, 'text'));
  });

  it('fills in the code and the applicant\'s email, like the UAE55 window (D108)', () => {
    const url = approvalUrl(CODE, 'button', 'a+b@example.com');
    expect(url).toBe('https://prm.linkist.ai/plans?plan=pro&period=annual&country=AE&coupon=TEST-CODE&email=a%2Bb%40example.com&utm_source=linkist_ai&utm_medium=email&utm_campaign=complimentary_pro&utm_content=approval_email_button');
    expect(approvalHtml('Aisha', CODE, 'a@example.com')).toContain('coupon=TEST-CODE&amp;email=a%40example.com&amp;utm_source=linkist_ai');
    expect(approvalText('Aisha', CODE, 'a@example.com')).toContain('&email=a%40example.com&');
  });

  it('escapes the name, which a stranger typed', () => {
    expect(approvalHtml('<a href="https://x.example">A</a>', CODE)).not.toContain('<a href="https://x.example">');
  });

  it('refuses a coupon that is missing or malformed', () => {
    expect(approvalCoupon(undefined)).toBeNull();
    expect(approvalCoupon(' ')).toBeNull();
    expect(approvalCoupon('A&B')).toBeNull();
    expect(approvalCoupon(' ABC12 ')).toBe('ABC12');
  });

  it('emails approved applications only, and each one once', async () => {
    const rows = [row(1), row(2, 'pending_review'), row(3, 'declined'), row(4, 'approved', { approval_emailed_at: '2026-12-14T00:00:00Z' }), row(5)];
    const mails = world(rows);
    expect(await (await call()).json()).toEqual({ ok: true, approved: 0, sent: 2, failed: 0, repeats: 0 });
    expect(await (await call()).json()).toEqual({ ok: true, approved: 0, sent: 0, failed: 0, repeats: 0 });
    expect(mails.map((m) => m.to[0])).toEqual(['a1@example.com', 'a5@example.com']);
    expect(mails[0]!.html).toContain('email=a1%40example.com');
    expect(rows[0]!.approval_emailed_at).not.toBeNull();
    expect(rows[1]!.approval_emailed_at).toBeNull();
  });

  it('approves applications after two hours by itself, and leaves declined ones alone (D109)', async () => {
    const rows = [
      row(1, 'pending_review', { applied_at: hoursAgo(2.1) }),
      row(2, 'pending_review', { applied_at: hoursAgo(1.9) }),
      row(3, 'declined', { applied_at: hoursAgo(30) }),
      row(4, 'pending_review', { applied_at: hoursAgo(200) }),
    ];
    const mails = world(rows);
    expect(await (await call()).json()).toEqual({ ok: true, approved: 2, sent: 2, failed: 0, repeats: 0 });
    expect(rows.map((r) => r.status)).toEqual(['approved', 'pending_review', 'declined', 'approved']);
    expect(mails.map((m) => m.to[0])).toEqual(['a1@example.com', 'a4@example.com']);
  });

  it('emails someone who applied twice only once', async () => {
    const rows = [row(1, 'pending_review', { applied_at: hoursAgo(5) }), row(2, 'pending_review', { applied_at: hoursAgo(3), email: 'a1@example.com' })];
    const mails = world(rows);
    expect(await (await call()).json()).toEqual({ ok: true, approved: 2, sent: 1, failed: 0, repeats: 1 });
    expect(await (await call()).json()).toEqual({ ok: true, approved: 0, sent: 0, failed: 0, repeats: 0 });
    expect(mails).toHaveLength(1);
    expect(rows.every((r) => r.approval_emailed_at !== null)).toBe(true);
  });

  it('sends one email when two runs overlap', async () => {
    const mails = world([row(1), row(2)]);
    await Promise.all([call(), call()]);
    expect(mails).toHaveLength(2);
  });

  it('tries a failed send again, and stops after twelve', async () => {
    let down = true;
    const rows = [row(1)];
    const mails = world(rows, { mail: () => (down ? 500 : 200) });
    expect(await (await call()).json()).toEqual({ ok: false, approved: 0, sent: 0, failed: 1, repeats: 0 });
    down = false;
    expect(await (await call()).json()).toEqual({ ok: true, approved: 0, sent: 1, failed: 0, repeats: 0 });
    expect(mails).toHaveLength(1);

    const stuck = [row(1)];
    world(stuck, { mail: () => 422 });
    for (let i = 0; i < 15; i++) await call();
    expect(stuck[0]!.approval_email_tries).toBe(12);
  });

  it('does not deliver twice when the time of sending could not be saved', async () => {
    let first = true;
    const mails = world([row(1)], { markFails: () => first && !(first = false) });
    await call();
    await call();
    expect(mails).toHaveLength(1);
  });

  it('sends nothing without the secret, the coupon or a readable table', async () => {
    const mails = world([row(1)]);
    expect((await call('Bearer wrong')).status).toBe(401);
    expect((await call('')).status).toBe(401);
    vi.stubEnv('COMPLIMENTARY_COUPON', '');
    expect((await call()).status).toBe(503);
    vi.stubEnv('COMPLIMENTARY_COUPON', CODE);
    vi.stubEnv('CRON_SECRET', '');
    expect((await call('Bearer ')).status).toBe(503);
    vi.stubEnv('CRON_SECRET', 'cron-secret-for-tests');
    vi.stubGlobal('fetch', vi.fn<typeof fetch>(async () => new Response('{}', { status: 400 })));
    expect((await call()).status).toBe(502);
    expect(mails).toHaveLength(0);
  });

  it('keeps the coupon out of this public repository', () => {
    const line = execSync('git grep -n "COMPLIMENTARY_COUPON=" -- .env.example', { encoding: 'utf8' });
    expect(line.trim().endsWith('COMPLIMENTARY_COUPON=')).toBe(true);
  });
});
