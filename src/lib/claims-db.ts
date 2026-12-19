import type { Application, Claim } from '@/lib/early-access';
import type { LoveSignup } from '@/lib/love100';

/**
 * Early access claims in Linkist's Supabase project (owner, 27 November 2026, D90). The website's server saves each
 * claim through the REST API with the project's secret key: `record_early_access_claim` adds the claim, or updates the
 * row when the same email claims again, and the row then records whether the two emails went out. Nothing else can
 * read or write the table (docs/early-access-claims.sql). Without SUPABASE_URL and SUPABASE_SECRET_KEY nothing is
 * saved and the claim goes by email alone, as before. Failures are reported, never thrown, so a claim is not lost to
 * a slow or paused database.
 */

export type SaveResult = { readonly ok: true; readonly id: number } | { readonly ok: false; readonly reason: string };

const TIMEOUT_MS = 5000;

function settings(): { readonly url: string; readonly key: string } | null {
  const url = process.env['SUPABASE_URL']?.trim().replace(/\/+$/, '');
  const key = process.env['SUPABASE_SECRET_KEY']?.trim();
  return url && key ? { url, key } : null;
}

/** A new secret key (`sb_secret_…`) goes in `apikey` alone; a legacy service_role key is a JWT and goes in both headers. */
export function authHeaders(key: string): Record<string, string> {
  return key.startsWith('eyJ') ? { apikey: key, authorization: `Bearer ${key}` } : { apikey: key };
}

