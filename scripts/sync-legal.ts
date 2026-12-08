/**
 * Runs before every build (package.json "build", D97): fetches the Terms of Service and Privacy Policy that the
 * Linkist Admin Console has published and writes them into content/legal when they pass every check. On any
 * problem (console down, slow, or text that fails a check) it keeps the copy in content/legal, says why, and lets
 * the build go on. It never fails the build.
 *
 *   pnpm legal:sync            fetch and write
 *   LEGAL_SYNC=off pnpm build  skip it (offline builds)
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { LEGAL_SOURCE_DEFAULT, checkConsoleLegal, fetchConsoleLegal, legalFile } from '../src/lib/legal-sync';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const tag = '[legal sync]';

async function main(): Promise<void> {
  if (process.env['LEGAL_SYNC'] === 'off') {
    console.log(`${tag} skipped (LEGAL_SYNC=off); using the copy in content/legal`);
    return;
  }
  const url = process.env['LEGAL_SOURCE_URL']?.trim() || LEGAL_SOURCE_DEFAULT;
  let data: unknown;
  try {
    data = await fetchConsoleLegal(url, 15_000);
  } catch (e) {
    console.warn(`${tag} WARNING: could not reach the Admin Console (${(e as Error).message}); keeping the copy in content/legal`);
    return;
  }
  const checked = checkConsoleLegal(data);
  if (!checked.ok) {
    console.warn(`${tag} WARNING: the console's legal set failed a check (${checked.reason}); keeping the copy in content/legal`);
    return;
  }
  const today = new Date().toISOString().slice(0, 10);
  for (const doc of checked.docs) {
    const file = join(root, 'content/legal', `${doc.slug}.md`);
    const before = readFileSync(file, 'utf8');
    const oldVersion = /"version":\s*"([^"]*)"/.exec(before)?.[1];
    const { changed, text } = legalFile(before, doc, today);
    if (!changed) {
      console.log(`${tag} ${doc.slug}: version ${doc.version}, unchanged`);
      continue;
    }
    writeFileSync(file, text, 'utf8');
    console.log(`${tag} ${doc.slug}: updated to version ${doc.version}, effective ${doc.effective}`);
    if (oldVersion !== doc.version) {
      console.warn(`${tag} NOTE: ${doc.slug} moved from version ${oldVersion} to ${doc.version}. Section numbers cited on the site (help, pricing, llms.txt) may need a check.`);
    }
  }
}

main().catch((e: unknown) => {
  console.warn(`${tag} WARNING: ${(e as Error).message}; keeping the copy in content/legal`);
});
