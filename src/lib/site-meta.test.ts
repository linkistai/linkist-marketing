import { describe, expect, it } from 'vitest';
import { clampDescription, pageMeta } from './site';

describe('clampDescription', () => {
  it('leaves short descriptions alone', () => {
    expect(clampDescription('Short and sweet.')).toBe('Short and sweet.');
  });

  it('cuts at the last sentence end inside 160 characters', () => {
    const long = 'Linkist is a Personal Relationship Manager that captures the people you meet and remembers the context. Pair it with an NFC card or use it alone. Start free, no card required, and add a card any time you like.';
    const out = clampDescription(long);
    expect(out.length).toBeLessThanOrEqual(160);
    expect(out.endsWith('.')).toBe(true);
    expect(out).toBe('Linkist is a Personal Relationship Manager that captures the people you meet and remembers the context. Pair it with an NFC card or use it alone.');
  });

  it('falls back to a word boundary when there is no sentence end', () => {
    const long = 'a'.repeat(50) + ' ' + 'word '.repeat(40);
    const out = clampDescription(long);
    expect(out.length).toBeLessThanOrEqual(161);
    expect(out.endsWith('.')).toBe(true);
    expect(out.includes('  ')).toBe(false);
  });
});

describe('pageMeta', () => {
  it('puts the name last on a page and first on the home page', () => {
    expect(pageMeta('Pricing', 'What it costs.', '/pricing').title).toEqual({ absolute: 'Pricing | Linkist' });
    expect(pageMeta('Remember people.', 'A PRM.', '/').title).toEqual({ absolute: 'Linkist: Remember people.' });
  });

  it('tells a shared link the same as a search engine, with one address for both', () => {
    const { alternates, description, openGraph, twitter } = pageMeta('Help centre', 'Answers.', '/help', { image: '/og/help.png' });
    expect(alternates?.canonical).toMatch(/^https:.*[^/]\/help$/);
    expect(openGraph).toMatchObject({ type: 'website', url: alternates?.canonical, description, title: 'Help centre | Linkist' });
    expect(twitter).toMatchObject({ card: 'summary_large_image', description, images: [expect.stringMatching(/\/og\/help\.png$/)] });
  });

  it('dates an article and hides a draft', () => {
    expect(pageMeta('Tips', 'Short.', '/blogs/tips', { published: '2026-12-01' }).openGraph).toMatchObject({ type: 'article', publishedTime: '2026-12-01', modifiedTime: '2026-12-01' });
    expect(pageMeta('Draft', 'Not yet.', '/legal/draft', { noindex: true }).robots).toEqual({ index: false, follow: false });
  });
});
