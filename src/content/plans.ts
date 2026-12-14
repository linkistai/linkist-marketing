/**
 * Plan copy, cards and bundles as data (brief 3.5). Plan prices, statuses and the comparison come from the
 * Linkist Admin Console (sync spec v2, D102: src/lib/console-plans.ts and src/lib/console-data.ts), never from
 * this file. What stays here, as the spec has it, is the website's own copy for each plan card: its tagline,
 * badge and bullet lists, keyed by the console's plan key. Card and bundle prices stay here too (owner's price
 * table, 25 September 2026, D58); bundle savings are derived, never typed by hand.
 */
import CONSOLE_SNAPSHOT from '@/content/console-plans.json';
import type { Currency } from '@/lib/glossary';

/** A plan key as the console sends it (essential, enhanced, pro, team, enterprise). */
export type PlanKey = string;

export interface PlanCopy {
  readonly fit: string;
  readonly badge?: string;
  readonly groups: readonly { heading: string; items: readonly string[] }[];
}

/**
 * Card copy per console plan key. A plan the console sends without copy here still gets a card, with its name
 * and price only. Figures in the bullets follow the console's published values (Business card scans, profiles,
 * card templates), which win wherever the two differ (owner, 14 December 2026).
 */
export const PLAN_COPY: Readonly<Record<string, PlanCopy>> = {
  essential: {
    fit: 'Your baseline Linkist identity. Free for as long as you like.',
    groups: [
      { heading: 'Share', items: ['Digital business card with photo', '1 personal profile', '3 card templates', 'QR, URL, email and SMS sharing'] },
      { heading: 'Capture', items: ['Card scan, 5 a month', 'Phone, CSV and VCF import'] },
    ],
  },
  enhanced: {
    fit: 'For a profile that works as hard as you do.',
    groups: [
      { heading: 'Everything in Essential, plus', items: ['Unlimited profile fields', 'Bio, socials, services, products, certifications', '3 profiles: 1 personal, 2 business', '9 card templates and a branded QR'] },
      { heading: 'Capture', items: ['Card scan, 20 a month', 'Lead capture form'] },
    ],
  },
  pro: {
    fit: 'For anyone whose network is too big to hold in their head.',
    badge: 'Most popular',
    groups: [
      { heading: 'Everything in Enhanced, plus', items: ['5 profiles: 1 personal, 4 business', 'Card scans, 1,000 a month'] },
      { heading: 'Relationship intelligence', items: ['AI Enrichment and lead scoring', 'ICP Matching and Network Ask', 'Intelligent Nudges and Top Actions', 'AI voice notetaker and AI Follow-up', 'Deal-tracking mini-CRM'] },
    ],
  },
  team: {
    fit: 'For companies that want relationships to stay with the company.',
    groups: [{ heading: 'Everything in Pro, teamwide', items: ['Contact sharing across the team', 'Centralised admin console', 'Company branding on cards', 'Team directory'] }],
  },
  enterprise: {
    fit: 'For organisations that need single sign-on, integrations and customisation.',
    groups: [{ heading: 'Planned', items: ['Single sign-on (SSO)', 'CRM and HRMS integration', 'Product customisation'] }],
  },
};

/** Where an upcoming plan's card points instead of a sign-up: Teams to its page, Enterprise to the contact form. */
export const UPCOMING_LINK: Readonly<Record<string, { href: string; label: string }>> = {
  team: { href: '/teams', label: 'Explore Teams' },
  enterprise: { href: '/contact', label: 'Talk to us' },
};

/** The explanation line for AI credits and top-up packs, in Linkist's own words (owner, 14 December 2026, D103). */
export const TOPUP_NOTE = "AI credits power Linkist's AI features. Your plan includes a monthly allowance; if you need more, top up with a pack. Credits stay valid for one year from purchase.";

export type Material = 'pvc' | 'wood' | 'metal';
export const MATERIALS: readonly { key: Material; name: string }[] = [
  { key: 'pvc', name: 'PVC' },
  { key: 'wood', name: 'Wood' },
  { key: 'metal', name: 'Metal' },
];

export type TierKey = 'starter' | 'signature';
export interface CardTier {
  readonly key: TierKey;
  readonly name: string;
  readonly blurb: string;
  readonly badge?: string;
  readonly prices: Record<Currency, Record<Material, number>>;
}

/**
 * Every dirham price is the dollar price at AED 4 to the dollar, the rate the plan prices use, so the
 * USD / AED switch shows the same amount everywhere (owner, 16 November 2026, D78). plans.test.ts checks it.
 */
