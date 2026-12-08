import { ROUTES } from '@/app/sitemap';
import { HELP } from '@/content/help';
import { CARD_TIERS, MATERIALS, PLANS } from '@/content/plans';
import { FEATURES } from '@/content/features';
import { USE_CASES } from '@/content/usecases';
import { getPosts } from '@/lib/blog';
import { SITE_URL } from '@/lib/site';

/** llms.txt: a plain-text map of the site for language models, with the product facts that matter. */
export const dynamic = 'force-static';

/** A readable name for each route, for the Markdown links in the page list. */
function pageName(route: string): string {
  if (route === '/') return 'Home';
  const [, top = '', slug] = route.split('/');
  if (top === 'blogs' && slug) return getPosts().find((p) => p.slug === slug)?.title ?? slug;
  if (top === 'features' && slug) return `Feature: ${FEATURES.find((f) => f.slug === slug)?.name ?? slug}`;
  if (top === 'use-cases' && slug) return `Use case: ${USE_CASES.find((u) => u.slug === slug)?.short ?? slug}`;
  const words = (slug ?? top).replace(/-/g, ' ');
  return words.charAt(0).toUpperCase() + words.slice(1);
}

export function GET() {
  const lines = [
    '# Linkist',
    '',
    '> Linkist is a Personal Relationship Manager (PRM) by RatioX Labs DWC-LLC, Dubai. It captures the people you meet (NFC tap, QR, card scan, phone, CSV and VCF import, voice notes), remembers the context, finds who matters (Natural-Language Search, ICP Matching, Relationship Heat Map, Network Ask) and tells you what to do next (Top Actions, Weekly Planner, Intelligent Nudges, Warm Introductions, AI Follow-up). It pairs with an optional NFC business card in PVC, wood or metal. The free Essential plan needs no card.',
    '',
    '## Facts',
    `- Plans (USD, AED in brackets): ${PLANS.map((p) => `${p.name} ${p.monthly === 0 ? 'free' : `$${p.monthly} (AED ${p.aed.monthly}) a month${p.perUser ? ' per user' : ''}${p.team ? `, $${p.team.usd.yearly} (AED ${p.team.aed.yearly.toLocaleString('en-AE')}) a year for ${p.minUsers} users` : p.yearly ? `, $${p.yearly} (AED ${p.aed.yearly}) a year` : ''}${p.minUsers ? `, minimum ${p.minUsers} users` : ''}`}`).join('; ')}. Enterprise is upcoming. GDPR and SOC 2 Type 2 compliance is planned for the whole product.`,
    `- NFC cards, one-time prices in AED and USD, each including PRM Essential: ${CARD_TIERS.map((t) => `${t.name} ${MATERIALS.map((m) => `${m.name} AED ${t.prices.AED[m.key]} ($${t.prices.USD[m.key]})`).join(', ')}`).join('; ')}. Bundles: Signature Bundle AED 400 ($100), any Signature card plus 1 year of Pro; Founders Circle Bundle AED 600 ($150) one time, Founders Circle card plus lifetime Pro. Ships within the UAE, shipping included`,
    '- The PRM app: choose a plan and create an account at prm.linkist.ai/plans?choose=1 ("Get the App", "Start Now", "Create Free Profile"; Essential is free); sign in at prm.linkist.ai/UnifiedAuth; manage an account at prm.linkist.ai ("Account"). NFC cards are ordered at prm.linkist.ai/store/start ("Get NFC Card"). An NFC card or sticker you already own is activated from the Bring your own NFC page (/bring-your-own), free on any plan. The web app runs on any phone; iPhone and Android apps are coming soon.',
    '- AI features are off until switched on and can be switched off at any time; every result shows its confidence (Terms of Service section 10, Privacy Policy section P5).',
    '- Contact data is handled under the Linkist Terms of Service and Privacy Policy, version 1.4, effective 23 November 2026, at /legal/terms and /legal/privacy. Governed by UAE law as applied in Dubai. No GDPR or SOC 2 certification is claimed.',
    '- The blog at /blogs carries Linkist’s articles, including those first published on linkist.ai/blogs.',
    '',
    '## Pages',
    ...ROUTES.map((r) => `- [${pageName(r)}](${SITE_URL}${r === '/' ? '' : r})`),
    '',
    '## Help centre, first lines',
    ...HELP.slice(0, 40).map((h) => `- ${h.q} ${h.a.split('. ')[0]}.`),
    '',
    'Contact: support@linkist.ai',
  ];
  return new Response(lines.join('\n') + '\n', { headers: { 'content-type': 'text/plain; charset=utf-8' } });
}
