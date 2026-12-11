/**
 * The UAE 55 early access offer (D77, changed by D79 on 17 November 2026 from Liju's "Linkist UAE 55: website
 * text changes" v2.1 and RatioX Labs' "Early Access Page Changes"): limited places for professionals in the UAE, one
 * year of Pro (annual) through the coupon UAE55, which the app applies by itself, open until the end of
 * 31 December 2026 in Dubai or until the places are taken. The site does not count the places (owner: "Just say
 * 55 places without a counter"), and since 8 December 2026 (D95) it names no number at all: the owner raised
 * the limit to 100 and asked for the 55 to go. The coupon's own limit in the app counts them, and
 * EARLY_ACCESS_CLOSED shows the page as full once they are gone.
 *
 * The offer closes at 5 PM UAE time on 11 December 2026 (owner, 11 December 2026, D98). From then on the page
 * is the post-offer page with the application for complimentary Pro (POST_OFFER, readApplication), and nobody is
 * sent to the app.
 */
export const EARLY_ACCESS = {
  /** 5 PM on 11 December 2026, Dubai time (D98). Before D98 it was the end of 31 December 2026. */
  closes: new Date('2026-12-11T17:00:00+04:00'),
  /** The only country the offer is for, shown on the form and not editable. */
  country: 'United Arab Emirates',
  /** The coupon the link applies. It is named on the page (How it works), so it is not a secret. */
  code: 'UAE55',
} as const;

/** Query parameters a claim carries from the ad that brought the visitor, for the lead email. */
export const SOURCE_KEYS = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term', 'gclid', 'fbclid', 'li_fat_id'] as const;
export type SourceKey = (typeof SOURCE_KEYS)[number];

export interface Claim {
  /** One field, "Name", used to greet the visitor in their email; the app asks for the name itself after payment. */
  readonly name: string;
  readonly email: string;
  readonly source: Partial<Record<SourceKey, string>>;
}

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
/**
 * A name in any script: letters, spaces, apostrophes, hyphens, and full stops that end a word ("Dr. Ahmed").
 * No digits, links or addresses. The welcome email goes to whatever address is typed and greets by this name,
 * so without the rule anyone could have hello@linkist.ai send a stranger their own link (D91).
 */
