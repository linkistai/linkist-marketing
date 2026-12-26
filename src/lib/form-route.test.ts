import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { POST as community } from '@/app/api/community/route';
import { POST as lead } from '@/app/api/lead/route';
import { POST as subscribe } from '@/app/api/subscribe/route';

const GOOD = { name: 'Aisha Example', email: 'aisha@example.com', topic: 'support', message: 'My card does not open the profile.' };

/** Every test comes from another address, so the limit of one never stops another. */
let visitor = 0;
const post = (route: (req: Request) => Promise<Response>, body: unknown, address = `10.0.0.${visitor}`) =>
  route(new Request('https://linkist.ai/api', { method: 'POST', headers: { 'x-forwarded-for': address }, body: typeof body === 'string' ? body : JSON.stringify(body) }));

/** What went out to Cloudflare and Resend, answered as `answers` says. */
const outside = vi.fn<(url: string, init: RequestInit) => Promise<Response>>();
const sent = (call: number) => JSON.parse(String(outside.mock.calls[call]![1].body)) as Record<string, unknown>;

beforeEach(() => {
  visitor += 1;
  outside.mockReset().mockImplementation(async () => Response.json({ success: true }));
  vi.stubGlobal('fetch', outside);
  vi.stubEnv('RESEND_API_KEY', 'test');
  vi.stubEnv('LEAD_TO', 'team@example.com');
  vi.stubEnv('TURNSTILE_SECRET_KEY', '');
});
afterEach(() => {
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
});

describe('the short forms', () => {
  it('turns a contact message into an email the team can answer', async () => {
    const res = await post(lead, GOOD);
    expect([res.status, await res.json()]).toEqual([200, { ok: true }]);
    expect(outside).toHaveBeenCalledTimes(1);
    expect(outside.mock.calls[0]![0]).toBe('https://api.resend.com/emails');
    expect(sent(0)).toMatchObject({ to: ['team@example.com'], subject: '[linkist website] support: Aisha Example', reply_to: 'aisha@example.com' });
    expect(sent(0)['text']).toContain('My card does not open the profile.');
  });

  it('names every field that needs another look, and sends nothing', async () => {
    const res = await post(lead, { name: ' ', email: 'aisha@', topic: 'toString', message: 'Hi' });
    expect(res.status).toBe(422);
    expect(Object.keys((await res.json()).errors)).toEqual(['name', 'email', 'topic', 'message']);
    expect(outside).not.toHaveBeenCalled();
  });

  it('takes an address for the newsletter and for the community', async () => {
    await post(subscribe, { email: 'aisha@example.com' });
    await post(community, { email: 'aisha@example.com' });
    expect([sent(0)['text'], sent(1)['text']]).toEqual(['Subscribe: aisha@example.com', 'Join the community: aisha@example.com']);
    expect((await post(subscribe, { email: { $ne: '' } })).status).toBe(422);
  });

  it('thanks a robot that fills in the hidden field, and drops the message', async () => {
    const res = await post(lead, { ...GOOD, website: 'https://spam.example' });
    expect(await res.json()).toEqual({ ok: true });
    expect(outside).not.toHaveBeenCalled();
  });

  it('refuses what is not a form', async () => {
    for (const body of ['', 'null', '[]', '"text"', '{broken', JSON.stringify({ message: 'x'.repeat(17_000) })]) {
      visitor += 1;
      expect((await post(lead, body)).status, body.slice(0, 20)).toBe(400);
    }
  });

  it('asks for patience after five tries from one address', async () => {
    for (let n = 0; n < 5; n++) expect((await post(community, { email: 'aisha@example.com' })).status).toBe(200);
    const sixth = await post(community, { email: 'aisha@example.com' });
    expect(sixth.status).toBe(429);
    expect(Number(sixth.headers.get('retry-after'))).toBeGreaterThan(0);
    expect((await post(community, { email: 'aisha@example.com' }, 'somewhere else')).status).toBe(200);
  });

  it('gives out the support address while no mail is set up, and says so when the mail fails', async () => {
    outside.mockResolvedValue(new Response('no', { status: 500 }));
    expect((await post(lead, GOOD)).status).toBe(502);
    vi.stubEnv('LEAD_TO', '');
    const res = await post(lead, GOOD);
    expect(res.status).toBe(503);
    expect((await res.json()).error).toContain('support@linkist.ai');
  });

  it('lets only people through while the check for robots is on', async () => {
    vi.stubEnv('TURNSTILE_SECRET_KEY', 'test');
    const unchecked = await post(lead, GOOD);
    expect([unchecked.status, await unchecked.json()]).toMatchObject([400, { turnstile: true }]);

    outside.mockResolvedValueOnce(Response.json({ success: false }));
    expect((await post(lead, { ...GOOD, turnstile: 'old' })).status).toBe(403);
    outside.mockRejectedValueOnce(new Error('offline'));
    expect((await post(lead, { ...GOOD, turnstile: 'pass' })).status).toBe(502);

    expect((await post(lead, { ...GOOD, turnstile: 'pass' })).status).toBe(200);
    expect(outside.mock.calls.map(([url]) => new URL(url).hostname)).toEqual(['challenges.cloudflare.com', 'challenges.cloudflare.com', 'challenges.cloudflare.com', 'api.resend.com']);
  });
});
