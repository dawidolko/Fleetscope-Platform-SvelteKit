/*
 * Generates the icons in static/ from the Fleetscope
 * mark (a folded atlas sheet with a marker).
 *
 *   npm run brand:assets
 *
 * The icons are drawn from an SVG with sharp; favicon.ico wraps a 32 px PNG.
 *
 * The picture of shared links (static/og-default.png) is not drawn here: standard/share in
 * github.com/dawidolko/dawidolko photographs the site and adds the band.
 */
import { writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import sharp from 'sharp';

const STATIC = resolve('static');
const SLATE = '#0f171e';
const TEAL = '#4fb8b4';
const PALE = '#a8d5d2';
const STAMP = '#ff8f7f';
const INK = '#e7eef3';

const mark = (size, padded) => {
  const pad = padded ? 6 : 0;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${-pad} ${-pad} ${32 + pad * 2} ${32 + pad * 2}" width="${size}" height="${size}">
  <rect x="${-pad}" y="${-pad}" width="${32 + pad * 2}" height="${32 + pad * 2}" rx="${padded ? 8 : 7}" fill="${SLATE}"/>
  <path d="M4 8.5 11.5 6v18L4 26.5Z" fill="${TEAL}"/>
  <path d="M11.5 6 20.5 8.5v18L11.5 24Z" fill="${PALE}"/>
  <path d="M20.5 8.5 28 6v18l-7.5 2.5Z" fill="${TEAL}"/>
  <path d="M4 8.5 11.5 6l9 2.5L28 6v18l-7.5 2.5-9-2.5L4 26.5Z" fill="none" stroke="${INK}" stroke-width="1.6" stroke-linejoin="round"/>
  <circle cx="16" cy="14.5" r="3" fill="${STAMP}" stroke="${SLATE}" stroke-width="1.4"/>
</svg>`;
};

writeFileSync(resolve(STATIC, 'favicon.svg'), `${mark(32, false)}\n`);

async function png(size, padded, file) {
  const buffer = await sharp(Buffer.from(mark(size, padded)))
    .png()
    .toBuffer();
  if (file) writeFileSync(resolve(STATIC, file), buffer);
  return buffer;
}

await png(180, true, 'apple-touch-icon.png');
await png(192, true, 'icon-192.png');
await png(512, true, 'icon-512.png');
await png(96, false, 'favicon-96.png');
const ico32 = await png(32, false);

const header = Buffer.alloc(6);
header.writeUInt16LE(0, 0);
header.writeUInt16LE(1, 2);
header.writeUInt16LE(1, 4);
const entry = Buffer.alloc(16);
entry.writeUInt8(32, 0);
entry.writeUInt8(32, 1);
entry.writeUInt8(0, 2);
entry.writeUInt8(0, 3);
entry.writeUInt16LE(1, 4);
entry.writeUInt16LE(32, 6);
entry.writeUInt32LE(ico32.length, 8);
entry.writeUInt32LE(22, 12);
writeFileSync(resolve(STATIC, 'favicon.ico'), Buffer.concat([header, entry, ico32]));

console.log('Icons written to static/.');
