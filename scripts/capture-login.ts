/**
 * The owner's sign-in for `pnpm capture`, once by hand (brief, Appendix C). Chrome opens with two tabs, the app and the
 * store; sign in on both with the code each of them sends. As soon as the app tab has left its login page the session
 * is kept in captures/auth/state.json, which git ignores, and `pnpm capture` uses it until it runs out. The script
 * types nothing and no password is stored.
 */
import { HOSTS } from '../captures/manifest';
import { withBrowser, withWindow } from './lib/browser';
import { inProject, run } from './lib/script';

const SESSION = inProject('captures/auth/state.json');
const QUARTER_OF_AN_HOUR = 15 * 60 * 1000;

run(() =>
  // The browser that comes with Playwright has no window on this machine, so this opens the installed Chrome.
  withBrowser(
    (browser) =>
      withWindow(browser, { viewport: { width: 480, height: 900 } }, async (context) => {
        const [app, store] = [await context.newPage(), await context.newPage()];
        await app.goto(`${HOSTS.app}/login`);
        await store.goto(`${HOSTS.store}/UnifiedAuth?next=%2Fstore%2Faccount`);
        await app.bringToFront();
        console.log('Please sign in on both tabs with the demo account. This waits up to 15 minutes for the app tab.');
        await app.waitForURL(({ pathname }) => !pathname.includes('/login'), { timeout: QUARTER_OF_AN_HOUR });
        await app.waitForTimeout(1500);
        await context.storageState({ path: SESSION });
        console.log(`Signed in. The session is in ${SESSION}; now run pnpm capture.`);
      }),
    { headless: false, channel: 'chrome' },
  ),
);
