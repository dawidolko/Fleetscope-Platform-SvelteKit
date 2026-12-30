/*
 * Takes the README screenshots and the banner from the built site.
 *
 *   npm run build && npm run serve
 *   npm run screenshots
 *
 * Each view is captured at desktop or phone width in the light or the dark
 * theme, after its map and charts have drawn, and saved as WebP in
 * docs/readme/. The banner is the home page's dial and headline cropped to a
 * wide strip.
 */
import { mkdirSync } from 'node:fs';
import { resolve } from 'node:path';
import sharp from 'sharp';
import { chromium } from 'playwright';

const BASE = process.env.TEST_BASE_URL ?? 'http://localhost:4791';
const OUT = resolve('docs/readme');
mkdirSync(OUT, { recursive: true });

const SHOTS = [
  { name: 'home-dark', path: '/en/', width: 1440, height: 900, scheme: 'dark' },
  { name: 'home-light', path: '/', width: 1440, height: 900, scheme: 'light' },
  {
    name: 'map-dark',
    path: '/en/map/?metric=per1000&region=14',
    width: 1440,
    height: 1000,
    scheme: 'dark',
    scrollTo: 'h1',
  },
  {
    name: 'counties-light',
    path: '/en/map/?county=1261&cmetric=electric',
    width: 1440,
    height: 900,
    scheme: 'light',
    scrollTo: '#counties-title',
  },
  {
    name: 'electric-light',
    path: '/en/electric/',
    width: 1440,
    height: 1000,
    scheme: 'light',
    scrollTo: 'h1',
  },
  {
    name: 'europe-dark',
    path: '/en/europe/?level=regions',
    width: 1440,
    height: 1000,
    scheme: 'dark',
    scrollTo: 'h1',
  },
  { name: 'mobile-home-dark', path: '/', width: 390, height: 844, scheme: 'dark' },
  {
    name: 'mobile-map-light',
    path: '/map/',
    width: 390,
    height: 844,
    scheme: 'light',
    scrollTo: '.controls',
  },
];

const browser = await chromium.launch();
for (const shot of SHOTS) {
  const context = await browser.newContext({
    viewport: { width: shot.width, height: shot.height },
    deviceScaleFactor: shot.width < 500 ? 2 : 1,
    colorScheme: shot.scheme,
    reducedMotion: 'reduce',
  });
  const page = await context.newPage();
  await page.goto(BASE + shot.path, { waitUntil: 'networkidle' });
  await page
    .locator('.map-frame')
    .first()
    .hover({ timeout: 2000 })
    .catch(() => {});
  await page.waitForTimeout(2500);
  if (shot.scrollTo) {
    await page
      .locator(shot.scrollTo)
      .first()
      .evaluate((el) => window.scrollTo(0, el.getBoundingClientRect().top + window.scrollY - 16));
    await page.waitForTimeout(800);
  }
  const png = await page.screenshot({ type: 'png' });
  await sharp(png)
    .webp({ quality: 82 })
    .toFile(resolve(OUT, `${shot.name}.webp`));
  console.log(`docs/readme/${shot.name}.webp`);
  if (shot.name === 'home-dark') {
    await sharp(png)
      .extract({ left: 0, top: 64, width: 1440, height: 560 })
      .resize(1600, 622)
      .webp({ quality: 85 })
      .toFile(resolve(OUT, 'banner.webp'));
    console.log('docs/readme/banner.webp');
  }
  await context.close();
}
await browser.close();
