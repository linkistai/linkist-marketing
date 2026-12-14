/**
 * Plans, the comparison table and AI credit top-ups come from the Linkist Admin Console (sync spec v2,
 * 10 December 2026; D102). The console is the single source of truth: whatever it publishes is shown as sent.
 * This file holds the data format, the checks the spec asks the website to run (section 5), and the
 * wording that turns the data into page text. Nothing here fetches; src/lib/console-data.ts does.
 *
 * No path aliases here: the build script imports this file through tsx.
 */

export const PLANS_SOURCE_DEFAULT = 'https://prm.linkist.ai/functions/publicPlans';

export type Money = 'USD' | 'AED' | 'INR';
export interface Price {
  readonly monthly: number | null;
  readonly yearly: number | null;
}
export interface ConsolePlan {
  readonly key: string;
  readonly name: string;
  readonly status: 'live' | 'upcoming';
  readonly order: number;
  readonly perUser: boolean;
  readonly inComparison: boolean;
  readonly minUsers: number | null;
  readonly price: Readonly<Record<Money, Price>> | null;
}
export interface FeatureGroup {
  readonly key: string;
  readonly label: string;
  readonly order: number;
}
export type FeatureValue =
  | { readonly type: 'yes' | 'no' | 'unlimited' | 'coming_soon' | 'planned' }
  | { readonly type: 'limit'; readonly value: number; readonly per: 'month' | 'year' | null }
  | { readonly type: 'text'; readonly value: string };
export interface Feature {
  readonly key: string;
  readonly group: string;
  readonly order: number;
  readonly label: string;
  readonly enterpriseExtra: boolean;
  readonly values: Readonly<Record<string, FeatureValue>>;
}
export interface TopUp {
  readonly key: string;
  readonly order: number;
  readonly credits: number;
  readonly actions: number | null;
  readonly recommended: boolean;
  readonly price: Readonly<Partial<Record<Money, number>>>;
}
export interface PlansData {
  readonly schemaVersion: 2;
  readonly publishedAt: string;
  readonly plans: readonly ConsolePlan[];
  readonly featureGroups: readonly FeatureGroup[];
  readonly features: readonly Feature[];
  readonly topUps: readonly TopUp[];
}

export type PlansCheck = { ok: true; data: PlansData } | { ok: false; reason: string };

const KEY = /^[a-z0-9_]+$/;
const isObj = (v: unknown): v is Record<string, unknown> => !!v && typeof v === 'object' && !Array.isArray(v);
const isNum = (v: unknown): v is number => typeof v === 'number' && Number.isFinite(v);
const isStr = (v: unknown): v is string => typeof v === 'string' && v.trim().length > 0;
const PER = new Set(['month', 'year', null]);
const SIMPLE = new Set(['yes', 'no', 'unlimited', 'coming_soon', 'planned']);

function checkPrice(p: unknown, where: string): string | null {
  if (!isObj(p)) return `${where} is not an object`;
  for (const k of ['monthly', 'yearly'] as const) {
    const v = p[k];
    if (v !== null && !isNum(v)) return `${where}.${k} is not a number or null`;
    if (isNum(v) && v < 0) return `${where}.${k} is negative`;
  }
  return null;
}

function checkValue(v: unknown, where: string): string | null {
  if (!isObj(v) || typeof v['type'] !== 'string') return `${where} has no type`;
  const t = v['type'];
  if (SIMPLE.has(t)) return null;
  if (t === 'limit') {
    if (!isNum(v['value']) || v['value'] < 0) return `${where} is a limit without a number`;
    if (!PER.has((v['per'] ?? null) as string | null)) return `${where} has an unknown period '${String(v['per'])}'`;
    return null;
  }
  if (t === 'text') return typeof v['value'] === 'string' && v['value'].length <= 60 ? null : `${where} is text that is missing or over 60 characters`;
  return `${where} has an unknown type '${t}'`;
}

