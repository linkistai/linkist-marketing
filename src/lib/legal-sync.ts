/**
 * The Terms of Service and Privacy Policy come from the Linkist Admin Console (D97, Phase 2 since D102). Its
 * public function resolveLegalDocuments returns the published fallback (global) set. The pages read it on the
 * server (src/lib/console-data.ts), the console's webhook (src/app/api/revalidate) checks it before refreshing
 * them, and every build copies it into content/legal (scripts/sync-legal.ts), which is what the pages fall back
 * to if the console cannot be read or a new set fails a check. The checks are the Phase 2 addendum's own
 * (10 December 2026), section 4; the text itself is shown as the console sends it.
 *
 * No path aliases here: the build script imports this file through tsx.
 */

export const LEGAL_SOURCE_DEFAULT = 'https://prm.linkist.ai/functions/resolveLegalDocuments';
/** An empty iso returns the fallback set, which is what the website shows (addendum, section 1). */
export const LEGAL_REQUEST_BODY = '{"iso":""}';

/** The two console documents and the field each comes in. */
export const CONSOLE_DOCS = [
  { slug: 'terms', field: 'terms_content', name: 'Terms of Service' },
  { slug: 'privacy', field: 'privacy_content', name: 'Privacy Policy' },
] as const;

export type ConsoleSlug = (typeof CONSOLE_DOCS)[number]['slug'];

export interface ConsoleDoc {
  readonly slug: ConsoleSlug;
  /** The text of its `#` line: the page title. */
  readonly title: string;
  readonly version: string;
  /** ISO date, the set's effective_date. */
  readonly effective: string;
  /** The text after the `#` line, as the console sent it. */
  readonly body: string;
}

export interface ConsoleLegalSet {
  readonly version: string;
  readonly effective: string;
  readonly publishedAt: string | null;
  readonly revision: number | null;
  readonly changeSummary: string;
  readonly docs: readonly ConsoleDoc[];
}

export type CheckResult = ({ ok: true } & ConsoleLegalSet) | { ok: false; reason: string };

const MONTHS = ['january', 'february', 'march', 'april', 'may', 'june', 'july', 'august', 'september', 'october', 'november', 'december'];

/** "23 November 2026" to "2026-11-23", or null when it is not a real date. */
export function isoFromLongDate(s: string): string | null {
  const m = /^(\d{1,2})\s+([A-Za-z]+)\s+(\d{4})$/.exec(s.trim());
  if (!m) return null;
  const month = MONTHS.indexOf(m[2]!.toLowerCase());
  const day = Number(m[1]);
  const year = Number(m[3]);
  if (month < 0) return null;
  const d = new Date(Date.UTC(year, month, day));
  if (d.getUTCDate() !== day || d.getUTCMonth() !== month) return null;
  return d.toISOString().slice(0, 10);
}

/** "2026-11-23" when it is a real date, else null. */
export function validIsoDate(s: unknown): string | null {
  if (typeof s !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(s.trim())) return null;
  const d = new Date(s.trim() + 'T00:00:00Z');
  return !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === s.trim() ? s.trim() : null;
}

/** The addendum's checks (section 4). Every failure names itself; the reason is shown to the admin word for word. */
export function checkConsoleLegal(data: unknown): CheckResult {
  if (!data || typeof data !== 'object' || Array.isArray(data)) return { ok: false, reason: 'the answer is not a JSON object' };
  const d = data as Record<string, unknown>;
  const version = typeof d['policy_version'] === 'string' ? d['policy_version'].trim() : typeof d['policy_version'] === 'number' ? String(d['policy_version']) : '';
  if (!version) return { ok: false, reason: 'policy_version is missing' };
  const effective = validIsoDate(d['effective_date']);
  if (!effective) return { ok: false, reason: `effective_date is missing or not a valid date (${String(d['effective_date'] ?? 'none')})` };
  const docs: ConsoleDoc[] = [];
  for (const spec of CONSOLE_DOCS) {
    const raw = d[spec.field];
    if (typeof raw !== 'string' || !raw.trim()) return { ok: false, reason: `${spec.field} is missing` };
    const text = raw.replace(/\r\n/g, '\n').trim();
    const lines = text.split('\n');
    const titleAt = lines.findIndex((l) => /^#\s+\S/.test(l));
    if (titleAt < 0) return { ok: false, reason: `the ${spec.name} has no title (a line starting with #)` };
    if (!lines.some((l) => /^##\s+\S/.test(l))) return { ok: false, reason: `the ${spec.name} has no ## section` };
    if (/<\s*\/?\s*(script|iframe|style)\b/i.test(text)) return { ok: false, reason: `the ${spec.name} contains a script, iframe or style tag` };
    docs.push({ slug: spec.slug, title: lines[titleAt]!.replace(/^#\s+/, '').trim(), version, effective, body: lines.slice(titleAt + 1).join('\n').trim() });
  }
  const published = typeof d['published_at'] === 'string' && !Number.isNaN(Date.parse(d['published_at'])) ? d['published_at'] : null;
  const revision = typeof d['revision'] === 'number' ? d['revision'] : null;
  const changeSummary = typeof d['change_summary'] === 'string' ? d['change_summary'] : '';
  return { ok: true, version, effective, publishedAt: published, revision, changeSummary, docs };
}

/** Fetches the console's published fallback set. Throws on a network error, a timeout or a non-JSON answer. */
export async function fetchConsoleLegal(url: string, timeoutMs: number): Promise<unknown> {
  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
    body: LEGAL_REQUEST_BODY,
    signal: AbortSignal.timeout(timeoutMs),
    cache: 'no-store',
  });
  if (!res.ok) throw new Error(`the console answered ${res.status}`);
  return (await res.json()) as unknown;
}

const supplied = (version: string) => `Linkist Admin Console at prm.linkist.ai, fallback legal set, policy version ${version}, read through its resolveLegalDocuments function`;

/**
 * The content/legal file for a console document. Title, summary and status stay as the file has them; version,
 * dates and source follow the console. `changed` is false when the text and version are the same, and then the
 * import date is kept too, so an unchanged build writes nothing.
 */
export function legalFile(existing: string, doc: ConsoleDoc, today: string): { changed: boolean; text: string } {
  const m = /^---json\n([\s\S]*?)\n---\n([\s\S]*)$/.exec(existing.replace(/\r\n/g, '\n'));
  if (!m) throw new Error(`content/legal/${doc.slug}.md has no JSON front matter`);
  const front = JSON.parse(m[1]!) as Record<string, unknown>;
  const same = m[2]!.trim() === doc.body && front['version'] === doc.version && front['effective'] === doc.effective;
  const next = {
    slug: doc.slug,
    title: doc.title || front['title'],
    summary: front['summary'],
    status: front['status'] ?? 'published',
    version: doc.version,
    effective: doc.effective,
    updated: doc.effective,
    supplied: supplied(doc.version),
    imported: same && typeof front['imported'] === 'string' ? front['imported'] : today,
  };
  return { changed: !same, text: '---json\n' + JSON.stringify(next, null, 2) + '\n---\n\n' + doc.body + '\n' };
}
