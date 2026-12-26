import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import tokens from './tokens.json';

const file = (name: string) => readFileSync(`${__dirname}/${name}`, 'utf8');

/** The variables that one rule of tokens.css sets, by name. */
function variables(selector: string): Record<string, string> {
  const rules = file('tokens.css').split(`${selector} {`).slice(1);
  const lines = rules.flatMap((rest) => rest.slice(0, rest.indexOf('}')).trim().split('\n'));
  return Object.fromEntries(lines.map((line) => line.trim().replace(/;$/, '').split(/: (.*)/s) as [string, string]));
}

describe('the design values', () => {
  it('are in the CSS as they are in tokens.json (after a change: pnpm tokens:build)', () => {
    expect(file('tokens.sha256').trim()).toBe(createHash('sha256').update(file('tokens.json')).digest('hex'));
  });

  it('make the page dark', () => {
    expect(variables(':root')).toMatchObject({
      '--brand-crimson': '#A3162D',
      '--brand-crimson-deep': '#870F24',
      '--color-bg': '#050505',
      '--color-surface2': '#0E0E0F',
      '--radius-2xl': '24px',
      '--shadow-glow': '0 14px 40px rgba(163,22,45,0.35)',
    });
  });

  it('give a light form a light version of every colour', () => {
    const light = variables('.theme-light');
    expect(light).toMatchObject({ '--color-bg': '#FFFFFF', '--color-text': '#141413' });
    expect(Object.keys(tokens.color.light)).toEqual(Object.keys(tokens.color.dark));
    expect(Object.keys(light).filter((name) => name.startsWith('--color-'))).toHaveLength(Object.keys(tokens.color.dark).length);
  });
});
