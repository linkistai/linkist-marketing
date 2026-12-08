/**
 * The Terms of Service and Privacy Policy come from the Linkist Admin Console (D97). Its public function
 * resolveLegalDocuments returns the published global legal set; every build fetches it
 * (scripts/sync-legal.ts) and the console's webhook (src/app/api/revalidate) checks it before asking Vercel
 * to rebuild. New text is used only when it passes every check in checkConsoleLegal; otherwise the copy in
 * content/legal stays, so the site never shows a broken or empty document.
 *
 * No path aliases here: the build script imports this file through tsx.
 */

export const LEGAL_SOURCE_DEFAULT = 'https://prm.linkist.ai/api/apps/698edf8d04e445ef3afbf92b/functions/resolveLegalDocuments';

/** The two console documents and the heading each must start with. */
export const CONSOLE_DOCS = [
  { slug: 'terms', field: 'terms_content', heading: '# Terms of Service' },
  { slug: 'privacy', field: 'privacy_content', heading: '# Privacy Policy' },
] as const;

export type ConsoleSlug = (typeof CONSOLE_DOCS)[number]['slug'];

export interface ConsoleDoc {
  readonly slug: ConsoleSlug;
  readonly version: string;
  /** ISO date, from the "Effective date:" line. */
  readonly effective: string;
  /** The text without its top heading, which becomes the page title. */
  readonly body: string;
}

export type CheckResult = { ok: true; version: string; docs: readonly ConsoleDoc[] } | { ok: false; reason: string };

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

/** Checks the console's answer. Every rule failing names itself, so the console can show why the website kept its copy. */
export function checkConsoleLegal(data: unknown): CheckResult {
  if (!data || typeof data !== 'object' || Array.isArray(data)) return { ok: false, reason: 'the answer is not a JSON object' };
  const d = data as Record<string, unknown>;
  if (d['set_key'] !== 'global') return { ok: false, reason: `expected the global legal set, got '${String(d['set_key'])}'` };
  const version = d['policy_version'];
  if (typeof version !== 'string' || !/^\d+(\.\d+){0,3}$/.test(version)) return { ok: false, reason: 'policy_version is missing or not a version number' };
  const docs: ConsoleDoc[] = [];
  for (const spec of CONSOLE_DOCS) {
    const raw = d[spec.field];
    if (typeof raw !== 'string') return { ok: false, reason: `${spec.field} is missing` };
    const text = raw.replace(/\r\n/g, '\n').trim();
    const name = spec.heading.slice(2);
    if (text.length < 5_000) return { ok: false, reason: `the ${name} is too short (${text.length} characters)` };
    if (text.length > 500_000) return { ok: false, reason: `the ${name} is too long (${text.length} characters)` };
    if (!text.startsWith(spec.heading + '\n')) return { ok: false, reason: `the ${name} does not start with '${spec.heading}'` };
    if (/<\/?[A-Za-z][^>]*>|<!--/.test(text)) return { ok: false, reason: `the ${name} contains HTML; the website takes plain Markdown only` };
    if (/javascript:/i.test(text)) return { ok: false, reason: `the ${name} contains a javascript: link` };
    const printed = /^Version\s+(\d+(?:\.\d+){0,3})\.?\s*$/m.exec(text)?.[1];
    if (printed !== version) return { ok: false, reason: `the ${name} says version ${printed ?? '(none)'}, the set says ${version}` };
    const dateLine = /^Effective date:\s*(.+?)\s*$/m.exec(text)?.[1];
    const effective = dateLine ? isoFromLongDate(dateLine) : null;
    if (!effective) return { ok: false, reason: `the ${name} has no readable 'Effective date:' line` };
    const sections = text.split('\n').filter((l) => l.startsWith('## ')).length;
    if (sections < 10) return { ok: false, reason: `the ${name} has only ${sections} sections` };
    docs.push({ slug: spec.slug, version, effective, body: text.slice(spec.heading.length).trim() });
  }
  return { ok: true, version, docs };
}

/** Fetches the console's published global set. Throws on a network error, a timeout or a non-JSON answer. */
export async function fetchConsoleLegal(url: string, timeoutMs: number): Promise<unknown> {
  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
    body: '{}',
    signal: AbortSignal.timeout(timeoutMs),
    cache: 'no-store',
  });
  if (!res.ok) throw new Error(`the console answered ${res.status}`);
  return (await res.json()) as unknown;
}

const supplied = (version: string) => `Linkist Admin Console at prm.linkist.ai, global legal set, policy version ${version}, read through its resolveLegalDocuments function`;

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
    title: front['title'],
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
