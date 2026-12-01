/*
 * Layout, menu and CSP suite. At 320, 360, 390, 768, 1024 and 1440 px, in both
 * themes, no page scrolls sideways and no absolutely or fixed positioned
 * element sits outside the viewport horizontally. The mobile menu closes with
 * Escape, keeps Tab inside while open and returns focus to its button; the
 * back-to-top button works; and no page logs a Content-Security-Policy
 * violation or a script error.
 *
 *   npm run build && npm run serve
 *   npm run test:layout
 */
import { chromium } from 'playwright';
import { BASE, PAGES } from './pages.mjs';

const WIDTHS = [320, 360, 390, 768, 1024, 1440];
const results = [];
const check = (name, pass, detail = '') => {
  results.push(pass);
  if (!pass || process.env.VERBOSE) console.log(`${pass ? 'PASS' : 'FAIL'}  ${name} ${detail}`);
};
const browser = await chromium.launch();
const problems = [];

const outside = () =>
  [...document.querySelectorAll('body *')]
    .filter((el) => {
      const style = getComputedStyle(el);
      if (!['absolute', 'fixed'].includes(style.position)) return false;
      if (style.visibility === 'hidden' || style.display === 'none') return false;
      if (el.closest('.visually-hidden, .skip, [hidden], .maplibregl-canvas, canvas')) return false;
      if (el.closest('.scroll-region, .table-wrap, [tabindex="0"][role="region"]')) return false;
      const box = el.getBoundingClientRect();
      if (box.width === 0 || box.height === 0) return false;
      return box.left < -1 || box.right > window.innerWidth + 1;
    })
    .map((el) => `${el.tagName.toLowerCase()}.${String(el.className).slice(0, 40)}`);

for (const theme of ['light', 'dark']) {
  for (const width of WIDTHS) {
    const context = await browser.newContext({
      colorScheme: theme,
      viewport: { width, height: 800 },
    });
    for (const path of PAGES) {
      const page = await context.newPage();
      page.on('pageerror', (error) => problems.push(`${path}: ${error.message}`));
      page.on('console', (message) => {
        if (message.type() === 'error') problems.push(`${path}: ${message.text()}`);
      });
      await page.goto(BASE + path, { waitUntil: 'networkidle' });
      await page.mouse.move(width / 2, 400);
      await page.waitForTimeout(500);
      const scroll = await page.evaluate(() => document.documentElement.scrollWidth);
      check(`no sideways scroll ${theme} ${width} ${path}`, scroll <= width, `${scroll}`);
      const stray = await page.evaluate(outside);
      check(
        `nothing outside the viewport ${theme} ${width} ${path}`,
        stray.length === 0,
        `${stray}`,
      );
      await page.close();
    }
    await context.close();
  }
}

{
  const page = await browser.newPage({ viewport: { width: 360, height: 740 } });
  await page.goto(`${BASE}/en/`, { waitUntil: 'networkidle' });
  const button = page.locator('button.menu');
  await button.click();
  check('menu opens', await page.locator('#site-nav').isVisible());
  for (let i = 0; i < 12; i += 1) await page.keyboard.press('Tab');
  const inside = await page.evaluate(() => !!document.activeElement?.closest('.site-header'));
  check('Tab stays inside the open menu', inside);
  await page.keyboard.press('Escape');
  check('Escape closes the menu', !(await page.locator('#site-nav').isVisible()));
  check(
    'focus returns to the menu button',
    await button.evaluate((el) => el === document.activeElement),
  );
  await button.click();
  await page.locator('#site-nav a').first().click();
  await page.waitForLoadState('networkidle');
  check('route change closes the menu', !(await page.locator('#site-nav').isVisible()));
  await page.close();
}

{
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } });
  await page.goto(`${BASE}/en/`, { waitUntil: 'networkidle' });
  await page.locator('footer').scrollIntoViewIfNeeded();
  await page.getByRole('button', { name: 'Back to top' }).click();
  await page.waitForFunction(() => window.scrollY === 0);
  check('back to top returns to the top', true);
  await page.close();
}

check(
  'no script or CSP errors',
  problems.length === 0,
  [...new Set(problems)].slice(0, 5).join(' | '),
);
await browser.close();
const failed = results.filter((pass) => !pass).length;
console.log(`${results.length - failed}/${results.length} passed`);
process.exit(failed ? 1 : 0);