/** The checks of spec section 5. Every failure names itself; the reason is shown to the admin word for word. */
export function checkConsolePlans(data: unknown): PlansCheck {
  if (!isObj(data)) return { ok: false, reason: 'the answer is not a JSON object' };
  if (data['schemaVersion'] !== 2) return { ok: false, reason: `expected schemaVersion 2, got ${String(data['schemaVersion'])}` };
  if (!isStr(data['publishedAt']) || Number.isNaN(Date.parse(data['publishedAt']))) return { ok: false, reason: 'publishedAt is missing or not a date' };
  for (const k of ['plans', 'featureGroups', 'features', 'topUps'] as const) if (!Array.isArray(data[k])) return { ok: false, reason: `${k} is missing` };

  const plans = data['plans'] as unknown[];
  if (plans.length === 0) return { ok: false, reason: 'no plans were sent' };
  const planKeys: string[] = [];
  for (const [i, p] of plans.entries()) {
    const at = `plan ${i + 1}`;
    if (!isObj(p)) return { ok: false, reason: `${at} is not an object` };
    if (typeof p['key'] !== 'string' || !KEY.test(p['key'])) return { ok: false, reason: `${at} has a key that is missing or not in the allowed format` };
    const key = p['key'];
    if (planKeys.includes(key)) return { ok: false, reason: `plan '${key}' is sent twice` };
    planKeys.push(key);
    if (!isStr(p['name'])) return { ok: false, reason: `plan '${key}' has no name` };
    if (p['status'] !== 'live' && p['status'] !== 'upcoming') return { ok: false, reason: `plan '${key}' has an unknown status '${String(p['status'])}'` };
    if (!isNum(p['order'])) return { ok: false, reason: `plan '${key}' has no order number` };
    if (typeof p['perUser'] !== 'boolean' || typeof p['inComparison'] !== 'boolean') return { ok: false, reason: `plan '${key}' needs perUser and inComparison as true or false` };
    if (p['minUsers'] !== null && !(isNum(p['minUsers']) && p['minUsers'] > 0)) return { ok: false, reason: `plan '${key}' has a minUsers that is not a number or null` };
    const price = p['price'];
    if (p['status'] === 'live') {
      if (!isObj(price)) return { ok: false, reason: `live plan '${key}' has no price` };
      for (const cur of ['USD', 'AED'] as const) {
        const bad = checkPrice(price[cur], `plan '${key}' ${cur} price`);
        if (bad) return { ok: false, reason: bad };
        const c = price[cur] as Record<string, unknown>;
        if (c['monthly'] === null && c['yearly'] === null) return { ok: false, reason: `live plan '${key}' has neither a monthly nor a yearly ${cur} price` };
      }
      if (price['INR'] !== undefined) {
        const bad = checkPrice(price['INR'], `plan '${key}' INR price`);
        if (bad) return { ok: false, reason: bad };
      }
    } else if (price !== null && !isObj(price)) return { ok: false, reason: `plan '${key}' has a price that is not an object or null` };
  }

  const groups = data['featureGroups'] as unknown[];
  const groupKeys: string[] = [];
  for (const [i, g] of groups.entries()) {
    if (!isObj(g) || typeof g['key'] !== 'string' || !KEY.test(g['key']) || !isStr(g['label']) || !isNum(g['order'])) return { ok: false, reason: `feature group ${i + 1} needs a key, a label and an order` };
    groupKeys.push(g['key']);
  }

  const features = data['features'] as unknown[];
  for (const [i, f] of features.entries()) {
    if (!isObj(f) || typeof f['key'] !== 'string' || !KEY.test(f['key'])) return { ok: false, reason: `comparison row ${i + 1} has a key that is missing or not in the allowed format` };
    const key = f['key'];
    if (!isStr(f['label'])) return { ok: false, reason: `comparison row '${key}' has no label` };
    if (!isNum(f['order'])) return { ok: false, reason: `comparison row '${key}' has no order number` };
    if (typeof f['group'] !== 'string' || !groupKeys.includes(f['group'])) return { ok: false, reason: `comparison row '${key}' names a group that was not sent` };
    if (f['enterpriseExtra'] !== undefined && typeof f['enterpriseExtra'] !== 'boolean') return { ok: false, reason: `comparison row '${key}' has an enterpriseExtra that is not true or false` };
    if (!isObj(f['values'])) return { ok: false, reason: `comparison row '${key}' has no values` };
    for (const plan of planKeys) {
      if (!(plan in f['values'])) return { ok: false, reason: `comparison row '${f['label']}' has no value for plan '${plan}'` };
      const bad = checkValue(f['values'][plan], `comparison row '${f['label']}' for plan '${plan}'`);
      if (bad) return { ok: false, reason: bad };
    }
  }

  const topUps = data['topUps'] as unknown[];
  for (const [i, t] of topUps.entries()) {
    if (!isObj(t) || typeof t['key'] !== 'string' || !KEY.test(t['key'])) return { ok: false, reason: `top-up ${i + 1} has a key that is missing or not in the allowed format` };
    if (!isNum(t['credits']) || t['credits'] <= 0) return { ok: false, reason: `top-up '${t['key']}' has no credit amount above zero` };
    if (!isObj(t['price']) || !isNum(t['price']['USD']) || t['price']['USD'] <= 0) return { ok: false, reason: `top-up '${t['key']}' has no USD price above zero` };
    if (t['price']['AED'] !== undefined && !(isNum(t['price']['AED']) && t['price']['AED'] >= 0)) return { ok: false, reason: `top-up '${t['key']}' has an AED price that is not a number` };
    if (t['actions'] !== undefined && t['actions'] !== null && !isNum(t['actions'])) return { ok: false, reason: `top-up '${t['key']}' has actions that is not a number` };
  }

  const d = data as unknown as PlansData;
  const byOrder = <T extends { order: number }>(a: readonly T[]) => [...a].sort((x, y) => x.order - y.order);
  return {
    ok: true,
    data: {
      ...d,
      plans: byOrder(d.plans),
      featureGroups: byOrder(d.featureGroups),
      features: byOrder(d.features).map((f) => ({ ...f, enterpriseExtra: f.enterpriseExtra === true })),
      topUps: byOrder(d.topUps).map((t) => ({ ...t, recommended: t.recommended === true, actions: isNum(t.actions) ? t.actions : null })),
    },
  };
}

