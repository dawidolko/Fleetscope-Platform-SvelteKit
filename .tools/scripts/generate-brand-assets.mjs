/*
 * Generates the icons and the sharing image in static/ from the Fleetscope
 * mark (a quarter dial with its needle).
 *
 *   npm run brand:assets
 *
 * The icons are drawn from an SVG with sharp; favicon.ico wraps a 32 px PNG.
 * The 1200 x 630 sharing image is a small HTML page rendered by Playwright, so
 * it uses the site's own Barlow fonts from node_modules.
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import sharp from 'sharp';
import { chromium } from 'playwright';

const STATIC = resolve('static');
const GRAPHITE = '#191b1f';
const AMBER = '#ffb53a';
const INK = '#f1ede4';

const mark = (size, padded) => {
  const pad = padded ? 6 : 0;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${-pad} ${-pad} ${32 + pad * 2} ${32 + pad * 2}" width="${size}" height="${size}">
  <rect x="${-pad}" y="${-pad}" width="${32 + pad * 2}" height="${32 + pad * 2}" rx="${padded ? 8 : 7}" fill="${GRAPHITE}"/>
  <path d="M6.1 22.5A11 11 0 1 1 25.9 22.5" fill="none" stroke="${AMBER}" stroke-width="2.8" stroke-linecap="round"/>
  <line x1="16" y1="16" x2="23.5" y2="9" stroke="${INK}" stroke-width="2.8" stroke-linecap="round"/>
  <circle cx="16" cy="16" r="2.8" fill="${AMBER}"/>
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

const font = (pkg, file) =>
  readFileSync(resolve('node_modules/@fontsource', pkg, 'files', file)).toString('base64');
const display = font('barlow-semi-condensed', 'barlow-semi-condensed-latin-ext-700-normal.woff2');
const displayLatin = font('barlow-semi-condensed', 'barlow-semi-condensed-latin-700-normal.woff2');
const body = font('barlow', 'barlow-latin-ext-500-normal.woff2');
const bodyLatin = font('barlow', 'barlow-latin-500-normal.woff2');

const ticks = Array.from({ length: 21 }, (_, i) => {
  const angle = ((-120 + i * 12) * Math.PI) / 180;
  const inner = i % 5 === 0 ? 168 : 180;
  const x1 = 210 + inner * Math.sin(angle);
  const y1 = 210 - inner * Math.cos(angle);
  const x2 = 210 + 192 * Math.sin(angle);
  const y2 = 210 - 192 * Math.cos(angle);
  return `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${i % 5 === 0 ? INK : '#8a857b'}" stroke-width="${i % 5 === 0 ? 4 : 2}"/>`;
}).join('');

const html = `<!doctype html><html><head><style>
@font-face { font-family: D; src: url(data:font/woff2;base64,${displayLatin}) format('woff2'); }
@font-face { font-family: D; src: url(data:font/woff2;base64,${display}) format('woff2'); unicode-range: U+0100-02FF; }
@font-face { font-family: B; src: url(data:font/woff2;base64,${bodyLatin}) format('woff2'); }
@font-face { font-family: B; src: url(data:font/woff2;base64,${body}) format('woff2'); unicode-range: U+0100-02FF; }
html, body { margin: 0; width: 1200px; height: 630px; background: ${GRAPHITE}; color: ${INK}; overflow: hidden; }
.frame { position: absolute; inset: 28px; border: 2px solid #41474f; border-radius: 28px; }
.text { position: absolute; left: 84px; top: 150px; width: 600px; }
.name { font-family: D; font-size: 112px; line-height: 1; color: ${INK}; letter-spacing: 1px; }
.tag { font-family: B; font-size: 40px; color: ${AMBER}; margin-top: 22px; line-height: 1.2; }
.sub { font-family: B; font-size: 26px; color: #b9b4a9; margin-top: 30px; line-height: 1.35; }
svg { position: absolute; right: 70px; top: 105px; }
</style></head><body><div class="frame"></div>
<div class="text"><div class="name">Fleetscope</div>
<div class="tag">Co naprawdę jeździ po drogach</div>
<div class="sub">What the roads really drive · CEPiK + Eurostat</div></div>
<svg width="420" height="420" viewBox="0 0 420 420">
<circle cx="210" cy="210" r="205" fill="#22252a" stroke="#41474f" stroke-width="3"/>
<path d="M 43.7 306 A 192 192 0 1 1 376.3 306" fill="none" stroke="#2c3036" stroke-width="14" stroke-linecap="round"/>
<path d="M 43.7 306 A 192 192 0 0 1 166 23" fill="none" stroke="${AMBER}" stroke-width="14" stroke-linecap="round"/>
${ticks}
<g transform="rotate(-15 210 210)"><path d="M 204 236 L 210 40 L 216 236 Z" fill="${AMBER}"/></g>
<circle cx="210" cy="210" r="16" fill="${GRAPHITE}" stroke="${AMBER}" stroke-width="5"/>
</svg></body></html>`;

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1200, height: 630 } });
await page.setContent(html);
await page.evaluate(() => document.fonts.ready);
const shot = await page.screenshot({ type: 'png' });
await browser.close();
writeFileSync(
  resolve(STATIC, 'og-default.png'),
  await sharp(shot).png({ compressionLevel: 9 }).toBuffer(),
);
console.log('Icons and og-default.png written to static/.');
