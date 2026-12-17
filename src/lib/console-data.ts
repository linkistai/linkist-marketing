import { unstable_cache } from 'next/cache';
import { PLANS_SOURCE_DEFAULT, checkConsolePlans, type PlansData } from '@/lib/console-plans';
import { snapshotPlans } from '@/lib/console-snapshot';
import { LEGAL_SOURCE_DEFAULT, checkConsoleLegal, fetchConsoleLegal, type ConsoleDoc, type ConsoleLegalSet, type ConsoleSlug } from '@/lib/legal-sync';

/**
 * Reads what the Admin Console has published (sync spec v2 and the Phase 2 legal addendum, D102). Each read is
 * cached under a tag; the console's webhook (src/app/api/revalidate) checks new data and only then clears the
 * tag, so the pages that use it are rebuilt on their next visit, within seconds. An hourly refresh is the safety
 * net if a webhook never arrives. If the console cannot be read, or what it sends fails a check, the pages keep
 * the last good copy: src/content/console-plans.json for plans and content/legal for the two legal documents,
 * both refreshed by every build (scripts/sync-plans.ts, scripts/sync-legal.ts).
 */

export const PLANS_TAG = 'console-plans';
/** Every page that shows a plan, a price, the comparison or the top-ups. They read the plans tag; the webhook lists them for the admin and refreshes them too. */
export const PLAN_PAGES = ['/', '/pricing', '/teams', '/help', '/features/capture', '/features/teams', '/llms.txt', '/100-days-of-love'] as const;
export const LEGAL_TAG = 'console-legal';
/** Each legal document has its own tag, so a webhook for one slug refreshes that page and the legal index only. */
export const legalTag = (slug: ConsoleSlug) => `${LEGAL_TAG}-${slug}`;

/** Thrown when the console answered but what it sent failed a check: the webhook answers 422 with the reason. */
export class ConsoleCheckError extends Error {}
const HOUR = 3600;

const plansUrl = () => process.env['PLANS_SOURCE_URL']?.trim() || PLANS_SOURCE_DEFAULT;
const legalUrl = () => process.env['LEGAL_SOURCE_URL']?.trim() || LEGAL_SOURCE_DEFAULT;

/** Fetches and checks the published plans. Throws with a reason the admin can read. */
export async function fetchCheckedPlans(timeoutMs: number): Promise<PlansData> {
  const res = await fetch(plansUrl(), { headers: { Accept: 'application/json' }, signal: AbortSignal.timeout(timeoutMs), cache: 'no-store' });
  if (!res.ok) throw new Error(`the console answered ${res.status}`);
  const c = checkConsolePlans((await res.json()) as unknown);
  if (!c.ok) throw new ConsoleCheckError(c.reason);
  return c.data;
}

/** Fetches and checks the published legal set. Throws with a reason the admin can read. */
export async function fetchCheckedLegal(timeoutMs: number): Promise<ConsoleLegalSet> {
  const c = checkConsoleLegal(await fetchConsoleLegal(legalUrl(), timeoutMs));
  if (!c.ok) throw new ConsoleCheckError(c.reason);
  return c;
}

const cachedPlans = unstable_cache(
  async (): Promise<PlansData | null> => {
    try {
      return await fetchCheckedPlans(8_000);
    } catch (e) {
      console.warn(`[console] plans kept from the saved copy: ${(e as Error).message}`);
      return null;
    }
  },
  ['console-plans-v2'],
  { tags: [PLANS_TAG], revalidate: HOUR },
);

export type ConsoleLegalDoc = ConsoleDoc & Omit<ConsoleLegalSet, 'docs'>;

const cachedLegal = (slug: ConsoleSlug) =>
  unstable_cache(
    async (): Promise<ConsoleLegalDoc | null> => {
      try {
        const set = await fetchCheckedLegal(8_000);
        const doc = set.docs.find((d) => d.slug === slug);
        if (!doc) return null;
        return { publishedAt: set.publishedAt, revision: set.revision, changeSummary: set.changeSummary, ...doc };
      } catch (e) {
        console.warn(`[console] ${slug} kept from content/legal: ${(e as Error).message}`);
        return null;
      }
    },
    ['console-legal-v2', slug],
    { tags: [LEGAL_TAG, legalTag(slug)], revalidate: HOUR },
  )();

/** The published plans, or the saved copy. */
export async function getPlans(): Promise<PlansData> {
  return (await cachedPlans()) ?? snapshotPlans();
}

/** One published legal document with its set's version and dates, or null to use content/legal. */
export async function getConsoleLegalDoc(slug: ConsoleSlug): Promise<ConsoleLegalDoc | null> {
  return cachedLegal(slug);
}