export async function saveClaim(claim: Claim): Promise<SaveResult> {
  const s = settings();
  if (!s) return { ok: false, reason: 'the database is not set up' };
  try {
    const res = await fetch(`${s.url}/rest/v1/rpc/record_early_access_claim`, {
      method: 'POST',
      headers: { ...authHeaders(s.key), 'content-type': 'application/json' },
      body: JSON.stringify({ p_email: claim.email, p_name: claim.name, p_source: claim.source }),
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
    if (!res.ok) return { ok: false, reason: `the database answered ${res.status}` };
    const id: unknown = await res.json();
    return typeof id === 'number' && Number.isSafeInteger(id) ? { ok: true, id } : { ok: false, reason: 'the database returned no row' };
  } catch {
    return { ok: false, reason: 'the database did not answer' };
  }
}

/**
 * A sign-up started on a campaign page (D105, docs/campaign-signups.sql): one row per email and campaign. Starting
 * again counts the try and keeps the first ad tags.
 */
export async function saveCampaignSignup(campaign: string, signup: LoveSignup): Promise<SaveResult> {
  const s = settings();
  if (!s) return { ok: false, reason: 'the database is not set up' };
  try {
    const res = await fetch(`${s.url}/rest/v1/rpc/record_campaign_signup`, {
      method: 'POST',
      headers: { ...authHeaders(s.key), 'content-type': 'application/json' },
      body: JSON.stringify({ p_campaign: campaign, p_email: signup.email, p_marketing: signup.marketing, p_source: signup.source }),
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
    if (!res.ok) return { ok: false, reason: `the database answered ${res.status}` };
    const id: unknown = await res.json();
    return typeof id === 'number' && Number.isSafeInteger(id) ? { ok: true, id } : { ok: false, reason: 'the database returned no row' };
  } catch {
    return { ok: false, reason: 'the database did not answer' };
  }
}

/** Records on the claim's row whether the team's email and the visitor's welcome email went out. */
export async function markEmailed(id: number, emails: { readonly lead: boolean; readonly welcome: boolean }): Promise<boolean> {
  const s = settings();
  if (!s) return false;
  try {
    const res = await fetch(`${s.url}/rest/v1/early_access_claims?id=eq.${id}`, {
      method: 'PATCH',
      headers: { ...authHeaders(s.key), 'content-type': 'application/json', prefer: 'return=minimal' },
      body: JSON.stringify({ lead_emailed: emails.lead, welcome_emailed: emails.welcome }),
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
    return res.ok;
  } catch {
    return false;
  }
}

/**
 * Applications for complimentary Pro from the post-offer page (D98), one row each, saved as pending_review in
 * complimentary_applications (docs/complimentary-applications.sql). The team reviews them in the Table Editor.
 */
export async function saveApplication(a: Application): Promise<SaveResult> {
  const s = settings();
  if (!s) return { ok: false, reason: 'the database is not set up' };
  try {
    const res = await fetch(`${s.url}/rest/v1/complimentary_applications?select=id`, {
      method: 'POST',
      headers: { ...authHeaders(s.key), 'content-type': 'application/json', prefer: 'return=representation' },
      body: JSON.stringify({ name: a.name, email: a.email, mobile: a.mobile, preferred_plan: 'pro_complimentary', reason: a.reason, source: a.source }),
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
    if (!res.ok) return { ok: false, reason: `the database answered ${res.status}` };
    const rows: unknown = await res.json();
    const id = Array.isArray(rows) ? (rows[0] as { id?: unknown } | undefined)?.id : undefined;
    return typeof id === 'number' && Number.isSafeInteger(id) ? { ok: true, id } : { ok: false, reason: 'the database returned no row' };
  } catch {
    return { ok: false, reason: 'the database did not answer' };
  }
}

/** Records on the application's row whether it reached the team's inbox. */
export async function markApplicationEmailed(id: number, lead: boolean): Promise<boolean> {
  const s = settings();
  if (!s) return false;
  try {
    const res = await fetch(`${s.url}/rest/v1/complimentary_applications?id=eq.${id}`, {
      method: 'PATCH',
      headers: { ...authHeaders(s.key), 'content-type': 'application/json', prefer: 'return=minimal' },
      body: JSON.stringify({ lead_emailed: lead }),
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
    return res.ok;
  } catch {
    return false;
  }
}

/**
 * Approved applications still owed their email (D104). The team sets status to approved in the Table Editor, or the
 * site does after AUTO_APPROVE_HOURS (D109); the
 * columns come from docs/complimentary-approval-email.sql. After APPROVAL_TRIES failed sends a row is left for the
 * team to look at.
 */
export interface ApprovedApplication {
  readonly id: number;
  readonly name: string;
  readonly email: string;
  readonly tries: number;
}

export const APPROVAL_TRIES = 12;
const APPROVAL_BATCH = 20;

async function applications(query: string, init: RequestInit = {}): Promise<Response | null> {
  const s = settings();
  if (!s) return null;
  try {
    const res = await fetch(`${s.url}/rest/v1/complimentary_applications?${query}`, {
      ...init,
      cache: 'no-store',
      headers: { ...authHeaders(s.key), 'content-type': 'application/json', ...(init.headers as Record<string, string> | undefined) },
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
    return res.ok ? res : null;
  } catch {
    return null;
  }
}

/** The approved rows with no email yet, oldest first, or null when the database could not be read. */
export async function approvedWithoutEmail(): Promise<ApprovedApplication[] | null> {
  const res = await applications(
    `select=id,name,email,approval_email_tries&status=eq.approved&approval_emailed_at=is.null&approval_email_tries=lt.${APPROVAL_TRIES}&order=id.asc&limit=${APPROVAL_BATCH}`,
  );
  if (!res) return null;
  const rows: unknown = await res.json().catch(() => null);
  if (!Array.isArray(rows)) return null;
  return rows.flatMap((r: Record<string, unknown>) =>
    typeof r['id'] === 'number' && typeof r['name'] === 'string' && typeof r['email'] === 'string' && typeof r['approval_email_tries'] === 'number'
      ? [{ id: r['id'], name: r['name'], email: r['email'], tries: r['approval_email_tries'] }]
      : [],
  );
}

/**
 * Every application waits AUTO_APPROVE_HOURS as "Pending review" and is then approved by itself (management,
 * 19 December 2026, D109): applicants should feel they were looked at, and the team can still decline one in the
 * Table Editor before the time is up. Returns how many were approved, or null when the database could not be reached.
 */
export const AUTO_APPROVE_HOURS = 2;

export async function autoApproveDue(now: Date): Promise<number | null> {
  const before = new Date(now.getTime() - AUTO_APPROVE_HOURS * 3_600_000).toISOString();
  const res = await applications(`status=eq.pending_review&applied_at=lt.${encodeURIComponent(before)}&select=id`, {
    method: 'PATCH',
    headers: { prefer: 'return=representation' },
    body: JSON.stringify({ status: 'approved' }),
  });
  const rows: unknown = res ? await res.json().catch(() => null) : null;
  return Array.isArray(rows) ? rows.length : null;
}

/** Whether this address has had its approval email already, from an earlier application (someone who applied twice). */
export async function approvalAlreadySent(email: string): Promise<boolean | null> {
  const res = await applications(`select=id&email=eq.${encodeURIComponent(email)}&approval_emailed_at=not.is.null&limit=1`);
  const rows: unknown = res ? await res.json().catch(() => null) : null;
  return Array.isArray(rows) ? rows.length > 0 : null;
}

/**
 * Takes a row for this run by counting the try, only while it is still approved, unsent and on the count we read.
 * When two runs overlap the second one changes nothing, so nobody gets the email twice.
 */
export async function takeApproval(a: ApprovedApplication): Promise<boolean> {
  const res = await applications(`id=eq.${a.id}&status=eq.approved&approval_emailed_at=is.null&approval_email_tries=eq.${a.tries}&select=id`, {
    method: 'PATCH',
    headers: { prefer: 'return=representation' },
    body: JSON.stringify({ approval_email_tries: a.tries + 1 }),
  });
  const rows: unknown = res ? await res.json().catch(() => null) : null;
  return Array.isArray(rows) && rows.length === 1;
}

/** Records when the approval email went out. */
export async function markApproved(id: number, at: Date): Promise<boolean> {
  return (
    (await applications(`id=eq.${id}`, { method: 'PATCH', headers: { prefer: 'return=minimal' }, body: JSON.stringify({ approval_emailed_at: at.toISOString() }) })) !== null
  );
}
