import { revalidatePath, revalidateTag } from 'next/cache';
import { NextResponse } from 'next/server';
import { ConsoleCheckError, PLANS_TAG, PLAN_PAGES, fetchCheckedLegal, fetchCheckedPlans, legalTag } from '@/lib/console-data';
import type { ConsoleSlug } from '@/lib/legal-sync';
import { readEvent, verifySignature } from '@/lib/webhook';

/**
 * The Admin Console's webhook (D97; on-demand refresh since D102, sync spec v2 and the Phase 2 legal addendum).
 * After a Publish, or when an admin presses Refresh website, the console posts {eventId, type, slug?}, signed
 * with LINKIST_WEBHOOK_SECRET. The website reads the published data, runs the spec's checks, and only then
 * clears the cache of the pages that show it; they rebuild on their next visit, within seconds. If a check
 * fails, nothing is cleared, so the pages keep the previous version, and the answer is 422 with the reason.
 *
 * Answers, as the spec has them: 200 refreshed; 400 body not understood; 401 signature or timestamp wrong;
 * 422 new data failed a check, previous version kept; 5xx website problem. The secret is set by the owner in
 * Vercel, never in the repository.
 */
export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const MAX_BODY = 10_000;
const json = (status: number, body: Record<string, unknown>) => NextResponse.json(body, { status, headers: { 'Cache-Control': 'no-store' } });
const legalPages = (slug: ConsoleSlug) => [`/legal/${slug}`, '/legal'];

type Outcome = { ok: true; refreshed: string[]; note: string } | { ok: false; status: 422 | 502; reason: string };

async function refreshPlans(): Promise<Outcome> {
  try {
    const d = await fetchCheckedPlans(8_000);
    revalidateTag(PLANS_TAG);
    for (const p of PLAN_PAGES) revalidatePath(p);
    return { ok: true, refreshed: [...PLAN_PAGES], note: `plans published ${d.publishedAt}` };
  } catch (e) {
    if (e instanceof ConsoleCheckError) return { ok: false, status: 422, reason: `Plans: previous version kept, ${e.message}.` };
    return { ok: false, status: 502, reason: `Plans: the website could not read the published plans from the console (${(e as Error).message}).` };
  }
}

async function refreshLegal(slugs: readonly ConsoleSlug[]): Promise<Outcome> {
  try {
    const set = await fetchCheckedLegal(8_000);
    const refreshed = new Set<string>();
    for (const slug of slugs) {
      revalidateTag(legalTag(slug));
      for (const p of legalPages(slug)) {
        revalidatePath(p);
        refreshed.add(p);
      }
    }
    return { ok: true, refreshed: [...refreshed], note: `legal version ${set.version}, effective ${set.effective}` };
  } catch (e) {
    if (e instanceof ConsoleCheckError) return { ok: false, status: 422, reason: `Legal: previous version kept, ${e.message}.` };
    return { ok: false, status: 502, reason: `Legal: the website could not read the published documents from the console (${(e as Error).message}).` };
  }
}

export async function POST(req: Request) {
  const secret = process.env['LINKIST_WEBHOOK_SECRET']?.trim() ?? '';
  if (secret.length < 32) return json(503, { ok: false, reason: 'The website is not set up for updates yet (LINKIST_WEBHOOK_SECRET missing).' });

  const body = await req.text();
  if (body.length > MAX_BODY) return json(400, { ok: false, reason: 'Body too large.' });
  const verdict = verifySignature(secret, req.headers.get('x-linkist-timestamp'), req.headers.get('x-linkist-signature'), body, Math.floor(Date.now() / 1000));
  if (!verdict.ok) return json(401, { ok: false, reason: `Refused: ${verdict.reason}.` });

  const event = readEvent(body);
  if (!event) return json(400, { ok: false, reason: 'Body not understood. Expected {"eventId": "...", "type": "plans" | "legal" | "all", "slug"?: "terms" | "privacy"}.' });
  const log = (msg: string) => console.log(`[revalidate] ${event.eventId || 'no eventId'} ${event.type}${event.slug ? `/${event.slug}` : ''}: ${msg}`);

  const jobs: Promise<Outcome>[] = [];
  if (event.type === 'plans' || event.type === 'all') jobs.push(refreshPlans());
  if (event.type === 'legal' || event.type === 'all') jobs.push(refreshLegal(event.slug ? [event.slug] : ['terms', 'privacy']));
  const outcomes = await Promise.all(jobs);

  const refreshed = outcomes.flatMap((o) => (o.ok ? o.refreshed : []));
  const failed = outcomes.filter((o): o is Extract<Outcome, { ok: false }> => !o.ok);
  for (const o of outcomes) log(o.ok ? `refreshed ${o.refreshed.join(', ')} (${o.note})` : `${o.status} ${o.reason}`);
  if (failed.length === 0) return json(200, { ok: true, refreshed });
  const status = failed.some((f) => f.status === 502) ? 502 : 422;
  return json(status, { ok: false, reason: failed.map((f) => f.reason).join(' '), ...(refreshed.length ? { refreshed } : {}) });
}
