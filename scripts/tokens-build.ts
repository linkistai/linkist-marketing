/**
 * Writes src/styles/tokens.css, the design's colours, sizes and shadows as CSS variables, from src/styles/tokens.json.
 *
 *   pnpm tokens:build     after a change in tokens.json
 *   pnpm tokens:check     fails when somebody changed one file and not the other
 *
 * tokens.sha256 holds the checksum of the tokens.json that the CSS was written from. The site is dark. The light values
 * are for a part that asks for them with the class theme-light, such as the forms of the campaign pages.
 */
import { createHash } from 'node:crypto';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { inProject } from './lib/script';

type Values = Record<string, string | number>;
type Tokens = Record<'font' | 'fontSize' | 'fontWeight' | 'lineHeight' | 'letterSpacing' | 'space' | 'radius' | 'shadow' | 'gradient' | 'motion', Values> & {
  color: Record<'brand' | 'dark' | 'light', Values>;
};

const [json, css, checksum] = ['tokens.json', 'tokens.css', 'tokens.sha256'].map((name) => inProject('src/styles', name)) as [string, string, string];

/** crimsonDeep becomes crimson-deep. */
const dashed = (name: string) => name.replace(/(?<=[a-z0-9])[A-Z]/g, '-$&').toLowerCase();

/** One rule: each group of values under the start of their names. */
function rule(selector: string, groups: readonly (readonly [start: string, values: Values])[]): string {
  const lines = groups.flatMap(([start, values]) => Object.entries(values).map(([name, value]) => `  --${start}-${dashed(name)}: ${value};`));
  return `${selector} {\n${lines.join('\n')}\n}\n`;
}

function toCss(tokens: Tokens): string {
  const { brand, dark, light } = tokens.color;
  const { card = '', float = '', cardLight = '', floatLight = '', glow = '' } = tokens.shadow;
  return [
    '/* Written by scripts/tokens-build.ts from tokens.json: change it there and run pnpm tokens:build. */',
    rule(':root', [
      ['brand', brand],
      ['font', tokens.font],
      ['text', tokens.fontSize],
      ['leading', tokens.lineHeight],
      ['tracking', tokens.letterSpacing],
      ['weight', tokens.fontWeight],
      ['radius', tokens.radius],
      ['gradient', tokens.gradient],
      ['shadow', { glow }],
      ['motion', tokens.motion],
    ]),
    rule(':root', [['color', dark], ['shadow', { card, float }]]),
    rule('.theme-light', [['color', light], ['shadow', { card: cardLight, float: floatLight }]]),
  ].join('\n');
}

const source = readFileSync(json, 'utf8');
const written = toCss(JSON.parse(source) as Tokens);
const sum = `${createHash('sha256').update(source).digest('hex')}\n`;
if (!process.argv.includes('--check')) {
  writeFileSync(css, written);
  writeFileSync(checksum, sum);
  console.log('tokens: tokens.css is written.');
} else {
  const same = [[css, written], [checksum, sum]].every(([file = '', expected]) => existsSync(file) && readFileSync(file, 'utf8') === expected);
  console.log(same ? 'tokens: tokens.css matches tokens.json.' : 'tokens: tokens.css is out of date. Run pnpm tokens:build.');
  process.exitCode = same ? 0 : 1;
}
