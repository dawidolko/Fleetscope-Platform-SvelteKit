/*
 * Builds the hero and closing-section photographs as AVIF, WebP and JPEG in
 * three widths from the originals downloaded from Wikimedia Commons (both
 * CC0; see static/credits.json). Usage: node .tools/scripts/build-photos.mjs
 * <originals-dir>. Output goes to static/img/.
 */
import { mkdirSync } from 'node:fs';
import { join, resolve } from 'node:path';
import sharp from 'sharp';

const source = resolve(process.argv[2] ?? '.');
const out = resolve('static/img');
mkdirSync(out, { recursive: true });

const PHOTOS = [
  { file: 'auckland.jpg', name: 'hero-traffic', ratio: 3 / 2 },
  { file: 'interchange.jpg', name: 'closing-interchange', ratio: 3 / 2 },
];
const WIDTHS = [640, 1024, 1600];

for (const photo of PHOTOS) {
  for (const width of WIDTHS) {
    const height = Math.round(width / photo.ratio);
    const base = sharp(join(source, photo.file))
      .rotate()
      .resize(width, height, { fit: 'cover', position: 'attention' });
    await base
      .clone()
      .avif({ quality: 38, effort: 6 })
      .toFile(join(out, `${photo.name}-${width}.avif`));
    await base
      .clone()
      .webp({ quality: 58 })
      .toFile(join(out, `${photo.name}-${width}.webp`));
    await base
      .clone()
      .jpeg({ quality: 62, mozjpeg: true })
      .toFile(join(out, `${photo.name}-${width}.jpg`));
  }
}
console.log('photos written to static/img');
