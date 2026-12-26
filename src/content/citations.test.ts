import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

/**
 * Answers on the site quote the Terms (T) and the Privacy Policy (P) by section number, and a new version from the
 * Admin Console can move those numbers. This is what each quoted section is about. When a test here fails, read the
 * new version, correct the answers, and only then this list.
 */
const ABOUT: Readonly<Record<string, string>> = {
  'T 1': 'Who these terms apply to',
  'T 4': 'Your account and profile address',
  'T 5': 'What Linkist is, and is not',
  'T 6': 'Who is responsible for what',
  'T 10': 'AI features',
  'T 12': 'Sharing your profile and collecting contacts',
  'T 13': 'Prices and currency',
  'T 14': 'Payments, renewal and cancellation',
  'T 17': 'Cards, Card Writer and your own NFC tags',
  'T 19.1': 'Who agrees',
  'T 19.4': 'Team contacts and personal contacts',
  'T 21': 'Pausing or closing accounts',
  'T 22': 'Our responsibility and its limits',
  'P 2': 'What we collect, and where it comes from',
  'P 4': 'Your choices',
  'P 5': 'AI, profiling and added information',
  'P 10': 'How long we keep data',
  'P 11': 'Your rights',
};

const read = (path: string) => readFileSync(new URL(`../../${path}`, import.meta.url), 'utf8');

/** Every "(T 17, 22)" in these files, as "T 17" and "T 22". */
function quoted(files: readonly string[]): Set<string> {
  const found = new Set<string>();
  for (const [, list = ''] of files.map(read).join('\n').matchAll(/\(([TP] \d[\d., TP]*)\)/g)) {
    let letter = '';
    for (const part of list.split(', ')) {
      const [first = '', second] = part.split(' ');
      if (second) letter = first;
      found.add(`${letter} ${second ?? first}`);
    }
  }
  return found;
}

/** The headings of a saved legal document by the way answers quote them: "T 19.1" is "Who agrees". */
function headings(letter: 'T' | 'P', file: string): Map<string, string> {
  return new Map([...read(file).matchAll(/^#{2,3} P?(\d+(?:\.\d+)?)\.? (.+)$/gm)].map(([, number, title = '']) => [`${letter} ${number}`, title.trim()]));
}

describe('sections quoted in answers', () => {
  it('lists every section the pages quote, and no other', () => {
    const pages = ['src/content/help.ts', 'src/app/pricing/page.tsx', 'src/app/bring-your-own/page.tsx'];
    expect([...quoted(pages)].sort()).toEqual(Object.keys(ABOUT).sort());
  });

  it('finds each one under its number in the saved Terms and Privacy Policy', () => {
    const now = new Map([...headings('T', 'content/legal/terms.md'), ...headings('P', 'content/legal/privacy.md')]);
    expect(Object.fromEntries(Object.keys(ABOUT).map((section) => [section, now.get(section)]))).toEqual(ABOUT);
  });
});
