/**
 * The site in the other browsers (brief 10): Chromium, Firefox and WebKit on a desktop screen, and phones pretending to
 * be an iPhone (WebKit) and a Pixel (Chromium). In each of them every route must open without an error and without
 * scrolling sideways, and the assistant must answer three questions in a row. captures/browsers gets a picture of every
 * route in every browser, to look over.
 *
 *   pnpm browsers               every route of the sitemap, then the assistant
 *   pnpm browsers / /pricing    only these routes; add /chat for the assistant
 */
import { chromium, devices, firefox, webkit, type BrowserContext, type Page } from '@playwright/test';
import { ROUTES } from '../src/app/sitemap';
import { FALLBACK } from '../src/lib/knowledge';
import { fileNameOf, listen, routesOr, SITE, withBrowser, withWindow } from './lib/browser';
import { inProject, run } from './lib/script';

const desktop = { viewport: { width: 1440, height: 900 } };
const BROWSERS = [
  { name: 'chromium-desktop', engine: chromium, window: desktop },
  { name: 'firefox-desktop', engine: firefox, window: desktop },
  { name: 'webkit-desktop', engine: webkit, window: desktop },
  { name: 'iphone-webkit', engine: webkit, window: { ...devices['iPhone 14'] } },
  { name: 'pixel-chromium', engine: chromium, window: { ...devices['Pixel 7'] } },
];
const QUESTIONS = ['Do I need an NFC card?', 'What is the weather in Dubai tomorrow?', 'How do I switch the AI off?'];

const routes = routesOr(ROUTES);
const firstLine = (error: unknown) => (error instanceof Error ? error.message : String(error)).split('\n')[0] ?? '';

/** Opens a new page for one test and returns what went wrong: what the test found, and any error of the page itself. */
async function inPage(context: BrowserContext, test: (page: Page) => Promise<string[]>): Promise<string[]> {
  const page = await context.newPage();
  const errors = listen(page);
  const found = await test(page).catch((error: unknown) => [firstLine(error)]);
  await page.close();
  return [...found, ...errors];
}

const openAndPicture = (route: string, browser: string) => async (page: Page) => {
  await page.goto(SITE + route, { timeout: 60_000 });
  await page.waitForTimeout(800);
  await page.screenshot({ path: inProject('captures/browsers', `${fileNameOf(route)}-${browser}.png`) });
  const wide = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  return wide > 0 ? [`${wide} px too wide`] : [];
};

/** Asks all three questions. The one about the weather must get the honest "not in our help pages". */
async function askAssistant(page: Page): Promise<string[]> {
  await page.goto(`${SITE}/chat`, { waitUntil: 'networkidle', timeout: 60_000 });
  const turns = page.locator('[role="log"] li');
  let expected = 1;
  for (const question of QUESTIONS) {
    expected += 2;
    // WebKit needs longer than the others to bring a page to life on a first visit, and a question sent before that is
    // lost. Nobody types that fast, so the test just asks once more.
    for (let attempt = 0; attempt < 2 && (await turns.count()) < expected; attempt++) {
      await page.fill('#chat-q', question);
      await page.press('#chat-q', 'Enter');
      await turns.nth(expected - 1).waitFor({ timeout: 6000 }).catch(() => undefined);
    }
  }
  const said = (await turns.allInnerTexts()).join('\n');
  const found = [];
  if ((await turns.count()) < expected) found.push(`${await turns.count()} turns in the conversation instead of ${expected}`);
  if (!said.includes(FALLBACK.slice(0, 40))) found.push('the question about the weather got an answer');
  return found;
}

run(async () => {
  let total = 0;
  for (const { name, engine, window } of BROWSERS) {
    const problems: string[] = [];
    const test = withBrowser(
      (browser) =>
        withWindow(browser, window, async (context) => {
          for (const route of routes) problems.push(...(await inPage(context, openAndPicture(route, name))).map((problem) => `${route}: ${problem}`));
          if (routes === ROUTES || routes.includes('/chat')) problems.push(...(await inPage(context, askAssistant)).map((problem) => `the assistant: ${problem}`));
          return browser.version();
        }),
      { engine },
    );
    const version = await test.catch((error: unknown) => {
      problems.push(firstLine(error));
      return 'did not start';
    });
    total += problems.length;
    console.log([`${problems.length ? 'FAIL' : 'ok  '} ${name} (${version}), ${routes.length} routes`, ...problems].join('\n       '));
  }
  console.log(`browsers: ${total} problem(s), pictures in captures/browsers`);
  return total;
});
