/**
 * One page in slices of a readable height, for a close look: a picture of the whole page (scripts/review.ts) is too
 * small to read at desktop width.
 *
 *   pnpm tsx scripts/review-slices.ts /pricing [--width 1440] [--out captures/site-review/slices] [--motion]
 */
import { fileNameOf, openRoute, routesOr, scrollThrough, windowOf, withBrowser, withWindow } from './lib/browser';
import { inProject, run, typed, valueOf } from './lib/script';

const [route = '/'] = routesOr(['/']);
const width = Number(valueOf('--width') ?? 1440);
const folder = inProject(valueOf('--out') ?? 'captures/site-review/slices');
const slice = width > 768 ? 2000 : 2400;

run(() =>
  withBrowser((browser) =>
    withWindow(browser, windowOf(width, width > 768 ? 900 : 844), async (context) => {
      const page = await openRoute(context, route, typed.includes('--motion') ? 'on' : 'off');
      await scrollThrough(page);
      await page.waitForTimeout(600);
      const tall = await page.evaluate(() => document.body.scrollHeight);
      const tops = Array.from({ length: Math.ceil(tall / slice) }, (_, n) => n * slice);
      for (const [n, y] of tops.entries())
        await page.screenshot({ path: `${folder}/${fileNameOf(route)}-${width}-${n}.png`, fullPage: true, clip: { x: 0, y, width, height: Math.min(slice, tall - y) } });
      console.log(`${route} at ${width} px is ${tall} px tall: ${tops.length} slices in ${folder}`);
    }),
  ),
);
