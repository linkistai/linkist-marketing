import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { LANDING_PATHS } from '@/components/SiteChrome';
import { ROUTES } from '@/app/sitemap';
import { LOVE, LOVE_PATH, LOVE_WELCOME_PATH, isInAppBrowser, loveAppUrl, loveHidden, loveMissing, readLoveSignup, worthOfDays, type LoveOffer } from './love100';
import { GA4_EVENT_NAME } from './tracking';

const READY: LoveOffer = { live: true, draftOpen: false, days: 100, handoff: '100days', eligibility: 'New members in the UAE', closes: '1 January 2030', starts: 'the day you sign up', cardAtStart: true, chargedFromDay101: true, cancelFree: true, termsApproved: true };

describe('100 Days of Love (D105)', () => {
  it('cannot go live while Linkist still has an answer to give', () => {
    if (LOVE.live) expect(loveMissing(LOVE)).toEqual([]);
    expect(loveMissing(READY)).toEqual([]);
    expect(loveMissing({ ...READY, handoff: null, closes: null })).toEqual(['handoff', 'closes']);
  });

  it('does not exist on the live site until it is live, and stays out of the sitemap', () => {
    expect(loveHidden({ ...READY, live: false }, 'production')).toBe(true);
    expect(loveHidden({ ...READY, live: false, draftOpen: true }, 'production')).toBe(false);
    expect(loveHidden({ ...READY, live: false }, 'preview')).toBe(false);
    expect(loveHidden(READY, 'production')).toBe(false);
    expect(ROUTES.includes(LOVE_PATH)).toBe(LOVE.live);
    expect(ROUTES).not.toContain(LOVE_WELCOME_PATH);
    expect(LANDING_PATHS).toEqual(expect.arrayContaining([LOVE_PATH, LOVE_WELCOME_PATH]));
  });

  it('sends people to the app with the voucher, their email and the ad’s own tags', () => {
    const u = new URL(loveAppUrl(READY, { utm_source: 'meta', utm_campaign: 'popup_teams', fbclid: 'x1' }, 'a+b@example.com')!);
    expect(u.origin + u.pathname).toBe('https://prm.linkist.ai/plans');
    expect(Object.fromEntries(u.searchParams)).toEqual({ plan: 'pro', period: 'annual', offer: '100days', email: 'a+b@example.com', utm_source: 'meta', utm_medium: 'website', utm_campaign: 'popup_teams', utm_content: 'love100_page', fbclid: 'x1' });
    // Surya's flow (18 December 2026): Pro yearly, the campaign named, her campaign tag when the ad sends none.
    expect(Object.fromEntries(new URL(loveAppUrl(LOVE, {}, 'x@y.co')!).searchParams)).toMatchObject({ plan: 'pro', period: 'annual', offer: 'LOVE100', email: 'x@y.co', utm_campaign: '100daysoflove' });
    expect(loveAppUrl({ ...READY, handoff: null }, {})).toBeNull();
  });

  it('reads an email and the optional box, which counts only when ticked', () => {
    expect(readLoveSignup({ email: ' Aisha@Example.com ', source: { utm_source: 'meta', other: 'x' } })).toEqual({ ok: true, signup: { email: 'aisha@example.com', marketing: false, source: { utm_source: 'meta' } } });
    expect(readLoveSignup({ email: 'a@b.co', marketing: true })).toMatchObject({ ok: true, signup: { marketing: true } });
    expect(readLoveSignup({ email: 'nope' }).ok).toBe(false);
    expect(readFileSync('src/components/love/ClaimSheet.tsx', 'utf8')).not.toContain('defaultChecked');
  });

  it('works the value out from the published yearly price', () => {
    expect(worthOfDays(400, 100)).toBe(110);
    expect(readFileSync('src/app/100-days-of-love/page.tsx', 'utf8')).not.toMatch(/AED \d/);
  });

  it('knows the browsers inside other apps, where Google sign-in fails', () => {
    for (const ua of ['Mozilla/5.0 (iPhone) AppleWebKit Instagram 300.0', 'Mozilla/5.0 [FBAN/FBIOS;FBAV/440]', 'Mozilla/5.0 (Linux; Android 14; wv) Chrome/120']) expect(isInAppBrowser(ua), ua).toBe(true);
    for (const ua of ['Mozilla/5.0 (iPhone; CPU iPhone OS 18_0) Version/18.0 Mobile Safari/604.1', 'Mozilla/5.0 (Linux; Android 14; Pixel 8) Chrome/120 Mobile Safari/537.36']) expect(isInAppBrowser(ua), ua).toBe(false);
  });

  it('gives each button an event name GA4 accepts, and points the home screen guide at the app', () => {
    const page = readFileSync('src/app/100-days-of-love/page.tsx', 'utf8');
    const places = [...page.matchAll(/<Claim place="([a-z]+)"/g)].map((m) => m[1]);
    expect(places).toEqual(['header', 'hero', 'steps', 'closing', 'sticky']);
    for (const p of places) expect(`love100_${p}_claim`).toMatch(GA4_EVENT_NAME);
    expect(readFileSync('src/components/love/HomeScreenGuide.tsx', 'utf8')).not.toContain('Open linkist.ai');
  });
});
