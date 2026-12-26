import { headingId } from './slug';

/**
 * The formatting that articles and legal documents are written in, turned into HTML. It is a small part of
 * Markdown: headings of two sizes, paragraphs, bullet and numbered lists, tables, pictures with a caption, and
 * bold, italics, code and links inside a line. Three boxes of our own open with `::note` (a remark), `::flow`
 * (steps, one on each line) or `::cards` (`Title | text` on each line) and close with `::`.
 *
 * The text is first cut into blocks, then every block is written out. All text is escaped on the way, so a
 * document cannot bring HTML of its own.
 */

/** A heading, for the list of contents. */
export interface Chapter {
  readonly id: string;
  readonly text: string;
  readonly level: 2 | 3;
}

/** What a line can be, tried in this order. Boxes and pictures may be indented; the rest starts at the margin. */
const LINES = {
  blank: /^\s*$/,
  box: /^\s*::(note|flow|cards)$/,
  picture: /^\s*!\[([^\]]*)\]\(([^)\s]+)(?:\s+"([^"]*)")?\)$/,
  row: /^\|(.*)\|$/,
  heading: /^(#{2,3})\s+(.+)$/,
  bullet: /^[-*]\s+(.+)$/,
  number: /^\d+[.)]\s+(.+)$/,
  words: /^\s*(.+)$/,
} as const;
type LineKind = keyof typeof LINES;

function readLine(line: string): { kind: LineKind; parts: readonly string[] } {
  for (const kind of Object.keys(LINES) as LineKind[]) {
    const match = LINES[kind].exec(line);
    if (match) return { kind, parts: match.slice(1).map((part) => (part ?? '').trim()) };
  }
  return { kind: 'blank', parts: [] };
}

type Block =
  | { readonly kind: 'heading'; readonly level: 2 | 3; readonly text: string }
  | { readonly kind: 'picture'; readonly alt: string; readonly src: string; readonly caption: string }
  | { readonly kind: 'table'; readonly rows: readonly (readonly string[])[] }
  | { readonly kind: 'words'; readonly text: string }
  | { readonly kind: 'bullet' | 'number' | 'note' | 'flow' | 'cards'; readonly items: readonly string[] };

const cellsOf = (row: string) => row.split('|').map((cell) => cell.trim());
/** The line of dashes under a table's first row. */
const isRule = (cells: readonly string[]) => cells.every((cell) => /^:?-{2,}:?$/.test(cell));

function cut(source: string): Block[] {
  const lines = source.split(/\r?\n/).map((line) => line.trimEnd());
  const blocks: Block[] = [];
  let next = 0;
  while (next < lines.length) {
    const { kind, parts } = readLine(lines[next]!);
    const [first = '', second = '', third = ''] = parts;
    next += 1;

    if (kind === 'box') {
      const closing = lines.findIndex((line, n) => n >= next && line.trim() === '::');
      const end = closing < 0 ? lines.length : closing;
      const items = lines.slice(next, end).map((line) => line.trim());
      blocks.push({ kind: first as 'note' | 'flow' | 'cards', items: items.filter(Boolean) });
      next = end + 1;
    } else if (kind === 'heading') blocks.push({ kind, level: first.length === 2 ? 2 : 3, text: second });
    else if (kind === 'picture') blocks.push({ kind, alt: first, src: second, caption: third });
    else if (kind !== 'blank') {
      // Rows, list items and lines of a paragraph go together with the ones of their kind right below them.
      const run = [first];
      while (next < lines.length) {
        const below = readLine(lines[next]!);
        if (below.kind !== kind) break;
        run.push(below.parts[0] ?? '');
        next += 1;
      }
      if (kind === 'words') blocks.push({ kind, text: run.join(' ') });
      else if (kind === 'row') blocks.push({ kind: 'table', rows: run.map(cellsOf).filter((cells) => !isRule(cells)) });
      else blocks.push({ kind, items: run });
    }
  }
  return blocks;
}

