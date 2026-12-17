import { NextResponse } from 'next/server';
import { saveCampaignSignup } from '@/lib/claims-db';
import { clientIp, rateLimit, readJsonObject, sendMail, tooMany, verifyTurnstile } from '@/lib/forms';
import { LOVE, LOVE_CAMPAIGN, loveAppUrl, loveHidden, readLoveSignup } from '@/lib/love100';

/**
 * The email field on 100 Days of Love (D105). Saves the email so Linkist can see who started and did not finish,
 * then answers with the app's address, where the account is made. If the database cannot take it, the email goes to
 * LEAD_TO instead; if neither works, the visitor still goes on, because losing a note must not cost a sign-up. No
 * email is sent to the address typed. Answers 404 on the live site until the offer is live.
 */
export const runtime = 'nodejs';

export async function POST(req: Request) {
  if (loveHidden()) return NextResponse.json({ error: 'Not found' }, { status: 404 });
  const ip = clientIp(req);
  const rl = rateLimit(`love100:${ip}`, 8, 10 * 60 * 1000);
  if (!rl.ok) return tooMany(rl.retryAfter);
  const body = await readJsonObject(req);
  if (!body) return NextResponse.json({ error: 'Bad request' }, { status: 400 });
  if (typeof body['website'] === 'string' && body['website'].trim()) return NextResponse.json({ ok: true, next: null }); // honeypot
  const read = readLoveSignup(body);
  if (!read.ok) return NextResponse.json({ error: read.error }, { status: 422 });
  const ts = await verifyTurnstile(typeof body['turnstile'] === 'string' ? body['turnstile'].slice(0, 4000) : '', ip);
  if (!ts.ok) return NextResponse.json({ error: ts.reason, turnstile: true }, { status: ts.status });

  const s = read.signup;
  const saved = await saveCampaignSignup(LOVE_CAMPAIGN, s);
  if (!saved.ok) {
    console.warn(`[love100] sign-up not saved: ${saved.reason}`);
    await sendMail({
      to: process.env['LEAD_TO'],
      subject: '[linkist website] 100 Days of Love: sign-up started',
      text: [`Email: ${s.email}`, `Tips and offers: ${s.marketing ? 'yes' : 'no'}`, `Came from: ${Object.entries(s.source).map(([k, v]) => `${k}=${v}`).join(', ') || 'no tracking tags'}`, `Not saved in the database: ${saved.reason}`].join('\n'),
    });
  }
  return NextResponse.json({ ok: true, next: loveAppUrl(LOVE, s.source, s.email) });
}
