/*
 * Generates the icons and the sharing image in static/ from the Fleetscope
 * mark (a folded atlas sheet with a marker).
 *
 *   npm run brand:assets
 *
 * The icons are drawn from an SVG with sharp; favicon.ico wraps a 32 px PNG.
 * The 1200 x 630 sharing image is a small HTML page rendered by Playwright
 * with the site's own fonts from static/fonts.
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import sharp from 'sharp';
import { chromium } from 'playwright';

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

const font = (file) => readFileSync(resolve(STATIC, 'fonts', file)).toString('base64');

const html = `<!doctype html><html><head><style>
@font-face { font-family: D; src: url(data:font/woff2;base64,${font('source-serif-latin.woff2')}) format('woff2'); }
@font-face { font-family: D; src: url(data:font/woff2;base64,${font('source-serif-latin-ext.woff2')}) format('woff2'); unicode-range: U+0100-017F; }
@font-face { font-family: B; src: url(data:font/woff2;base64,${font('public-sans-latin.woff2')}) format('woff2'); }
@font-face { font-family: B; src: url(data:font/woff2;base64,${font('public-sans-latin-ext.woff2')}) format('woff2'); unicode-range: U+0100-017F; }
html, body { margin: 0; width: 1200px; height: 630px; color: ${INK}; overflow: hidden;
  background-color: ${SLATE};
  background-image: linear-gradient(rgb(143 224 218 / 0.08) 1px, transparent 1px), linear-gradient(90deg, rgb(143 224 218 / 0.08) 1px, transparent 1px);
  background-size: 60px 60px; }
.text { position: absolute; left: 84px; top: 128px; width: 620px; }
.stamp { display: inline-block; font-family: B; font-weight: 700; font-size: 24px; color: ${STAMP}; border: 3px solid ${STAMP}; outline: 2px solid ${STAMP}; outline-offset: 4px; padding: 6px 16px; transform: rotate(-2deg); }
.name { font-family: D; font-weight: 700; font-size: 104px; line-height: 1; margin-top: 36px; letter-spacing: -2px; }
.tag { font-family: B; font-weight: 600; font-size: 38px; color: ${TEAL}; margin-top: 22px; line-height: 1.2; }
.sub { font-family: B; font-size: 26px; color: #a7b4bf; margin-top: 26px; line-height: 1.35; }
.card { position: absolute; right: 84px; top: 120px; width: 330px; padding: 26px 28px; background: #f4f6f8; color: #15212c; border-top: 10px solid #0f6b70; border-radius: 4px 4px 12px 12px; font-family: B; }
.row { display: flex; gap: 12px; align-items: baseline; padding: 12px 0; border-bottom: 1px solid #c3cbd3; font-size: 22px; font-weight: 600; color: #3f4b58; }
.row:last-child { border-bottom: 0; }
.code { border: 2px solid #0b5a5f; color: #0b5a5f; font-size: 17px; font-weight: 700; padding: 0 6px; border-radius: 3px; }
</style></head><body>
<div class="text"><div class="stamp">CEPiK + Eurostat</div><div class="name">Fleetscope</div>
<div class="tag">Co naprawdę jeździ po polskich drogach</div>
<div class="sub">What the roads really drive: registrations as maps and tables</div></div>
<div class="card">
<div class="row"><span class="code">B</span>Pierwsza rejestracja</div>
<div class="row"><span class="code">D.1</span>Marka</div>
<div class="row"><span class="code">J</span>Kategoria pojazdu</div>
<div class="row"><span class="code">P.3</span>Rodzaj paliwa</div>
</div></body></html>`;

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
