/**
 * Two rules of brief 10 that axe does not know, tried on the running site, and one more:
 *   - every control is at least 44 x 44 px (links in running text are excused, as WCAG allows); smaller ones are warnings
 *   - the round button of the assistant never lies over the controls of the hero or the last row of the footer
 *   - no page scrolls sideways
 *
 *   pnpm layout            every route of the sitemap
 *   pnpm layout / /help    only these
 */
import { readFileSync } from 'node:fs';
import type { Page } from '@playwright/test';
import { ROUTES } from '../src/app/sitemap';
import { openRoute, routesOr, windowOf, withBrowser, withWindow } from './lib/browser';
import { inProject, run } from './lib/script';

interface Box {
  x: number;
  y: number;
  w: number;
  h: number;
}
type Control = Box & { name: string };
/** What scripts/lib/layout-scan.js reports about the part of the page in view. */
interface Scan {
  small: { tag: string; name: string; w: number; h: number }[];
  launcher: Box | null;
  footerRow: Box | null;
  footerControls: Control[];
  heroControls: Control[];
  /** How many pixels the page scrolls sideways. */
  sideways: number;
}

const WIDTHS = [390, 768, 1024, 1280, 1440];
const SCAN = readFileSync(inProject('scripts/lib/layout-scan.js'), 'utf8');
const scan = (page: Page) => page.evaluate<Scan>(SCAN);

const touches = (a: Box, b: Box) => Math.max(a.x, b.x) < Math.min(a.x + a.w, b.x + b.w) && Math.max(a.y, b.y) < Math.min(a.y + a.h, b.y + b.h);
const covered = ({ launcher }: Scan, controls: Control[]) => (launcher ? controls.filter((control) => touches(launcher, control)).map(({ name }) => name) : []);

async function check(page: Page) {
  const top = await scan(page);
  const problems = covered(top, top.heroControls).map((name) => `the assistant lies over "${name}" in the hero`);
  if (top.sideways > 1) problems.push(`the page scrolls ${top.sideways} px sideways`);

  // Without the smooth scrolling, which could still be on its way at the time of the second scan.
  await page.evaluate(() => window.scrollTo({ top: document.documentElement.scrollHeight, behavior: 'instant' }));
  await page.waitForTimeout(400);
  const end = await scan(page);
  const last = end.footerControls.length > 0 ? end.footerControls : end.footerRow ? [{ ...end.footerRow, name: 'the last row' }] : [];
  problems.push(...covered(end, last).map((name) => `the assistant lies over "${name}" in the footer`));

  const few = top.small.slice(0, 4).map(({ tag, name, w, h }) => `${tag} "${name}" ${w}x${h}`);
  return { problems, warning: top.small.length ? `${top.small.length} control(s) under 44 px: ${few.join('; ')}${top.small.length > 4 ? '; and more' : ''}` : '' };
}

run(() =>
  withBrowser(async (browser) => {
    const routes = routesOr(ROUTES);
    const warnings: string[] = [];
    const failures: string[] = [];
    for (const width of WIDTHS)
      await withWindow(browser, windowOf(width, width < 768 ? 844 : 900), async (context) => {
        for (const route of routes) {
          const page = await openRoute(context, route);
          const { problems, warning } = await check(page);
          if (warning) warnings.push(`warn ${route} at ${width} px: ${warning}`);
          failures.push(...problems.map((problem) => `FAIL ${route} at ${width} px: ${problem}`));
          await page.close();
        }
      });
    for (const line of [...warnings, ...failures]) console.log(line);
    console.log(`layout: ${routes.length} routes at ${WIDTHS.length} widths, ${warnings.length} warning(s), ${failures.length} problem(s)`);
    return failures.length;
  }),
);
