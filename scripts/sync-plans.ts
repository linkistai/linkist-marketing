/**
 * Runs before every build (package.json "build", D102): fetches the plans the Linkist Admin Console has published
 * (publicPlans, sync spec v2) and, when they pass every check, writes them to src/content/console-plans.json, the
 * saved copy the pages fall back to and the assistant answers from. On any problem (console down, slow, or data
 * that fails a check) it keeps the saved copy, says why, and lets the build go on. It never fails the build.
 *
 *   pnpm plans:sync            fetch and write
 *   PLANS_SYNC=off pnpm build  skip it (LEGAL_SYNC=off skips it too, for offline builds)
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { PLANS_SOURCE_DEFAULT, checkConsolePlans } from '../src/lib/console-plans';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const file = join(root, 'src/content/console-plans.json');
const tag = '[plans sync]';

async function main(): Promise<void> {
  if (process.env['PLANS_SYNC'] === 'off' || process.env['LEGAL_SYNC'] === 'off') {
    console.log(`${tag} skipped; using the saved copy in src/content/console-plans.json`);
    return;
  }
  const url = process.env['PLANS_SOURCE_URL']?.trim() || PLANS_SOURCE_DEFAULT;
  let data: unknown;
  try {
    const res = await fetch(url, { headers: { Accept: 'application/json' }, signal: AbortSignal.timeout(15_000) });
    if (!res.ok) throw new Error(`the console answered ${res.status}`);
    data = await res.json();
  } catch (e) {
    console.warn(`${tag} WARNING: could not read the published plans (${(e as Error).message}); keeping the saved copy`);
    return;
  }
  const checked = checkConsolePlans(data);
  if (!checked.ok) {
    console.warn(`${tag} WARNING: the published plans failed a check (${checked.reason}); keeping the saved copy`);
    return;
  }
  const text = JSON.stringify(data, null, 2) + '\n';
  if (readFileSync(file, 'utf8').replace(/\r\n/g, '\n') === text) {
    console.log(`${tag} unchanged (published ${checked.data.publishedAt})`);
    return;
  }
  writeFileSync(file, text, 'utf8');
  console.log(`${tag} updated to the plans published ${checked.data.publishedAt}`);
}

main().catch((e: unknown) => {
  console.warn(`${tag} WARNING: ${(e as Error).message}; keeping the saved copy`);
});
