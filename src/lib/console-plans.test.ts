import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import SNAPSHOT from '@/content/console-plans.json';
import { PLAN_TOKEN, checkConsolePlans, fillPlanText, planSentence, plansSummary, resolveToken, valueText, type PlansData } from './console-plans';

const clone = () => JSON.parse(JSON.stringify(SNAPSHOT)) as Record<string, any>; // eslint-disable-line @typescript-eslint/no-explicit-any
const data = (): PlansData => {
  const c = checkConsolePlans(SNAPSHOT);
  if (!c.ok) throw new Error(c.reason);
  return c.data;
};

describe('checkConsolePlans (sync spec v2, section 5)', () => {
  it('accepts the saved copy of the published plans and sorts by order', () => {
    const d = data();
    expect(d.plans.map((p) => p.order)).toEqual([...d.plans.map((p) => p.order)].sort((a, b) => a - b));
    expect(d.features.length).toBeGreaterThan(0);
  });

  it('refuses each kind of bad answer with a reason', () => {
    const cases: [(d: Record<string, any>) => unknown, RegExp][] = [ // eslint-disable-line @typescript-eslint/no-explicit-any
      [() => null, /not a JSON object/],
      [(d) => ({ ...d, schemaVersion: 1 }), /schemaVersion 2/],
      [(d) => ({ ...d, plans: [] }), /no plans/],
      [(d) => (delete d['topUps'], d), /topUps is missing/],
      [(d) => ((d['plans'][0].status = 'beta'), d), /unknown status/],
      [(d) => ((d['plans'].find((p: { status: string }) => p.status === 'live').price.USD = { monthly: null, yearly: null }), d), /neither a monthly nor a yearly USD price/],
      [(d) => ((d['plans'].find((p: { status: string }) => p.status === 'live').price.AED = { monthly: -1, yearly: null }), d), /negative/],
      [(d) => (delete d['plans'].find((p: { status: string }) => p.status === 'live').price.AED, d), /AED price is not an object/],
      [(d) => (delete d['features'][0].values[d['plans'][0].key], d), /has no value for plan/],
      [(d) => ((d['features'][0].values[d['plans'][0].key] = { type: 'maybe' }), d), /unknown type/],
      [(d) => ((d['features'][0].group = 'nowhere'), d), /group that was not sent/],
      [(d) => ((d['topUps'][0].credits = 0), d), /credit amount above zero/],
      [(d) => ((d['topUps'][0].price = { AED: 40 }), d), /no USD price/],
    ];
    for (const [make, reason] of cases) {
      const r = checkConsolePlans(make(clone()));
      expect(r.ok, String(reason)).toBe(false);
      if (!r.ok) expect(r.reason).toMatch(reason);
    }
  });
});

describe('wording from the published data', () => {
  it('writes an annual-only plan with no monthly price, and an upcoming plan with no price at all (acceptance tests 6 and 7)', () => {
    const d = clone();
    const live = d['plans'].find((p: { status: string; price: { USD: { monthly: number | null } } | null }) => p.status === 'live' && p.price && p.price.USD.monthly !== 0);
    live.price.USD.monthly = null;
    live.price.AED.monthly = null;
    const c = checkConsolePlans(d);
    if (!c.ok) throw new Error(c.reason);
    const p = c.data.plans.find((x) => x.key === live.key)!;
    expect(planSentence(p)).toMatch(/a year, billed annually only/);
    expect(planSentence(p)).not.toMatch(/a month/);
    for (const u of c.data.plans.filter((x) => x.status === 'upcoming')) expect(planSentence(u)).toBe(`${u.name} is coming soon.`);
    expect(plansSummary(c.data)).not.toMatch(/undefined|null|NaN/);
  });

  it('formats every comparison value type', () => {
    expect(valueText({ type: 'yes' })).toBe('Yes');
    expect(valueText({ type: 'limit', value: 1000, per: 'month' })).toBe('1,000 a month');
    expect(valueText({ type: 'limit', value: 4, per: null })).toBe('4');
    expect(valueText({ type: 'coming_soon' })).toBe('Coming soon');
    expect(valueText({ type: 'text', value: 'Custom' })).toBe('Custom');
  });

  it('fills every placeholder the website text uses, and each one names a plan or row the console sends', () => {
    const d = data();
    const files = ['src/content/help.ts', 'src/content/features.ts', 'src/app/pricing/page.tsx', 'src/lib/knowledge.ts'];
    for (const f of files) {
      for (const m of readFileSync(f, 'utf8').matchAll(PLAN_TOKEN)) {
        expect(resolveToken(m[1]!, d), `${f}: ${m[0]}`).toBeTruthy();
      }
    }
    expect(fillPlanText('Scans: {{feature:ocr_scans}}.', d)).not.toContain('{{');
  });
});

describe('no plan price typed by hand (spec section 6)', () => {
  it('keeps plan prices out of the website files: they come from the console', () => {
    // Words that would only appear next to a hand-typed plan price.
    const files = ['src/content/help.ts', 'src/content/features.ts', 'src/app/pricing/page.tsx', 'src/app/teams/page.tsx', 'src/lib/knowledge.ts', 'src/app/llms.txt/route.ts', 'src/components/home/PlanCards.tsx', 'src/components/TeamPrice.tsx'];
    const typed = /(\$|USD |AED )[\d,]+(\s*\([^)]*\))?\s*(per user\s*)?(a|per|\/)\s*(month|year|user)/i;
    for (const f of files) {
      const text = readFileSync(f, 'utf8');
      for (const line of text.split('\n')) expect(typed.test(line) ? `${f}: ${line.trim().slice(0, 120)}` : '').toBe('');
    }
  });

  it('never shows a $100 top-up pack unless the console sends one (acceptance test 8)', () => {
    const d = data();
    if (!d.topUps.some((t) => t.price.USD === 100)) {
      expect(readFileSync('src/components/home/TopUps.tsx', 'utf8')).not.toMatch(/\$100|USD 100/);
    }
  });
});