const ENTITY: Readonly<Record<string, string>> = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' };
const plain = (text: string) => text.replace(/[&<>"]/g, (sign) => ENTITY[sign]!);
const element = (tag: string, inside: string) => `<${tag}>${inside}</${tag}>`;

const MARKS = /`(?<code>[^`]+)`|\*\*(?<bold>[^*]+)\*\*|\*(?<italic>[^*]+)\*|\[(?<label>[^\]]+)\]\((?<to>[^)\s]+)\)/g;

/** A link. Other sites open in a new tab, and an address of any other kind, such as `javascript:`, leads nowhere. */
function link(label: string, to: string): string {
  const away = /^https?:\/\//.test(to);
  const safe = away || /^(\/|#|mailto:)/.test(to);
  return `<a href="${safe ? plain(to) : '#'}"${away ? ' rel="noopener noreferrer" target="_blank"' : ''}>${inline(label)}</a>`;
}

function inline(text: string): string {
  const out: string[] = [];
  let done = 0;
  for (const mark of text.matchAll(MARKS)) {
    const { code, bold, italic, label = '', to = '' } = mark.groups ?? {};
    out.push(plain(text.slice(done, mark.index)));
    if (code) out.push(element('code', plain(code)));
    else if (bold) out.push(element('strong', inline(bold)));
    else if (italic) out.push(element('em', inline(italic)));
    else out.push(link(label, to));
    done = mark.index + mark[0].length;
  }
  out.push(plain(text.slice(done)));
  return out.join('');
}

const listItems = (items: readonly string[]) => items.map((item) => element('li', inline(item))).join('');
const rowOf = (cells: readonly string[], tag: 'th' | 'td') => element('tr', cells.map((cell) => element(tag, inline(cell))).join(''));

function table([head = [], ...body]: readonly (readonly string[])[], number: number): string {
  const inside = element('thead', rowOf(head, 'th')) + element('tbody', body.map((cells) => rowOf(cells, 'td')).join(''));
  return `<div class="table-wrap" tabindex="0" role="region" aria-label="Table ${number}. Scroll sideways to see all of it.">${element('table', inside)}</div>`;
}

function card(line: string): string {
  const [title = '', ...text] = line.split('|');
  return element('li', element('strong', inline(title.trim())) + element('p', inline(text.join('|').trim())));
}

const countWords = (text: string) => text.split(/\s+/).filter(Boolean).length;

/** The HTML, its headings for the list of contents, and the number of words in the running text. */
export function renderMarkdown(source: string): { html: string; chapters: Chapter[]; words: number } {
  const chapters: Chapter[] = [];
  const headings = new Map<string, number>();
  let tables = 0;
  let words = 0;

  const write = (block: Block): string => {
    switch (block.kind) {
      case 'heading': {
        const { level, text } = block;
        const name = headingId(text) || 'section';
        const uses = (headings.get(name) ?? 0) + 1;
        headings.set(name, uses);
        const id = uses > 1 ? `${name}-${uses}` : name;
        chapters.push({ id, text, level });
        return `<h${level} id="${id}"><a href="#${id}" class="anchor">${inline(text)}</a></h${level}>`;
      }
      case 'picture': {
        if (!/^(https?:\/\/|\/)/.test(block.src)) return '';
        const caption = block.caption && element('figcaption', inline(block.caption));
        return `<figure><img src="${plain(block.src)}" alt="${plain(block.alt)}" loading="lazy" decoding="async" />${caption}</figure>`;
      }
      case 'note':
        return `<aside class="note">${block.items.map((line) => element('p', inline(line))).join('')}</aside>`;
      case 'words':
        words += countWords(block.text);
        return element('p', inline(block.text));
      case 'table':
        if (!block.rows.length) return '';
        tables += 1;
        words += countWords(block.rows.flat().join(' '));
        return table(block.rows, tables);
      case 'flow':
        words += countWords(block.items.join(' '));
        return `<ol class="flow-steps" aria-label="Steps">${listItems(block.items)}</ol>`;
      case 'cards':
        words += countWords(block.items.join(' '));
        return `<ul class="cards">${block.items.map(card).join('')}</ul>`;
      default:
        words += countWords(block.items.join(' '));
        return element(block.kind === 'bullet' ? 'ul' : 'ol', listItems(block.items));
    }
  };

  const html = cut(source).map(write).filter(Boolean).join('\n');
  return { html, chapters, words };
}

/** Minutes to read a text of this many words, at 200 words a minute and never less than one. */
export const readingMinutes = (words: number): number => Math.max(1, Math.round(words / 200));