/* ---------- wording ---------- */

const nf = new Intl.NumberFormat('en-US');
/** "$10", "AED 40": the site's own money style (src/lib/glossary formatMoney), repeated here for the build script. */
export const money = (n: number, cur: 'USD' | 'AED') => (cur === 'USD' ? `$${nf.format(n)}` : `AED ${nf.format(n)}`);
/** "$10 (AED 40)", the pricing page's order. */
export const both = (p: Price | null | undefined, aed: Price | null | undefined, k: 'monthly' | 'yearly') => {
  const u = p?.[k];
  const a = aed?.[k];
  return u === null || u === undefined ? null : a === null || a === undefined ? money(u, 'USD') : `${money(u, 'USD')} (${money(a, 'AED')})`;
};

export const isFree = (p: ConsolePlan) => p.status === 'live' && !!p.price && p.price.USD.monthly === 0 && (p.price.USD.yearly ?? 0) === 0;

/** One sentence per plan, in the pricing page's words: "Pro is $10 (AED 40) a month or $100 (AED 400) a year." */
export function planSentence(p: ConsolePlan): string {
  if (p.status === 'upcoming' || !p.price) return `${p.name} is coming soon.`;
  if (isFree(p)) return `${p.name} is free.`;
  const per = p.perUser ? ' per user' : '';
  const m = both(p.price.USD, p.price.AED, 'monthly');
  const y = both(p.price.USD, p.price.AED, 'yearly');
  const min = p.perUser && p.minUsers ? `, minimum ${p.minUsers} users` : '';
  if (m && y) return `${p.name} is ${m}${per} a month or ${y}${per} a year${min}.`;
  if (y) return `${p.name} is ${y}${per} a year, billed annually only${min}.`;
  return `${p.name} is ${m}${per} a month${min}.`;
}

/** Every plan, in order, one sentence each. Upcoming plans share one closing sentence. */
export function plansSummary(d: PlansData): string {
  const live = d.plans.filter((p) => p.status === 'live').map(planSentence);
  const soon = d.plans.filter((p) => p.status === 'upcoming').map((p) => p.name);
  const tail = soon.length === 0 ? '' : soon.length === 1 ? ` ${soon[0]} is coming soon.` : ` ${soon.slice(0, -1).join(', ')} and ${soon.at(-1)} are coming soon.`;
  return live.join(' ') + tail;
}