const NAME = /^(?=.*\p{L})(?:[\p{L}\p{M}'’ -]|\.(?= |$))+$/u;
const text = (v: unknown, max: number) => (typeof v === 'string' ? v : '').replace(/\p{Cc}/gu, ' ').trim().slice(0, max);

/** Checks a claim from the form. Field errors use the form's field names and Liju's wording. */
export function readClaim(body: Record<string, unknown>): { ok: true; claim: Claim } | { ok: false; errors: Record<string, string> } {
  const name = text(body['name'], 80);
  const email = text(body['email'], 200);
  const errors: Record<string, string> = {};
  if (!NAME.test(name)) errors['name'] = 'Enter your name.';
  if (!EMAIL.test(email)) errors['email'] = 'Enter a valid email address.';
  if (Object.keys(errors).length) return { ok: false, errors };
  const raw = body['source'] && typeof body['source'] === 'object' && !Array.isArray(body['source']) ? (body['source'] as Record<string, unknown>) : {};
  const source: Partial<Record<SourceKey, string>> = {};
  for (const k of SOURCE_KEYS) {
    const v = text(raw[k], 200);
    if (v) source[k] = v;
  }
  return { ok: true, claim: { name, email, source } };
}

/** What the claim card says once claims stop (Liju's notes v2.1, section 13). */
export interface Closed {
  readonly state: 'full' | 'closed';
  readonly title: string;
  readonly text?: string;
}

const FULL: Closed = { state: 'full', title: 'All Founding Member places have been claimed.', text: 'You can still try Linkist Pro.' };
const CLOSED: Closed = { state: 'closed', title: 'Our launch offer closed at 5 PM UAE time on 11 December 2026.', text: 'You can still apply for complimentary Pro.' };

/** Why the form no longer takes claims, or null while it is open. EARLY_ACCESS_CLOSED marks the places as taken. */
export function closedState(now: Date, flag: string | undefined): Closed | null {
  if (now.getTime() >= EARLY_ACCESS.closes.getTime()) return CLOSED;
  if (/^(1|true|yes)$/i.test((flag ?? '').trim())) return FULL;
  return null;
}

/** Where each Activate link sits, so the app's reports can tell the confirmation from the email. */
const PLACEMENTS = {
  popup: 'utm_medium=website&utm_content=early_access_popup',
  email: 'utm_medium=email&utm_content=early_access_email',
} as const;

/**
 * "Activate my year of Pro": the app's plans page with Pro (annual), the UAE and the coupon chosen, and the
 * visitor's email filled in (RatioX Labs, 16 November 2026). The parameter names are the app's own, and
 * utm_source=linkist_ai gives the app's Back button its way home. The name is not passed: the app asks for it
 * after payment (Surya, 17 November 2026). Without an email it is the same address with nothing personal in it,
 * which is what the button's href carries, so no tag on the page can read the email from the link.
 */
export function activationUrl(placement: keyof typeof PLACEMENTS, email?: string): string {
  const who = email ? `&email=${encodeURIComponent(email)}` : '';
  return `https://prm.linkist.ai/plans?plan=pro&period=annual&country=AE&coupon=${EARLY_ACCESS.code}${who}&utm_source=linkist_ai&utm_campaign=early_access_uae55&${PLACEMENTS[placement]}`;
}

/**
 * The application for complimentary Pro on the post-offer page (the owner's "09 Post-offer landing page" and
 * "10 Sample application form", 11 December 2026, D98). Every choice is stored as Pending Review for the team;
 * the reason is asked for, and required, only with Pro - Complimentary.
 */
export const PREFERRED_PLANS = [
  { value: 'free', label: 'Free' },
  { value: 'essential', label: 'Essential' },
  { value: 'pro_paid', label: 'Pro - Paid' },
  { value: 'pro_complimentary', label: 'Pro - Complimentary' },
  { value: 'teams', label: 'Teams' },
  { value: 'enterprise', label: 'Enterprise' },
] as const;
export type PreferredPlan = (typeof PREFERRED_PLANS)[number]['value'];
export const COMPLIMENTARY: PreferredPlan = 'pro_complimentary';
export const planLabel = (v: PreferredPlan) => PREFERRED_PLANS.find((p) => p.value === v)?.label ?? v;

export interface Application {
  readonly name: string;
  readonly email: string;
  readonly mobile: string;
  readonly plan: PreferredPlan;
  /** Only with Pro - Complimentary. */
  readonly reason: string | null;
  readonly source: Partial<Record<SourceKey, string>>;
}

/** A mobile number with its country code: + or 00, then 8 to 15 digits, with spaces, brackets or hyphens between. */
const MOBILE = /^(\+|00)[1-9][0-9 ()-]{6,22}$/;
const digits = (s: string) => s.replace(/\D/g, '').length;

/** Checks an application. Field errors use the form's field names. */
export function readApplication(body: Record<string, unknown>): { ok: true; application: Application } | { ok: false; errors: Record<string, string> } {
  const name = text(body['name'], 80);
  const email = text(body['email'], 200).toLowerCase();
  const mobile = text(body['mobile'], 30);
  const planRaw = text(body['plan'], 40);
  const plan = PREFERRED_PLANS.find((p) => p.value === planRaw)?.value;
  const reasonRaw = typeof body['reason'] === 'string' ? body['reason'].replace(/(?![\n\t])\p{Cc}/gu, '').trim() : '';
  const errors: Record<string, string> = {};
  if (!NAME.test(name)) errors['name'] = 'Enter your full name.';
  if (!EMAIL.test(email)) errors['email'] = 'Enter a valid email address.';
  if (!MOBILE.test(mobile) || digits(mobile) < 8 || digits(mobile) > 17) errors['mobile'] = 'Enter your mobile number with the country code, for example +971 50 123 4567.';
  if (!plan) errors['plan'] = 'Choose a subscription.';
  if (plan === COMPLIMENTARY) {
    if (reasonRaw.length < 20) errors['reason'] = 'Tell us a little more, at least 20 characters.';
    else if (reasonRaw.length > 2000) errors['reason'] = 'Keep it under 2,000 characters.';
  }
  if (Object.keys(errors).length || !plan) return { ok: false, errors };
  const raw = body['source'] && typeof body['source'] === 'object' && !Array.isArray(body['source']) ? (body['source'] as Record<string, unknown>) : {};
  const source: Partial<Record<SourceKey, string>> = {};
  for (const k of SOURCE_KEYS) {
    const v = text(raw[k], 200);
    if (v) source[k] = v;
  }
  return { ok: true, application: { name, email, mobile, plan, reason: plan === COMPLIMENTARY ? reasonRaw : null, source } };
}