export const AED_PER_USD = 4;

/** One-time prices per material in both currencies (owner's price table, 25 September 2026; dirhams at AED 4 to the dollar since D78). */
export const CARD_TIERS: readonly CardTier[] = [
  {
    key: 'starter',
    name: 'Starter',
    blurb: 'No customisation. Tap and share from day one.',
    prices: { AED: { pvc: 80, wood: 100, metal: 220 }, USD: { pvc: 20, wood: 25, metal: 55 } },
  },
  {
    key: 'signature',
    name: 'Signature',
    blurb: 'Your name and logo on the NFC card.',
    badge: 'Most chosen',
    prices: { AED: { pvc: 100, wood: 140, metal: 260 }, USD: { pvc: 25, wood: 35, metal: 65 } },
  },
];

/** What the store offers per material (walk-through, 10 September). */
export const CARD_OPTIONS = [
  { material: 'PVC', finish: 'Premium PVC', colours: ['White', 'Black'], patterns: ['Minimal', 'Geometric', 'Wave', 'Crystal'] },
  { material: 'Wood', finish: 'Natural wood', colours: ['Cherry'], patterns: ['Minimal'] },
  { material: 'Metal', finish: 'Brushed metal', colours: ['Silver', 'Black'], patterns: ['Minimal', 'Geometric', 'Wave', 'Crystal'] },
] as const;

/** Shipping: the UAE only, shipping included (owner, 14 September; the store's 16-region list is not offered). */
export const SHIPPING_REGIONS = ['United Arab Emirates'] as const;

export interface Bundle {
  readonly key: 'signature' | 'founders';
  readonly name: string;
  readonly includes: string;
  readonly price: Record<Currency, number>;
  readonly priceNote: string;
  readonly featured?: boolean;
  readonly proYears: number | 'lifetime';
}

export const BUNDLES: readonly Bundle[] = [
  { key: 'signature', name: 'Signature Bundle', includes: 'Any Signature NFC card plus 1 year of PRM Pro', price: { USD: 100, AED: 400 }, priceNote: 'bundle price', proYears: 1 },
  { key: 'founders', name: 'Founders Circle Bundle', includes: 'Founders Circle NFC card plus lifetime PRM Pro', price: { USD: 150, AED: 600 }, priceNote: 'one-time bundle price', featured: true, proYears: 'lifetime' },
];

export const BUNDLE_BENEFITS = [
  { title: 'One purchase', body: 'NFC card and PRM Pro together.' },
  { title: 'Better value', body: 'Pay less than buying both separately.' },
  { title: 'Start with the full system', body: 'Share by NFC and use Pro from day one.' },
  { title: 'UAE shipping included', body: 'NFC cards ship within the UAE, shipping included.' },
] as const;

/** Pro's yearly price from the console's published data as of the last build (src/content/console-plans.json). */
const PRO_PRICE = CONSOLE_SNAPSHOT.plans.find((p) => p.key === 'pro')?.price;
const PRO_YEAR: Record<Currency, number> = { USD: PRO_PRICE?.USD.yearly ?? 0, AED: PRO_PRICE?.AED.yearly ?? 0 };
export const proYearly = (cur: Currency) => PRO_YEAR[cur];
const signature = CARD_TIERS.find((t) => t.key === 'signature')!;

/** Signature card plus 1 year of Pro bought separately, against the bundle, per material and currency. Derived, not typed. */
export const immediateSavings = (cur: Currency) =>
  MATERIALS.map((m) => {
    const separately = signature.prices[cur][m.key] + PRO_YEAR[cur];
    const bundle = BUNDLES[0]!.price[cur];
    return { material: m.name, separately, bundle, saving: separately - bundle };
  });

/**
 * Three-year view, per material and currency: the bundle route (bundle in year 1, then Pro yearly)
 * against buying the card and 3 years of Pro separately. The Founders Circle route is one payment.
 */
export const threeYear = (cur: Currency) =>
  MATERIALS.map((m) => {
    const separately = signature.prices[cur][m.key] + PRO_YEAR[cur] * 3;
    const signatureRoute = BUNDLES[0]!.price[cur] + PRO_YEAR[cur] * 2;
    const foundersRoute = BUNDLES[1]!.price[cur];
    return { material: m.name, separately, signatureRoute, signatureSaving: separately - signatureRoute, foundersRoute, foundersSaving: separately - foundersRoute };
  });
