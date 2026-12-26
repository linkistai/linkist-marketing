/**
 * Accessibility check (brief 10). Every route is opened on a phone and on a desktop screen, in the dark theme, where
 * contrast matters most, and must pass three tests:
 *   - axe finds nothing serious or critical
 *   - there is one h1 and one main, and no heading level is skipped on the way down
 *   - on the desktop, whatever the Tab key reaches has a name and shows that it has the focus
 *
 *   pnpm a11y                every route of the sitemap, and /system
 *   pnpm a11y / /pricing     only these
 */
import AxeBuilder from '@axe-core/playwright';
import type { Page } from '@playwright/test';
import { ROUTES } from '../src/app/sitemap';
import { openRoute, routesOr, windowOf, withBrowser, withWindow } from './lib/browser';
import { run } from './lib/script';

const STANDARDS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa', 'best-practice'];
const TABS = 25;

async function byAxe(page: Page) {
  const { violations } = await new AxeBuilder({ page }).withTags(STANDARDS).exclude('.screen-pending').analyze();
  const grave = violations.filter(({ impact }) => impact === 'critical' || impact === 'serious');
  return {
    grave: grave.map(({ id, nodes }) => `${id} in ${nodes.length} place(s), such as ${nodes[0]?.target.join(' ')}`),
    minor: violations.length - grave.length,
  };
}

async function byOutline(page: Page): Promise<string[]> {
  const mains = await page.locator('main').count();
  const names = await page.locator('h1, h2, h3, h4, h5, h6').evaluateAll((headings) => headings.map((heading) => heading.tagName));
  const levels = names.map((name) => Number(name.slice(1)));
  const tops = levels.filter((level) => level === 1).length;
  const found = levels.flatMap((level, n) => (n > 0 && level - levels[n - 1]! > 1 ? [`an h${level} straight after an h${levels[n - 1]}`] : []));
  if (tops !== 1) found.push(`${tops} h1 headings`);
  if (mains !== 1) found.push(`${mains} main areas`);
  return found;
}

async function byKeyboard(page: Page): Promise<string[]> {
  const found: string[] = [];
  for (let press = 0; press < TABS; press++) {
    await page.keyboard.press('Tab');
    const focus = page.locator(':focus');
    if ((await focus.count()) === 0 || !(await focus.first().isVisible())) continue;
    const { what, name, shown } = await focus.first().evaluate((el) => {
      const { outlineStyle, outlineWidth, boxShadow } = getComputedStyle(el);
      const field = el as HTMLInputElement;
      return {
        what: el.tagName.toLowerCase(),
        name: (el.ariaLabel || field.labels?.[0]?.textContent || el.textContent || el.querySelector('img')?.alt || field.title || field.placeholder || '').trim().slice(0, 40),
        shown: !el.matches(':focus-visible') || (outlineStyle !== 'none' && outlineWidth !== '0px') || boxShadow !== 'none',
      };
    });
    if (!shown) found.push(`nothing shows the focus on ${what} "${name}"`);
    if (!name) found.push(`a ${what} without a name`);
  }
  return found;
}

run(() =>
  withBrowser(async (browser) => {
    let total = 0;
    for (const width of [390, 1440])
      await withWindow(browser, windowOf(width), async (context) => {
        for (const route of routesOr([...ROUTES, '/system'])) {
          const page = await openRoute(context, route);
          const axe = await byAxe(page);
          const found = [...axe.grave, ...(await byOutline(page)), ...(width === 1440 ? await byKeyboard(page) : [])];
          total += found.length;
          console.log([`${found.length ? 'FAIL' : 'ok  '} ${route} at ${width} px, ${axe.minor} minor from axe`, ...found].join('\n       '));
          await page.close();
        }
      });
    console.log(`a11y: ${total} problem(s)`);
    return total;
  }),
);
