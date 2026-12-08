import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { checkConsoleLegal, isoFromLongDate, legalFile } from './legal-sync';
import { readEvent, sign, verifySignature } from './webhook';

const read = (slug: string) => readFileSync(join(process.cwd(), 'content/legal', `${slug}.md`), 'utf8').replace(/\r\n/g, '\n');
const bodyOf = (raw: string) => raw.slice(raw.indexOf('\n---\n') + 5).trim();

/** A console answer rebuilt from the copies in content/legal, as resolveLegalDocuments returns them. */
function answer(over: Record<string, unknown> = {}) {
  return {
    set_key: 'global',
    policy_version: '1.4',
    terms_content: '# Terms of Service\n\n' + bodyOf(read('terms')),
    privacy_content: '# Privacy Policy\n\n' + bodyOf(read('privacy')),
    ...over,
  };
}

describe('checkConsoleLegal', () => {
  it('accepts the published 1.4 set and strips the top heading', () => {
    const r = checkConsoleLegal(answer());
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    expect(r.docs.map((d) => [d.slug, d.version, d.effective])).toEqual([
      ['terms', '1.4', '2026-11-23'],
      ['privacy', '1.4', '2026-11-23'],
    ]);
    expect(r.docs[0]!.body.startsWith('Version 1.4.')).toBe(true);
  });

  it('refuses each kind of bad answer with a reason', () => {
    const cases: [unknown, RegExp][] = [
      [null, /not a JSON object/],
      [answer({ set_key: 'in' }), /global legal set/],
      [answer({ policy_version: '' }), /policy_version/],
      [answer({ terms_content: undefined }), /terms_content is missing/],
      [answer({ privacy_content: '# Privacy Policy\n\nshort' }), /too short/],
      [answer({ policy_version: '1.5' }), /says version 1.4, the set says 1.5/],
      [answer({ terms_content: answer().terms_content.replace('# Terms of Service', '# Terms') }), /does not start with/],
      [answer({ terms_content: answer().terms_content + '\n<script>alert(1)</script>' }), /contains HTML/],
      [answer({ terms_content: answer().terms_content + '\n[x](javascript:alert(1))' }), /javascript:/],
      [answer({ terms_content: answer().terms_content.replace('Effective date: 23 November 2026', 'Effective date: soon') }), /Effective date/],
    ];
    for (const [input, reason] of cases) {
      const r = checkConsoleLegal(input);
      expect(r.ok).toBe(false);
      if (!r.ok) expect(r.reason).toMatch(reason);
    }
  });
});

describe('isoFromLongDate', () => {
  it('reads long dates and refuses impossible ones', () => {
    expect(isoFromLongDate('23 November 2026')).toBe('2026-11-23');
    expect(isoFromLongDate('7 September 2026')).toBe('2026-09-07');
    expect(isoFromLongDate('31 February 2026')).toBeNull();
    expect(isoFromLongDate('November 23, 2026')).toBeNull();
  });
});

describe('legalFile', () => {
  it('writes nothing new when the console matches the copy', () => {
    const r = checkConsoleLegal(answer());
    if (!r.ok) throw new Error(r.reason);
    for (const doc of r.docs) {
      const before = read(doc.slug);
      const out = legalFile(before, doc, '2099-01-01');
      expect(out.changed).toBe(false);
      expect(out.text).toBe(before);
    }
  });

  it('keeps title and summary and takes version, dates and text from the console', () => {
    const before = read('privacy');
    const out = legalFile(before, { slug: 'privacy', version: '1.5', effective: '2027-01-10', body: 'Version 1.5.\n\n## A' }, '2027-01-11');
    expect(out.changed).toBe(true);
    const front = JSON.parse(out.text.slice(8, out.text.indexOf('\n---\n'))) as Record<string, string>;
    expect(front).toMatchObject({ slug: 'privacy', title: 'Privacy Policy', version: '1.5', effective: '2027-01-10', updated: '2027-01-10', imported: '2027-01-11' });
    expect(out.text.endsWith('\n---\n\nVersion 1.5.\n\n## A\n')).toBe(true);
  });
});

describe('webhook signature', () => {
  const secret = 'x'.repeat(40);
  const body = '{"eventId":"e1","type":"legal","slug":"terms"}';
  const now = 1_796_000_000;
  const ts = String(now);

  it('accepts a correct signature within 5 minutes', () => {
    expect(verifySignature(secret, ts, sign(secret, ts, body), body, now + 299)).toEqual({ ok: true });
  });

  it('refuses a wrong secret, a changed body, an old timestamp and missing headers', () => {
    expect(verifySignature(secret, ts, sign('y'.repeat(40), ts, body), body, now).ok).toBe(false);
    expect(verifySignature(secret, ts, sign(secret, ts, body), body.replace('terms', 'privacy'), now).ok).toBe(false);
    expect(verifySignature(secret, ts, sign(secret, ts, body), body, now + 301).ok).toBe(false);
    expect(verifySignature(secret, null, sign(secret, ts, body), body, now).ok).toBe(false);
    expect(verifySignature(secret, ts, null, body, now).ok).toBe(false);
    expect(verifySignature(secret, ts, 'sha256=abc', body, now).ok).toBe(false);
  });

  it('reads events and refuses what it does not understand', () => {
    expect(readEvent(body)).toEqual({ eventId: 'e1', type: 'legal', slug: 'terms' });
    expect(readEvent('{"type":"all"}')).toEqual({ eventId: '', type: 'all' });
    expect(readEvent('{"type":"prices"}')).toBeNull();
    expect(readEvent('{"type":"legal","slug":"cookies"}')).toBeNull();
    expect(readEvent('not json')).toBeNull();
    expect(readEvent('[]')).toBeNull();
  });
});
