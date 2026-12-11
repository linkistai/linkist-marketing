import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { LANDING_PATHS } from '@/components/SiteChrome';
import { activationUrl, closedState, readApplication, readClaim } from './early-access';
import { GA4_EVENT_NAME } from './tracking';

describe('GA4 events for each button on the early access page (D92)', () => {
  const page = readFileSync('src/app/early-access/page.tsx', 'utf8');
  const form = readFileSync('src/components/early-access/ClaimForm.tsx', 'utf8') + readFileSync('src/components/early-access/ApplyForm.tsx', 'utf8');
  const names = [...`${page}\n${form}`.matchAll(/data-ga4="([^"]+)"|event: '(uae55_[a-z0-9_]+)'|ga4Event\('([A-Za-z0-9_]+)'/g)].map((m) => m[1] ?? m[2] ?? m[3] ?? '');

  it('gives every button its own GA4 event, each a name GA4 accepts', () => {
    expect([...new Set(names)].sort()).toEqual(
      [
        'generate_lead', 'uae55_activate_pro', 'uae55_card_claim', 'uae55_closing_claim', 'uae55_full_see_plans', 'uae55_header_claim', 'uae55_watch_card_demo', 'uae55_watch_intel_demo',
        // The post-offer page (D98).
        'uae55_apply_home', 'uae55_apply_plans', 'uae55_apply_submit', 'uae55_closed_apply', 'uae55_header_apply', 'uae55_post_apply', 'uae55_post_free', 'uae55_post_plans',
      ].sort(),
    );
    for (const n of names) expect(n).toMatch(GA4_EVENT_NAME);
  });

  it('tells the three Claim my year of Pro buttons apart and counts both links to a video as one', () => {
    expect(page.match(/data-ga4="uae55_(header|closing)_claim"/g)).toHaveLength(2);
    expect(form).toContain("ga4Event('uae55_card_claim')");
    expect(page.match(/data-ga4=\{d\.event\}/g)).toHaveLength(2);
    expect(page).toContain('<ClickEvents />');
  });

  it('sends a claim to GA4 as generate_lead with no name or email in it', () => {
    expect(form).toContain("ga4Event('generate_lead', { form_name: 'early_access_uae55' })");
    expect(form).not.toMatch(/ga4Event\('[A-Za-z0-9_]+', \{[^}]*\b(email|name)\b[^}]*\}/);
  });
});

const good = { name: ' Aisha ', email: 'aisha@example.com' };
/** Everything a visitor reads on the early access page, in its email or in its link preview. */
const PAGE_FILES = ['src/app/early-access/page.tsx', 'src/components/early-access/ClaimForm.tsx', 'src/app/api/early-access/route.ts', 'src/lib/early-access.ts', 'src/content/og.ts'];

describe('early access claims (D77, D79)', () => {
  it('takes a name and an email, trimmed, and keeps only the known tracking tags', () => {
    const r = readClaim({ ...good, lastName: 'ignored', country: 'Atlantis', source: { utm_source: 'linkedin', utm_campaign: 'uae55', other: 'x', gclid: '' } });
    expect(r).toEqual({ ok: true, claim: { name: 'Aisha', email: 'aisha@example.com', source: { utm_source: 'linkedin', utm_campaign: 'uae55' } } });
  });

  it('asks nothing about product updates (owner, 26 November 2026, D85)', () => {
    expect(readClaim({ ...good, updates: true })).toEqual({ ok: true, claim: { name: 'Aisha', email: 'aisha@example.com', source: {} } });
    expect(readFileSync('src/components/early-access/ClaimForm.tsx', 'utf8')).not.toContain('type="checkbox"');
  });

  it('takes a name in any script but no links, digits or addresses, so the welcome email carries nobody else’s text (D91)', () => {
    for (const ok of ['Aisha', 'Vivek Chandran', 'Dr. Ahmed Al Mansoori', 'Mary-Jane O’Neil', "D'Souza", 'J. R. R. Tolkien', 'محمد علي', 'Zoë Ångström']) {
      expect(readClaim({ name: ok, email: 'a@example.com' }).ok, ok).toBe(true);
    }
    for (const bad of ['Win at evil.example', 'http://x.y', 'www.spam.io', 'Call 0501234567', 'me@x.com', '...', '-']) {
      expect(readClaim({ name: bad, email: 'a@example.com' }), bad).toEqual({ ok: false, errors: { name: 'Enter your name.' } });
    }
  });

  it('names every missing or wrong field in Liju’s words', () => {
    expect(readClaim({ name: ' ', email: 'not-an-email' })).toEqual({ ok: false, errors: { name: 'Enter your name.', email: 'Enter a valid email address.' } });
  });

  it('stays open until 5 PM UAE time on 11 December 2026 (D98), unless the places are marked as taken', () => {
    const closed = { state: 'closed', title: 'Our launch offer closed at 5 PM UAE time on 11 December 2026.', text: 'You can still apply for complimentary Pro.' };
    expect(closedState(new Date('2026-11-17T10:00:00+04:00'), undefined)).toBeNull();
    expect(closedState(new Date('2026-12-11T16:59:59+04:00'), '')).toBeNull();
    expect(closedState(new Date('2026-12-11T17:00:00+04:00'), undefined)).toEqual(closed);
    expect(closedState(new Date('2026-12-11T13:00:00Z'), undefined)).toEqual(closed);
    expect(closedState(new Date('2027-01-01T00:00:01+04:00'), '1')).toEqual(closed);
    expect(closedState(new Date('2026-11-20T10:00:00+04:00'), '1')).toEqual({ state: 'full', title: 'All Founding Member places have been claimed.', text: 'You can still try Linkist Pro.' });
  });
});

