/**
 * Pictures of whole pages, to look over (brief 10). While it is there it also reports pages that are wider than their
 * window, with what sticks out, and errors in the console.
 *
 *   pnpm review                                  every route of the sitemap at 390 and 1440 px
 *   pnpm review / /pricing --widths 360,1280     these routes at these widths
 *
 * Needs the running site. The pictures go to captures/site-review.
 */
import type { Page } from '@playwright/test';
import { ROUTES } from '../src/app/sitemap';
import { fileNameOf, listen, routesOr, scrollThrough, showRoute, windowOf, withBrowser, withWindow } from './lib/browser';
import { inProject, run, valueOf } from './lib/script';

const WIDTHS = (valueOf('--widths') ?? '390,1440').split(',').map(Number);

/** Boxes that are meant to be wider than the window: they scroll inside themselves. */
const SCROLLERS = '[style*="overflow-x: auto"], .fanstrip, .table-wrap, .seg, .segtabs';

/** How many pixels too wide the page is, and up to eight elements that stick out. */
const tooWide = (page: Page) =>
  page.evaluate((scrollers) => {
    const room = document.documentElement.clientWidth;
    const out = [...document.body.querySelectorAll('*')].filter((el) => {
      const { left, right, width } = el.getBoundingClientRect();
      return width > 0 && (left < -1 || right > room + 1) && !el.closest(scrollers);
    });
    return {
      by: document.documentElement.scrollWidth - room,
      parts: out.slice(0, 8).map((el) => `${el.tagName.toLowerCase()}${el.classList[0] ? `.${el.classList[0]}` : ''}`),
    };
  }, SCROLLERS);

run(() =>
  withBrowser(async (browser) => {
    let bad = 0;
    for (const width of WIDTHS)
      await withWindow(browser, windowOf(width), async (context) => {
        for (const route of routesOr(ROUTES)) {
          const page = await context.newPage();
          const errors = listen(page);
          await showRoute(page, route);
          await scrollThrough(page);
          const wide = await tooWide(page);
          await page.screenshot({ path: inProject('captures/site-review', `${fileNameOf(route)}-${width}.png`), fullPage: true });
          await page.close();

          const fine = wide.by <= 0 && errors.length === 0;
          if (!fine) bad++;
          console.log(`${fine ? 'ok  ' : 'FAIL'} ${route} at ${width} px${wide.by > 0 ? `, ${wide.by} px too wide` : ''}`);
          if (wide.parts.length) console.log(`       sticking out: ${wide.parts.join(', ')}`);
          for (const error of errors) console.log(`       ${error}`);
        }
      });
    console.log(`review: pictures in captures/site-review, ${bad} page(s) with a problem`);
    return bad;
  }),
);
