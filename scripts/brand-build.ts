/**
 * Brand assets from the prototype's logo lockup (brief 3.8): the crimson mark is cropped and
 * trimmed to a transparent PNG for the wordmark, and app icons are drawn on the ground colour.
 * Vector originals from the client replace public/brand/mark.png when they arrive (confirm list).
 *
 *   pnpm tsx scripts/brand-build.ts
 *
 * Note: sharp runs trim before extract inside one pipeline, so the crop and the trim are two steps.
 */
import { existsSync, mkdirSync } from 'node:fs';
import sharp from 'sharp';
import { inProject, run } from './lib/script';

const lockup = inProject('../prototype/assets/d402e071-eaf5-4eb1-adab-548f46d88c02.png');

async function icon(size: number, markShare: number, radius: number, file: string, mark: Buffer) {
  const markSize = Math.round(size * markShare);
  const m = await sharp(mark).resize(markSize, markSize, { fit: 'contain', background: { r: 0, g: 0, b: 0, alpha: 0 } }).toBuffer();
  const bg = Buffer.from(`<svg width="${size}" height="${size}"><rect width="${size}" height="${size}" rx="${radius}" fill="#141413"/></svg>`);
  await sharp(bg).composite([{ input: m, gravity: 'centre' }]).png().toFile(inProject(file));
  console.log(`  ok /${file}`);
}

async function main() {
  if (!existsSync(lockup)) throw new Error(`lockup not found at ${lockup}`);
  mkdirSync(inProject('public/brand'), { recursive: true });
  // The mark occupies the left third of the 1352 x 422 lockup. Crop first, then trim to alpha bounds.
  const crop = await sharp(lockup).ensureAlpha().extract({ left: 20, top: 20, width: 400, height: 380 }).png().toBuffer();
  const mark = await sharp(crop).trim().png().toBuffer();
  const meta = await sharp(mark).metadata();
  const w = meta.width ?? 0;
  const h = meta.height ?? 0;
  const side = Math.max(w, h);
  const square = await sharp(mark)
    .extend({ top: Math.floor((side - h) / 2), bottom: Math.ceil((side - h) / 2), left: Math.floor((side - w) / 2), right: Math.ceil((side - w) / 2), background: { r: 0, g: 0, b: 0, alpha: 0 } })
    .png()
    .toBuffer();
  await sharp(square).resize(256, 256).png().toFile(inProject('public/brand/mark.png'));
  console.log(`  ok /public/brand/mark.png (mark ${w} x ${h}, padded square)`);
  await sharp(lockup).png().toFile(inProject('public/brand/lockup.png'));
  await icon(256, 0.62, 56, 'src/app/icon.png', square);
  await icon(180, 0.62, 40, 'src/app/apple-icon.png', square);
  await icon(192, 0.62, 42, 'public/icon-192.png', square);
  await icon(512, 0.62, 112, 'public/icon-512.png', square);
  await icon(512, 0.46, 0, 'public/maskable-512.png', square);
}

run(main);