/** The yearly prices of the paid live plans: "Enhanced is $20 (AED 80) a year. Pro is $100 (AED 400) a year." */
export function yearlySummary(d: PlansData): string {
  return d.plans
    .filter((p) => p.status === 'live' && p.price && !isFree(p) && p.price.USD.yearly !== null)
    .map((p) => `${p.name} is ${both(p.price!.USD, p.price!.AED, 'yearly')}${p.perUser ? ' per user' : ''} a year.`)
    .join(' ');
}

export const planByConsoleKey = (d: PlansData, key: string) => d.plans.find((p) => p.key === key);

/** A comparison cell as text: "Yes", "No", "5 a month", "Unlimited", "Coming soon", "Planned". */
export function valueText(v: FeatureValue): string {
  switch (v.type) {
    case 'yes':
      return 'Yes';
    case 'no':
      return 'No';
    case 'unlimited':
      return 'Unlimited';
    case 'coming_soon':
      return 'Coming soon';
    case 'planned':
      return 'Planned';
    case 'text':
      return v.value;
    case 'limit':
      return `${nf.format(v.value)}${v.per ? ` a ${v.per}` : ''}`;
  }
}

/** A feature's values for the live plans, in words: "Essential 5 a month, Enhanced 20 a month, Pro 1,000 a month". */
export function featureLine(d: PlansData, featureKey: string): string | null {
  const f = d.features.find((x) => x.key === featureKey);
  if (!f) return null;
  return d.plans
    .filter((p) => p.status === 'live')
    .map((p) => `${p.name} ${valueText(f.values[p.key]!).replace(/^Yes$/, 'included').replace(/^No$/, 'not included')}`)
    .join(', ');
}

/** One comparison value in words, lower case for running text: "1,000 a month", "unlimited", "included". */
export function featureValue(d: PlansData, featureKey: string, planKey: string): string | null {
  const v = d.features.find((x) => x.key === featureKey)?.values[planKey];
  if (!v) return null;
  const t = valueText(v);
  return t === 'Yes' ? 'included' : t === 'No' ? 'not included' : v.type === 'text' ? t : t.toLowerCase();
}

/**
 * Text written once in the website's files can carry these placeholders, filled from the published data
 * wherever the text is shown, so no plan price or limit is typed twice (D102):
 *   {{plans}}                 every plan's price, one sentence each
 *   {{yearly}}                the yearly prices of the paid plans
 *   {{plan:<key>}}            one plan's price sentence ("Team is coming soon.")
 *   {{feature:<key>}}         one comparison row across the live plans ("Essential 5 a month, ...")
 *   {{value:<feature>:<plan>}} one comparison cell ("1,000 a month")
 *   {{status:<plan>}}         "Coming soon" or "Available now"
 *   {{min:<plan>}}            the plan's minimum number of users
 * A placeholder whose plan or row the console no longer sends becomes empty, and the test in
 * console-plans.test.ts flags it.
 */
export const PLAN_TOKEN = /\{\{(plans|yearly|plan:[a-z0-9_]+|feature:[a-z0-9_]+|value:[a-z0-9_]+:[a-z0-9_]+|status:[a-z0-9_]+|min:[a-z0-9_]+)\}\}/g;

export function resolveToken(tag: string, d: PlansData): string | null {
  if (tag === 'plans') return plansSummary(d);
  if (tag === 'yearly') return yearlySummary(d);
  const [kind, a = '', b = ''] = tag.split(':');
  if (kind === 'plan') {
    const p = planByConsoleKey(d, a);
    return p ? planSentence(p) : null;
  }
  if (kind === 'feature') return featureLine(d, a);
  if (kind === 'value') return featureValue(d, a, b);
  if (kind === 'status') {
    const p = planByConsoleKey(d, a);
    return p ? (p.status === 'live' ? 'Available now' : 'Coming soon') : null;
  }
  if (kind === 'min') {
    const p = planByConsoleKey(d, a);
    return p?.minUsers ? String(p.minUsers) : null;
  }
  return null;
}

export function fillPlanText(text: string, d: PlansData): string {
  return text.includes('{{') ? text.replace(PLAN_TOKEN, (_, tag: string) => resolveToken(tag, d) ?? '') : text;
}
