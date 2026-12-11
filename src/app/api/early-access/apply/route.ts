import { NextResponse } from 'next/server';
import { markApplicationEmailed, saveApplication, type SaveResult } from '@/lib/claims-db';
import { planLabel, readApplication, type Application } from '@/lib/early-access';
import { clientIp, rateLimit, readJsonObject, sendMail, tooMany, verifyTurnstile } from '@/lib/forms';

/**
 * Applications for complimentary Pro from the post-offer page (owner, 11 December 2026, D98). Server validation,
 * honeypot, a per-address rate limit, Turnstile when configured. Each application is saved as Pending Review in
 * Linkist's Supabase project and goes to LEAD_TO; nothing sends the visitor to the app. It counts when either the
 * database or the team's inbox has it. Outside Vercel production, with no mail set up, the confirmation still shows
 * so the page can be reviewed.
 */
export const runtime = 'nodejs';

const dubai = (d: Date) => d.toLocaleString('en-GB', { timeZone: 'Asia/Dubai', dateStyle: 'medium', timeStyle: 'short' });

function leadText(a: Application, now: Date, saved: SaveResult): string {
  const source = Object.entries(a.source).map(([k, v]) => `${k}=${v}`);
  return [
    'Application for complimentary Pro (after the UAE 55 offer closed)',
    '',
    `Name: ${a.name}`,
    `Email: ${a.email}`,
    `Mobile: ${a.mobile}`,
    `Preferred subscription: ${planLabel(a.plan)}`,
    ...(a.reason ? ['', 'Why they should be considered:', a.reason, ''] : []),
    `Applied: ${dubai(now)} (Dubai)`,
    `Came from: ${source.length ? source.join(', ') : 'no tracking tags'}`,
    `Applications database: ${saved.ok ? `saved as Pending Review (row ${saved.id})` : `not saved, ${saved.reason}`}`,
  ].join('\n');
}

export async function POST(req: Request) {
  const ip = clientIp(req);
  const rl = rateLimit(`early-access-apply:${ip}`, 5, 10 * 60 * 1000);
  if (!rl.ok) return tooMany(rl.retryAfter);
  const body = await readJsonObject(req);
  if (!body) return NextResponse.json({ error: 'Bad request' }, { status: 400 });
  if (typeof body['website'] === 'string' && body['website'].trim()) return NextResponse.json({ ok: true, name: '', email: '', plan: 'pro_complimentary' }); // honeypot
  const read = readApplication(body);
  if (!read.ok) return NextResponse.json({ errors: read.errors }, { status: 422 });
  const ts = await verifyTurnstile(typeof body['turnstile'] === 'string' ? body['turnstile'].slice(0, 4000) : '', ip);
  if (!ts.ok) return NextResponse.json({ error: ts.reason, turnstile: true }, { status: ts.status });
  const a = read.application;
  const now = new Date();

  const saved = await saveApplication(a);
  const lead = await sendMail({
    to: process.env['LEAD_TO'],
    subject: `[linkist website] ${planLabel(a.plan)} application: ${a.name}`,
    text: leadText(a, now, saved),
    replyTo: a.email,
  });
  const review = !lead.ok && lead.status === 503 && process.env['VERCEL_ENV'] !== 'production';
  if (!lead.ok && !saved.ok && !review) return NextResponse.json({ error: 'Your application could not be sent. Please try again in a minute.' }, { status: 502 });
  if (saved.ok) await markApplicationEmailed(saved.id, lead.ok);
  return NextResponse.json({ ok: true, name: a.name, email: a.email, plan: a.plan });
}
