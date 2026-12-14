import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { checkConsoleLegal, isoFromLongDate, legalFile } from './legal-sync';
import { readEvent, sign, verifySignature } from './webhook';

const read = (slug: string) => readFileSync(join(process.cwd(), 'content/legal', `${slug}.md`), 'utf8').replace(/\r\n/g, '\n');
const bodyOf = (raw: string) => raw.slice(raw.indexOf('\n---\n') + 5).trim();

/** A console answer rebuilt from the copies in content/legal, as resolveLegalDocuments returns them (Phase 2 fields). */
function answer(over: Record<string, unknown> = {}) {
  const front = (slug: string) => JSON.parse(read(slug).slice(8, read(slug).indexOf('\n---\n'))) as Record<string, string>;
  const t = front('terms');
  return {
    policy_version: t['version'],
    effective_date: t['effective'],
    published_at: '2026-12-11T08:45:04.000Z',
    revision: 12,
    change_summary: '',
    terms_content: `# ${t['title']}\n\n` + bodyOf(read('terms')),
    privacy_content: `# ${front('privacy')['title']}\n\n` + bodyOf(read('privacy')),
    ...over,
  };
}

describe('checkConsoleLegal (Phase 2 addendum, section 4)', () => {
  it('accepts the published set, takes version and date from the fields and the title from the # line', () => {
    const a = answer();
    const r = checkConsoleLegal(a);
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    expect(r.docs.map((d) => [d.slug, d.version, d.effective])).toEqual([
      ['terms', a.policy_version, a.effective_date],
      ['privacy', a.policy_version, a.effective_date],
    ]);
    expect(r.docs[0]!.title).toBe('Terms of Service');
    // The body is the text after the # line, exactly as sent.
    expect(r.docs[0]!.body).toBe(bodyOf(read('terms')));
  });

  it('refuses each kind of bad answer with a reason', () => {
    const cases: [unknown, RegExp][] = [
      [null, /not a JSON object/],
      [answer({ policy_version: '' }), /policy_version is missing/],
      [answer({ effective_date: '2026-02-31' }), /effective_date/],
      [answer({ effective_date: '11 December 2026' }), /effective_date/],
      [answer({ terms_content: undefined }), /terms_content is missing/],
      [answer({ terms_content: answer().terms_content.replace(/^# .*\n/, '') }), /no title/],
      [answer({ privacy_content: '# Privacy Policy\n\nNo sections.' }), /no ## section/],
      [answer({ terms_content: answer().terms_content + '\n<script>alert(1)</script>' }), /script, iframe or style/],
      [answer({ terms_content: answer().terms_content + '\n<iframe src="x">' }), /script, iframe or style/],
      [answer({ privacy_content: answer().privacy_content + '\n<STYLE>p{}</STYLE>' }), /script, iframe or style/],
    ];
    for (const [input, reason] of cases) {
      const r = checkConsoleLegal(input);
      expect(r.ok, String(reason)).toBe(false);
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

  it('keeps the summary and takes title, version, dates and text from the console', () => {
    const before = read('privacy');
    const out = legalFile(before, { slug: 'privacy', title: 'Privacy Policy', version: '1.5', effective: '2027-01-10', body: 'Version 1.5.\n\n## A' }, '2027-01-11');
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
