/*
 * Theme tests: the system preference is applied before the first paint, an
 * explicit choice wins over the system and survives a language switch (which
 * reloads the page), and the switch reports its state with aria-pressed.
 *
 *   npm run build && npm run serve
 *   npm run test:theme
 */
import { chromium } from 'playwright';
import { BASE } from './pages.mjs';

const results = [];
const check = (name, pass, detail = '') => {
  results.push(pass);
  console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${detail ? ` (${detail})` : ''}`);
};
const theme = (page) => page.getAttribute('html', 'data-theme');
const browser = await chromium.launch();

{
  const context = await browser.newContext({ colorScheme: 'dark' });
  const page = await context.newPage();
  await page.goto(`${BASE}/`, { waitUntil: 'domcontentloaded' });
  const background = await page.evaluate(() => getComputedStyle(document.body).backgroundColor);
  check(
    'a dark system gets the dark theme at first paint',
    (await theme(page)) === 'dark' && background === 'rgb(25, 27, 31)',
    background,
  );
  await context.close();
}

{
  const context = await browser.newContext({ colorScheme: 'light' });
  const page = await context.newPage();
  await page.goto(`${BASE}/mapa/`, { waitUntil: 'domcontentloaded' });
  check('a light system gets the light theme', (await theme(page)) === 'light');
  await context.close();
}

{
  const context = await browser.newContext({ colorScheme: 'dark' });
  const page = await context.newPage();
  await page.goto(`${BASE}/mapa/`, { waitUntil: 'networkidle' });
  const toggle = page.locator('button.theme');
  check(
    'the switch reports dark as pressed',
    (await toggle.getAttribute('aria-pressed')) === 'true',
  );
  await toggle.click();
  check('the switch turns the page light', (await theme(page)) === 'light');
  await page.click('a[hreflang="en"]');
  await page.waitForURL('**/en/map/');
  check('an explicit light choice survives the switch to English', (await theme(page)) === 'light');
  check('the English page has lang="en"', (await page.getAttribute('html', 'lang')) === 'en');
  await context.close();
}

await browser.close();
const failed = results.filter((pass) => !pass).length;
console.log(`\n${results.length - failed}/${results.length} passed`);
process.exit(failed ? 1 : 0);
