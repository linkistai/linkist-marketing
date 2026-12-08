import { NextResponse } from 'next/server';
import { LEGAL_SOURCE_DEFAULT, checkConsoleLegal, fetchConsoleLegal } from '@/lib/legal-sync';
import { readEvent, verifySignature } from '@/lib/webhook';

/**
 * The Admin Console's webhook (D97). After a Publish the console posts {eventId, type, slug?}, signed with
 * LINKIST_WEBHOOK_SECRET. For legal documents the website fetches the published set, checks it, and on success
 * asks Vercel to rebuild through VERCEL_DEPLOY_HOOK_URL; the build fetches the set again (scripts/sync-legal.ts),
 * so the pages change about 2 minutes later. Plans are not connected yet.
 *
 * Answers, as the spec has them: 200 rebuild started; 400 body not understood; 401 signature or timestamp
 * wrong; 422 new data failed a check, previous version kept; 5xx the console retries.
 * Both variables are set by the owner in Vercel, never in the repository.
 */
export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const MAX_BODY = 10_000;
const json = (status: number, body: Record<string, unknown>) => NextResponse.json(body, { status, headers: { 'Cache-Control': 'no-store' } });

export async function POST(req: Request) {
  const secret = process.env['LINKIST_WEBHOOK_SECRET']?.trim() ?? '';
  const hook = process.env['VERCEL_DEPLOY_HOOK_URL']?.trim() ?? '';
  if (secret.length < 32 || !hook.startsWith('https://api.vercel.com/')) {
    return json(503, { ok: false, reason: 'The website is not set up for updates yet (LINKIST_WEBHOOK_SECRET or VERCEL_DEPLOY_HOOK_URL missing).' });
  }

  const body = await req.text();
  if (body.length > MAX_BODY) return json(400, { ok: false, reason: 'Body too large.' });
  const verdict = verifySignature(secret, req.headers.get('x-linkist-timestamp'), req.headers.get('x-linkist-signature'), body, Math.floor(Date.now() / 1000));
  if (!verdict.ok) return json(401, { ok: false, reason: `Refused: ${verdict.reason}.` });

  const event = readEvent(body);
  if (!event) return json(400, { ok: false, reason: 'Body not understood. Expected {"eventId": "...", "type": "plans" | "legal" | "all", "slug"?: "terms" | "privacy"}.' });
  const log = (msg: string) => console.log(`[revalidate] ${event.eventId || 'no eventId'} ${event.type}${event.slug ? `/${event.slug}` : ''}: ${msg}`);

  if (event.type === 'plans') {
    log('plans are not connected yet');
    return json(422, { ok: false, reason: 'Plans are not connected to the website yet. Nothing was changed.' });
  }

  // Check the published legal set first, so a set that would fail the build's checks is reported now.
  let data: unknown;
  try {
    data = await fetchConsoleLegal(process.env['LEGAL_SOURCE_URL']?.trim() || LEGAL_SOURCE_DEFAULT, 8_000);
  } catch (e) {
    log(`console fetch failed: ${(e as Error).message}`);
    return json(502, { ok: false, reason: 'The website could not read the published legal documents from the console. It will try again.' });
  }
  const checked = checkConsoleLegal(data);
  if (!checked.ok) {
    log(`check failed: ${checked.reason}`);
    return json(422, { ok: false, reason: `Previous version kept: ${checked.reason}.` });
  }

  try {
    const res = await fetch(hook, { method: 'POST', signal: AbortSignal.timeout(5_000), cache: 'no-store' });
    if (!res.ok) throw new Error(`deploy hook answered ${res.status}`);
  } catch (e) {
    log(`rebuild not started: ${(e as Error).message}`);
    return json(502, { ok: false, reason: 'The website could not start its rebuild. It will try again.' });
  }

  const refreshed = event.slug ? ['/legal', `/legal/${event.slug}`] : ['/legal', '/legal/terms', '/legal/privacy'];
  log(`rebuild started for version ${checked.version}`);
  return json(200, {
    ok: true,
    refreshed,
    version: checked.version,
    note: event.type === 'all' ? 'Legal documents rebuild in about 2 minutes. Plans are not connected yet.' : 'Live in about 2 minutes.',
  });
}
