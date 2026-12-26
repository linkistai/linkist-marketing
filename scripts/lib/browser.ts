/** What the scripts that look at the running site share: its address, a browser to look with, and how to open a page. */
import { chromium, type Browser, type BrowserContext, type BrowserContextOptions, type BrowserType, type LaunchOptions, type Page } from '@playwright/test';
import { typed } from './script';

/** The running site: `pnpm start` on this computer, unless REVIEW_BASE_URL names another. */
export const SITE = (process.env['REVIEW_BASE_URL'] || 'http://localhost:3200').replace(/\/+$/, '');

/** The routes that were typed, such as /pricing, or `all` when there were none. */
export function routesOr(all: readonly string[]): readonly string[] {
  const routes = typed.filter((word) => word.startsWith('/'));
  return routes.length > 0 ? routes : all;
}

/** The name of a route in a file name: "home", "pricing", "legal-terms". */
export const fileNameOf = (route: string) => (route === '/' ? 'home' : route.slice(1).replaceAll('/', '-'));

/** A window this wide. Narrower than a tablet it is a phone, with a touch screen. */
export function windowOf(width: number, height = 900): BrowserContextOptions {
  const phone = width < 768;
  return { viewport: { width, height }, isMobile: phone, hasTouch: phone, colorScheme: 'dark' };
}

/** Starts a browser for one job, Chromium unless told otherwise, and closes it afterwards, even when the job fails. */
export async function withBrowser<Result>(job: (browser: Browser) => Promise<Result>, { engine = chromium, ...options }: LaunchOptions & { engine?: BrowserType } = {}): Promise<Result> {
  const browser = await engine.launch(options);
  try {
    return await job(browser);
  } finally {
    await browser.close();
  }
}

/** The same for one window of it, with whatever pages the job opens. */
export async function withWindow<Result>(browser: Browser, options: BrowserContextOptions, job: (context: BrowserContext) => Promise<Result>): Promise<Result> {
  const context = await browser.newContext(options);
  try {
    return await job(context);
  } finally {
    await context.close();
  }
}

/** Shows a route of the site in a page and waits for its fonts. Movement is off unless the script is about movement. */
export async function showRoute(page: Page, route: string, motion: 'on' | 'off' = 'off'): Promise<void> {
  await page.goto(`${SITE}${route}?motion=${motion}`, { timeout: 60_000 });
  await fontsReady(page);
  await page.waitForTimeout(500);
}

/** The same in a new page. */
export async function openRoute(context: BrowserContext, route: string, motion: 'on' | 'off' = 'off'): Promise<Page> {
  const page = await context.newPage();
  await showRoute(page, route, motion);
  return page;
}

export const fontsReady = (page: Page) => page.evaluate(() => document.fonts.ready.then(() => null));

/** Goes down the whole page and back up, so that pictures which load late are there. */
export async function scrollThrough(page: Page): Promise<void> {
  const tall = await page.evaluate(() => document.body.scrollHeight);
  for (let top = 0; top < tall; top += 600) {
    await page.evaluate((y) => window.scrollTo({ top: y, behavior: 'instant' }), top);
    await page.waitForTimeout(50);
  }
  await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }));
}

/** Notes what goes wrong in a page from now on: errors in its scripts and in its console, but not a missing file. */
export function listen(page: Page): string[] {
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  page.on('console', (line) => {
    if (line.type() === 'error' && !line.text().includes('404')) errors.push(line.text());
  });
  return errors;
}
