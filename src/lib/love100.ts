import { SOURCE_KEYS, type SourceKey } from '@/lib/early-access';

/**
 * 100 Days of Love (D105): 100 days of Linkist Pro free, for the ads that restart with PopUp Teams. The section
 * order is the agency's "Campaign landing page structure"; Surya sent it with a mockup on 16 December 2026 and left
 * the look to us. The owner approved a preview, not a launch. Surya, 17 December 2026 (D106): each sign-up from this
 * page gets its own voucher in the app when they choose Pro; a payment card is taken at the start and Pro is charged
 * from day 101. The campaign details come from the marketing team and Liju.
 *
 * Every fact Linkist still has to answer is null here. While it is null the page shows our suggested wording with a
 * mark on it, and while `live` is false the page, its welcome page and its API answer 404 on the live site, so
 * nothing can go out by accident. love100.test.ts refuses `live: true` with a null left.
 */
export interface LoveOffer {
  readonly live: boolean;
  /**
   * The draft is open on linkist.ai for Linkist to review (owner, 17 December 2026, D107): reachable by its address,
   * still marked as a draft, kept out of search and the sitemap, and linked from nowhere on the site.
   */
  readonly draftOpen: boolean;
  readonly days: number;
  /**
   * What the link to the app carries (`offer=`) so the app gives this person their own 100-day voucher when they
   * choose Pro. Vouchers are individual (Surya, 17 December 2026), so no code goes in the link. The app has to
   * support it first.
   */
  readonly handoff: string | null;
  /** Who can claim, as a short phrase ("New members in the UAE"). */
  readonly eligibility: string | null;
  /** Last day to claim, as it reads on the page ("28 February 2027"). */
  readonly closes: string | null;
  /** When the 100 days start, to follow "from" ("the day you sign up"). */
  readonly starts: string | null;
  /** A payment card is taken at sign-up (Surya, 17 December 2026). */
  readonly cardAtStart: boolean | null;
  /** Pro is charged from day 101 unless the member cancels (Surya, 17 December 2026). */
  readonly chargedFromDay101: boolean | null;
  /** True once Linkist confirms that cancelling before day 101 costs nothing and keeps the free Essential plan. */
  readonly cancelFree: true | null;
  /** True once Linkist has approved the offer terms on the page. */
  readonly termsApproved: true | null;
}

export const LOVE: LoveOffer = {
  live: true,
  draftOpen: false,
  days: 100,
  handoff: 'LOVE100',
  eligibility: 'New members in the UAE and India',
  closes: '31 March 2027',
  starts: 'when Pro is activated',
  cardAtStart: true,
  chargedFromDay101: true,
  cancelFree: true,
  termsApproved: true,
};

/** What India pays from day 101 (Surya's flow, 18 December 2026); the Admin Console holds AED and USD prices only. */
export const LOVE_INDIA_YEARLY = 'INR 5,999';

export const LOVE_PATH = '/100-days-of-love';
export const LOVE_WELCOME_PATH = `${LOVE_PATH}/welcome`;
export const LOVE_CAMPAIGN = '100_days_of_love';
/** The campaign tag on the link to the app, as Surya's flow names it (18 December 2026). */
export const LOVE_APP_CAMPAIGN = '100daysoflove';
/** The app, which is what goes on the home screen; linkist.ai is only the website. */
export const APP_HOST = 'prm.linkist.ai';

/** On the live site the page does not exist until it is live or its draft is opened for review. */
export const loveHidden = (offer: LoveOffer = LOVE, env: string | undefined = process.env['VERCEL_ENV']) =>
  !offer.live && !offer.draftOpen && env === 'production';

/** What is still missing before the page may go live. */
export function loveMissing(offer: LoveOffer): string[] {
  return (['handoff', 'eligibility', 'closes', 'starts', 'cardAtStart', 'chargedFromDay101', 'cancelFree', 'termsApproved'] as const).filter((k) => offer[k] === null);
}

/** The worth of the 100 days at the yearly price, to the nearest 10 dirhams. */
export const worthOfDays = (yearly: number, days: number) => Math.round((yearly * days) / 365 / 10) * 10;

/**
 * The app's plans page with Pro yearly chosen and the campaign named (`offer=LOVE100`), so the app makes this
 * person's own code from their email (D106; Surya's flow, 18 December 2026). The page never makes or shows a code.
 * The email is added only at the click. The ad's own tags go along, so the app's reports see the ad and not the
 * website. Null without a campaign: the preview then says where the visitor would go.
 */
export function loveAppUrl(offer: LoveOffer, source: Partial<Record<SourceKey, string>>, email?: string): string | null {
  if (!offer.handoff) return null;
  const q = new URLSearchParams({ plan: 'pro', period: 'annual', offer: offer.handoff });
  if (email) q.set('email', email);
  const tags: Record<string, string> = { utm_source: 'linkist_ai', utm_medium: 'website', utm_campaign: LOVE_APP_CAMPAIGN, utm_content: 'love100_page', ...source };
  for (const [k, v] of Object.entries(tags)) q.set(k, v);
  return `https://${APP_HOST}/plans?${q.toString()}`;
}

export interface LoveSignup {
  readonly email: string;
  /** Ticked the separate, optional box for tips and offers. */
  readonly marketing: boolean;
  readonly source: Partial<Record<SourceKey, string>>;
}

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const text = (v: unknown, max: number) => (typeof v === 'string' ? v : '').replace(/\p{Cc}/gu, ' ').trim().slice(0, max);

/** The known ad tags out of any object, trimmed. */
export function readSource(raw: unknown): Partial<Record<SourceKey, string>> {
  const from = raw && typeof raw === 'object' && !Array.isArray(raw) ? (raw as Record<string, unknown>) : {};
  const out: Partial<Record<SourceKey, string>> = {};
  for (const k of SOURCE_KEYS) {
    const v = text(from[k], 200);
    if (v) out[k] = v;
  }
  return out;
}

export function readLoveSignup(body: Record<string, unknown>): { ok: true; signup: LoveSignup } | { ok: false; error: string } {
  const email = text(body['email'], 200).toLowerCase();
  if (!EMAIL.test(email)) return { ok: false, error: 'Enter a valid email address.' };
  return { ok: true, signup: { email, marketing: body['marketing'] === true, source: readSource(body['source']) } };
}

/**
 * Browsers inside other apps (Instagram, Facebook, LinkedIn, TikTok, Snapchat, WeChat). Google refuses its sign-in
 * there, and a page cannot be added to the home screen from most of them.
 */
export const isInAppBrowser = (ua: string) => /Instagram|FBAN|FBAV|FB_IAB|FBIOS|LinkedInApp|musical_ly|BytedanceWebview|TikTok|Snapchat|MicroMessenger|; wv\)/i.test(ua);

export const phoneOs = (ua: string): 'ios' | 'android' => (/Android/i.test(ua) ? 'android' : 'ios');
