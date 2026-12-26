/**
 * Takes the pictures of the real product that the site shows (brief, rule 2), as listed in captures/manifest.ts.
 *
 *   pnpm capture                 every screen whose address is confirmed
 *   pnpm capture home share      only these
 *   pnpm capture --public        only screens that need no sign-in, to try the script itself
 *   pnpm capture --all           also the screens still marked `confirm`
 *
 * It looks and changes nothing: no button is pressed and nothing is made in the account. The other screens need the
 * session that `pnpm capture:login` keeps. Every picture goes to captures/raw, which git ignores, and to public/screens;
 * captures/log.json says when each was taken.
 */
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import type { BrowserContext, Page } from '@playwright/test';
import { HOSTS, SHOTS, VIEWPORTS, type Shot } from '../captures/manifest';
import { fontsReady, withBrowser, withWindow } from './lib/browser';
import { inProject, run, typed, typedNames } from './lib/script';

type Device = keyof typeof VIEWPORTS;
interface Taken {
  file: string;
  url: string;
  viewport: Device;
  at: string;
  sha: string;
}

const SESSION = inProject('captures/auth/state.json');
const LOG = inProject('captures/log.json');
/** Nothing may move, blink or scroll in a picture. */
const STILL = '*, *::before, *::after { animation: none !important; caret-color: transparent !important; transition: none !important; } ::-webkit-scrollbar { display: none; }';

function wanted(): Shot[] {
  const only = typed.includes('--public');
  const unsure = typed.includes('--all') || typedNames.length > 0;
  return SHOTS.filter((shot) => (typedNames.length === 0 || typedNames.includes(shot.name)) && (shot.public || !only) && (unsure || !shot.confirm));
}

async function photograph(page: Page, shot: Shot, url: string): Promise<Buffer> {
  await page.goto(url, { waitUntil: 'networkidle' });
  if (!shot.public && /\/(login|UnifiedAuth)/.test(page.url())) throw new Error('the session has run out, so the app asked for a sign-in. Run pnpm capture:login');
  await page.getByText(shot.waitFor).first().waitFor({ timeout: 20_000 });
  await page.addStyleTag({ content: STILL });
  await fontsReady(page);
  await page.waitForTimeout(400);
  return page.screenshot({ fullPage: shot.fullPage ?? false, mask: (shot.mask ?? []).map((part) => page.locator(part)), maskColor: '#262627' });
}

/** Takes one screen. A screen that fails is reported and the others go on. */
async function take(context: BrowserContext, shot: Shot, viewport: Device): Promise<Taken | undefined> {
  const file = `${shot.name}-${viewport}.png`;
  const url = HOSTS[shot.host] + shot.path;
  const page = await context.newPage();
  try {
    const picture = await photograph(page, shot, url);
    for (const folder of ['captures/raw', 'public/screens']) writeFileSync(inProject(folder, file), picture);
    console.log(`${file} from ${url}`);
    return { file, url, viewport, at: new Date().toISOString(), sha: createHash('sha256').update(picture).digest('hex').slice(0, 12) };
  } catch (error) {
    console.error(`${file} failed: ${error instanceof Error ? error.message : String(error)}`);
    return undefined;
  } finally {
    await page.close();
  }
}

run(async () => {
  const shots = wanted();
  const session = existsSync(SESSION) ? SESSION : undefined;
  if (!session && shots.some((shot) => !shot.public)) {
    console.error('capture: these screens need a sign-in. Run pnpm capture:login once, or use --public.');
    return 1;
  }
  for (const folder of ['captures/raw', 'public/screens']) mkdirSync(inProject(folder), { recursive: true });

  const log = new Map((existsSync(LOG) ? (JSON.parse(readFileSync(LOG, 'utf8')) as Taken[]) : []).map((entry) => [entry.file, entry]));
  await withBrowser(async (browser) => {
    for (const device of ['phone', 'browser'] as const) {
      const { width, height, deviceScaleFactor } = VIEWPORTS[device];
      const phone = device === 'phone';
      const options = { viewport: { width, height }, deviceScaleFactor, isMobile: phone, hasTouch: phone, colorScheme: 'dark', locale: 'en-AE', timezoneId: 'Asia/Dubai', storageState: session } as const;
      await withWindow(browser, options, async (context) => {
        for (const shot of shots.filter(({ viewport }) => viewport === 'both' || viewport === device)) {
          const taken = await take(context, shot, device);
          if (taken) log.set(taken.file, taken);
        }
      });
    }
  });
  writeFileSync(LOG, `${JSON.stringify([...log.values()], null, 2)}\n`);
  console.log(`capture: ${shots.length} screen(s) tried, see captures/log.json`);
  return 0;
});
