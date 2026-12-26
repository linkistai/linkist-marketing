import { describe, expect, it } from 'vitest';
import { readingMinutes, renderMarkdown } from './markdown';
import { headingId, questionId } from './slug';

const htmlOf = (...lines: string[]) => renderMarkdown(lines.join('\n')).html;

describe('articles and legal documents', () => {
  it('gives every heading an address of its own, also when two read the same', () => {
    const { html, chapters } = renderMarkdown('## Fees & refunds\n\n### Fees & refunds\n\n## ???\n\n#### Too small');
    expect(chapters).toEqual([
      { level: 2, id: 'fees-and-refunds', text: 'Fees & refunds' },
      { level: 3, id: 'fees-and-refunds-2', text: 'Fees & refunds' },
      { level: 2, id: 'section', text: '???' },
    ]);
    expect(html).toMatch(/^<h2 id="fees-and-refunds"><a href="#fees-and-refunds" class="anchor">Fees &amp; refunds<\/a><\/h2>/);
    expect(html).toMatch(/<p>#### Too small<\/p>$/);
  });

  it('joins the lines of a paragraph, and starts a new one after an empty line', () => {
    expect(htmlOf('A card', '  and a phone.', '', 'Nothing else.')).toBe('<p>A card and a phone.</p>\n<p>Nothing else.</p>');
  });

  it('keeps bullets, numbers and words apart when they follow each other without a gap', () => {
    expect(htmlOf('Bring:', '- a card', '* a phone', '1. Tap', '2) Save').split('\n')).toEqual(['<p>Bring:</p>', '<ul><li>a card</li><li>a phone</li></ul>', '<ol><li>Tap</li><li>Save</li></ol>']);
  });

  it('writes marks inside marks', () => {
    expect(htmlOf('**Read [the new terms](/legal/terms)** or *type `<b>`*')).toBe('<p><strong>Read <a href="/legal/terms">the new terms</a></strong> or <em>type <code>&lt;b&gt;</code></em></p>');
  });

  it('numbers the tables and lets a wide one scroll', () => {
    const [first, second] = htmlOf('| Plan | Price |', '| :-- | --: |', '| Pro | **100** |', '', '| Alone |').split('\n');
    expect(first).toContain('<thead><tr><th>Plan</th><th>Price</th></tr></thead><tbody><tr><td>Pro</td><td><strong>100</strong></td></tr></tbody>');
    expect(first).toMatch(/^<div class="table-wrap" tabindex="0" role="region" aria-label="Table 1\./);
    expect(second).toContain('aria-label="Table 2.');
  });

  it('puts a remark in its own box and leaves the rest of the document alone', () => {
    expect(htmlOf('::note', 'Counsel has not *signed* this.', '::', 'Next.')).toBe('<aside class="note"><p>Counsel has not <em>signed</em> this.</p></aside>\n<p>Next.</p>');
  });

  it('never lets a document bring its own HTML or a dangerous address', () => {
    const html = htmlOf('<img src=x onerror=run()> [click](javascript:run) [out](https://example.com/?a=1&b="2")', '', '![x](data:image/png;base64,AA)');
    expect(html).toBe('<p>&lt;img src=x onerror=run()&gt; <a href="#">click</a> <a href="https://example.com/?a=1&amp;b=&quot;2&quot;" rel="noopener noreferrer" target="_blank">out</a></p>');
  });

  it('counts the words people read, not the headings, and rounds to whole minutes', () => {
    expect(renderMarkdown('## Not counted\n\nThree words here.\n\n- and four more words').words).toBe(7);
    expect([0, 90, 310, 1000].map(readingMinutes)).toEqual([1, 1, 2, 5]);
  });
});

describe('addresses made from words', () => {
  it('keeps hyphens in a heading and drops them from a question, as the links out there expect', () => {
    expect(headingId('One-time prices, in AED')).toBe('one-time-prices-in-aed');
    expect(questionId('Is there a one-time price?')).toBe('is-there-a-onetime-price');
  });

  it('stops at 60 characters', () => {
    expect(questionId('word '.repeat(30))).toHaveLength(60);
  });
});