describe('the application for complimentary Pro (D98, D99)', () => {
  const ok = { name: 'Aisha Khan', email: 'Aisha@Example.com', mobile: '+971 50 123 4567', reason: 'I run a sales team and meet 30 people a week.' };
  it('accepts a full application, lowercases the email and keeps the reason', () => {
    const r = readApplication(ok);
    expect(r.ok && r.application).toMatchObject({ email: 'aisha@example.com', reason: ok.reason });
  });
  it('always asks for the reason, and offers no choice of plan (D99)', () => {
    expect(readApplication({ ...ok, reason: '' })).toEqual({ ok: false, errors: { reason: 'Tell us a little more, at least 20 characters.' } });
    const r = readApplication({ ...ok, plan: 'teams' });
    expect(r.ok && Object.keys(r.application).sort()).toEqual(['email', 'mobile', 'name', 'reason', 'source']);
    expect(readFileSync('src/components/early-access/ApplyForm.tsx', 'utf8')).not.toMatch(/<select|Preferred Subscription/);
  });
  it('needs a mobile number with its country code', () => {
    const r = readApplication({ ...ok, mobile: '050 123 4567' });
    expect(r.ok ? {} : r.errors).toHaveProperty('mobile');
    expect(readApplication({ ...ok, mobile: '00971501234567' }).ok).toBe(true);
    expect(readApplication({ ...ok, name: 'http://x.example' }).ok).toBe(false);
  });
});

describe('the hand-off to the app (RatioX Labs, D79)', () => {
  it('opens the plans page with Pro annual, the UAE and the coupon chosen, and the email encoded', () => {
    expect(activationUrl('popup', 'a+b@example.com')).toBe(
      'https://prm.linkist.ai/plans?plan=pro&period=annual&country=AE&coupon=UAE55&email=a%2Bb%40example.com&utm_source=linkist_ai&utm_campaign=early_access_uae55&utm_medium=website&utm_content=early_access_popup',
    );
    const u = new URL(activationUrl('email', 'a+b@example.com'));
    expect(u.searchParams.get('email')).toBe('a+b@example.com');
    expect(u.searchParams.get('utm_medium')).toBe('email');
    expect(u.searchParams.get('utm_content')).toBe('early_access_email');
  });

  it('never carries the name, and leaves the email out of the address the button shows', () => {
    const shown = new URL(activationUrl('popup'));
    expect(shown.searchParams.has('email')).toBe(false);
    expect(shown.searchParams.has('name')).toBe(false);
    expect(new URL(activationUrl('popup', 'x@example.com')).searchParams.has('name')).toBe(false);
  });
});

describe('the page text (Liju’s notes v2.1)', () => {
  it('names no number of places (D95), says 31 December, and never asks anyone to paste a code', () => {
    for (const f of PAGE_FILES) {
      const t = readFileSync(f, 'utf8');
      expect(/\b200 (early|people|places|professionals|Founding)|first 200|All 200/.test(t), f).toBe(false);
      // What visitors read, not the comments; "UAE 55" is the campaign's name, not a number of places.
      const shown = t.replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '');
      expect(/(?<!UAE )\b(55|100) (early|people|places|professionals|members|Founding|UAE-based)|(first|All|our) (55|100)\b|<strong>55<\/strong>/i.test(shown), f).toBe(false);
      expect(t.includes('6 December'), f).toBe(false);
      expect(/paste/i.test(t), f).toBe(false);
    }
  });

  it('says three steps and lists three (owner, 27 November 2026, D86)', () => {
    const page = readFileSync('src/app/early-access/page.tsx', 'utf8');
    const start = page.indexOf('const STEPS = [');
    const steps = page.slice(start, page.indexOf('] as const;', start));
    expect(steps.match(/\{ title: '/g)).toHaveLength(3);
    expect(page).toContain('Three steps, about 60 seconds.');
  });

  it('gives the year of Pro its value as AED 400 (USD 100) everywhere a visitor reads it, the terms included (owner, 27 November 2026, D88, D89)', () => {
    for (const f of PAGE_FILES) expect(readFileSync(f, 'utf8'), f).not.toMatch(/worth USD 100|"ea-figure">\s*USD|USD 100 \(AED 400\)/);
    for (const f of ['src/app/early-access/page.tsx', 'src/components/early-access/ClaimForm.tsx', 'src/app/api/early-access/route.ts', 'src/content/og.ts']) {
      expect(readFileSync(f, 'utf8'), f).toMatch(/AED 400\s*(?:<[^>]+>\s*)*\(USD 100\)/);
    }
  });

  it('strikes through the usual price on the year-of-Pro card with a white line, and says so to screen readers (owner, 1 December 2026, D94)', () => {
    const page = readFileSync('src/app/early-access/page.tsx', 'utf8');
    const card = page.slice(page.indexOf('className="ea-figure"'), page.indexOf('One year of Linkist Pro</h3>'));
    expect(card).toMatch(/<s className="ea-figure__was">\s*AED 400 <span className="ea-figure__usd">\(USD 100\)<\/span>\s*<\/s>/);
    expect(card).toContain('<span className="sr-only">Usually </span>');
    expect(card).toContain('free for Founding Members');
    expect(readFileSync('src/styles/early-access.css', 'utf8')).toMatch(/\.ea-figure__was::after \{[^}]*background: var\(--color-text\)/);
  });

  it('gives the landing page its own header and footer', () => {
    expect(LANDING_PATHS).toContain('/early-access');
  });
});
