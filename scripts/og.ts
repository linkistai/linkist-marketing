/**
 * The pictures that show when a page is shared (brief 7): PNG, 1200 x 630, in public/og. Each has the page's title with
 * a line above it and one at the foot. On the right there may be an app screen in a phone or, for an article, its cover.
 *
 *   pnpm og                  every page in src/content/og.ts, and every article
 *   pnpm og home pricing     only these
 *
 * The fonts come from Google Fonts, so this needs the internet.
 */
import { existsSync, readFileSync } from 'node:fs';
import { extname } from 'node:path';
import { OG_PAGES, type OgPage } from '../src/content/og';
import { getPosts } from '../src/lib/blog';
import { fontsReady, withBrowser, withWindow } from './lib/browser';
import { inProject, run, typedNames } from './lib/script';

const FOOT = 'Personal Relationship Manager. Free plan, no NFC card needed. Add one any time.';
const TYPES: Record<string, string> = { '.png': 'image/png', '.webp': 'image/webp', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg' };

/** An <img> with a file of the public folder inside it. Of several names, the first that exists is used. */
function picture(...files: string[]): string {
  const file = files.map((name) => inProject('public', name.replace(/^\//, ''))).find(existsSync);
  return file ? `<img src="data:${TYPES[extname(file)] ?? 'image/jpeg'};base64,${readFileSync(file, 'base64')}" alt="">` : '';
}

const text = (words: string) => words.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');

/** Long titles are set smaller. */
const titleSize = ({ length }: string) => (length > 72 ? 46 : length > 44 ? 58 : 70);

function sheet({ title, eyebrow, screen, image, foot = FOOT }: OgPage): string {
  const phone = screen ? picture(`screens/${screen}.png`, `screens/${screen}.webp`) : '';
  const cover = image ? picture(image) : '';
  const beside = phone ? `<div class="phone"><div>${phone}</div></div>` : cover ? `<div class="cover">${cover}</div>` : '';
  return `<!doctype html>
<html>
<head>
<meta charset="utf-8">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=DM+Sans:wght@600;700&family=Inter:wght@500;600&display=block">
<style>
  html, body { width: 1200px; height: 630px; margin: 0; overflow: hidden; }
  body { position: relative; background: #050505; color: #fff; font-family: Inter, system-ui, sans-serif; }
  /* red light from below */
  body::before { content: ''; position: absolute; left: 50px; bottom: -360px; width: 1100px; height: 700px; border-radius: 50%; background: radial-gradient(closest-side, rgba(163, 22, 45, .42), transparent); }
  main { position: absolute; inset: 0; display: flex; flex-direction: column; justify-content: space-between; padding: 64px 72px; }
  .name { display: inline-flex; gap: 12px; align-items: center; font: 700 38px 'DM Sans'; letter-spacing: -.02em; }
  .name img { width: 40px; height: 40px; }
  .above { display: flex; gap: 10px; align-items: center; margin: 44px 0 20px; color: #ee5064; font-size: 20px; font-weight: 600; letter-spacing: .04em; text-transform: uppercase; }
  .above::before { content: ''; width: 9px; height: 9px; border-radius: 50%; background: #d41a38; }
  h1 { max-width: ${beside ? 660 : 960}px; margin: 18px 0 0; font: 600 ${titleSize(title)}px/1.04 'DM Sans'; letter-spacing: -.02em; text-wrap: balance; }
  .foot { max-width: ${beside ? 620 : 960}px; margin: 22px 0; color: #c9c5bf; font-size: 22px; }
  .phone { position: absolute; top: 96px; right: 88px; width: 262px; height: 567px; padding: 8px; border-radius: 40px; background: #0b0b0b; box-shadow: 0 30px 70px rgba(0, 0, 0, .55), inset 0 0 0 2px #3a3a3b; }
  .phone div { width: 100%; height: 100%; overflow: hidden; border-radius: 32px; background: #050505; }
  .cover { position: absolute; top: 150px; right: 72px; width: 400px; height: 300px; overflow: hidden; border: 1px solid rgba(255, 255, 255, .16); border-radius: 24px; box-shadow: 0 30px 70px rgba(0, 0, 0, .5); transform: rotate(3deg); }
  .phone img, .cover img { width: 100%; height: 100%; object-fit: cover; }
  .phone img { object-position: top; }
</style>
</head>
<body>
<main>
  <div>
    <span class="name">${picture('brand/mark.png')}Linkist</span>
    <p class="above">${text(eyebrow)}</p>
    <h1>${text(title)}</h1>
  </div>
  <p class="foot">${text(foot)}</p>
</main>
${beside}
</body>
</html>`;
}

run(() =>
  withBrowser((browser) =>
    withWindow(browser, { viewport: { width: 1200, height: 630 } }, async (context) => {
      const page = await context.newPage();
      const articles = getPosts().map(({ slug, title, categoryLabel, cover }): OgPage => ({ slug: `blogs-${slug}`, title, eyebrow: categoryLabel, image: cover }));
      const wanted = [...OG_PAGES, ...articles].filter(({ slug }) => typedNames.length === 0 || typedNames.includes(slug));
      for (const og of wanted) {
        await page.setContent(sheet(og), { waitUntil: 'networkidle' });
        await fontsReady(page);
        await page.waitForTimeout(300);
        await page.screenshot({ path: inProject('public/og', `${og.slug}.png`) });
        console.log(`og/${og.slug}.png`);
      }
    }),
  ),
);
