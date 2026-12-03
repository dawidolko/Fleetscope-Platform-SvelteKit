/*
 * Builds the photographs (home hero, closing section and the header of each
 * inner page) as AVIF, WebP and JPEG in three widths from the originals
 * downloaded from Wikimedia Commons (CC0 or public domain; see
 * static/credits.json). Usage: node .tools/scripts/build-photos.mjs
 * <originals-dir>. Originals missing from the folder are skipped. Output goes
 * to static/img/.
 */
import { existsSync, mkdirSync } from 'node:fs';
import { join, resolve } from 'node:path';
import sharp from 'sharp';

const source = resolve(process.argv[2] ?? '.');
const out = resolve('static/img');
mkdirSync(out, { recursive: true });

const PHOTOS = [
  { file: 'auckland.jpg', name: 'hero-traffic', ratio: 3 / 2 },
  { file: 'interchange.jpg', name: 'closing-interchange', ratio: 3 / 2 },
  { file: 'registrations.jpg', name: 'page-registrations', ratio: 3 / 2 },
  { file: 'map.jpg', name: 'page-map', ratio: 3 / 2 },
  { file: 'electric.jpg', name: 'page-electric', ratio: 3 / 2 },
  { file: 'europe.jpg', name: 'page-europe', ratio: 3 / 2 },
  { file: 'mycar.jpg', name: 'page-my-car', ratio: 3 / 2 },
  { file: 'sources.jpg', name: 'page-sources', ratio: 3 / 2 },
  { file: 'support.jpg', name: 'page-support', ratio: 3 / 2 },
  { file: 'a11y.jpg', name: 'page-accessibility', ratio: 3 / 2 },
];
const WIDTHS = [640, 1024, 1600];

for (const photo of PHOTOS.filter((p) => existsSync(join(source, p.file)))) {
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
