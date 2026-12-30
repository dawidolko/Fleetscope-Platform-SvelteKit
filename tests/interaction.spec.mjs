/*
 * Interaction tests: filters write themselves into the address and a linked
 * address restores the view, the keyboard can choose a voivodeship from the
 * table, the maps and charts draw, the skip link reaches the content, and the
 * mobile menu opens.
 *
 *   npm run build && npm run serve
 *   npm run test:interaction
 */
import { chromium } from 'playwright';
import { BASE } from './pages.mjs';

const results = [];
const check = (name, pass, detail = '') => {
  results.push(pass);
  console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${detail ? ` (${detail})` : ''}`);
};
const browser = await chromium.launch();
const errors = [];

{
  const page = await browser.newPage();
  page.on('pageerror', (error) => errors.push(error.message));
  await page.goto(`${BASE}/map/?size=25`, { waitUntil: 'networkidle' });
  await page.getByRole('button', { name: 'Zmiana w rok' }).click();
  await page.selectOption('select', '12');
  await page.waitForFunction(() => location.search.includes('region=12'));
  check(
    'the map writes the measure and the region into the address',
    page.url().includes('metric=change') && page.url().includes('region=12'),
    page.url(),
  );
  check(
    'the panel shows the chosen voivodeship',
    (await page.textContent('#panel-title')) === 'Małopolskie',
  );
  await page.getByRole('button', { name: 'Pomorskie', exact: true }).focus();
  await page.keyboard.press('Enter');
  check(
    'the keyboard chooses a voivodeship from the table',
    (await page.textContent('#panel-title')) === 'Pomorskie',
  );
  await page.locator('#map-view .map-frame').hover();
  await page.waitForSelector('#map-view .maplibregl-canvas');
  check('the map draws', (await page.locator('#map-view .maplibregl-canvas').count()) === 1);
  await page.close();
}

{
  const page = await browser.newPage();
  page.on('pageerror', (error) => errors.push(error.message));
  const requested = [];
  page.on('request', (request) => requested.push(request.url()));
  await page.goto(`${BASE}/en/map/?county=1261&cmetric=electric&csize=25`, {
    waitUntil: 'networkidle',
  });
  check(
    'a linked county restores the county, its voivodeship and the measure',
    (await page.textContent('#county-title')) === 'Kraków' &&
      (await page.textContent('#panel-title')) === 'Małopolskie' &&
      (await page
        .locator('.counties')
        .getByRole('button', { name: 'Electric', exact: true })
        .getAttribute('aria-pressed')) === 'true',
  );
  check(
    'the county outlines wait until the map is near',
    !requested.some((url) => url.includes('poland-counties.json')),
  );
  await page.locator('#county-view').scrollIntoViewIfNeeded();
  await page.waitForSelector('#county-view .preview path');
  const areas = await page.locator('#county-view .preview path').count();
  check('the county map draws every area', areas === 335, String(areas));
  await page.locator('.counties').getByRole('button', { name: 'Tatrzański', exact: true }).focus();
  await page.keyboard.press('Enter');
  check(
    'the keyboard chooses a county from the table',
    (await page.textContent('#county-title')) === 'Tatrzański' &&
      page.url().includes('county=1217'),
    page.url(),
  );
  await page.locator('.counties select').first().selectOption({ label: 'Gdynia' });
  check(
    'a county from another voivodeship moves the page to that one',
    (await page.textContent('#panel-title')) === 'Pomorskie' && page.url().includes('region=22'),
    page.url(),
  );
  await page.close();
}

{
  const page = await browser.newPage();
  page.on('pageerror', (error) => errors.push(error.message));
  await page.goto(`${BASE}/en/electric/?country=DE`, { waitUntil: 'networkidle' });
  check('a linked address restores the country', (await page.inputValue('select')) === 'DE');
  await page.waitForSelector('.chart canvas');
  check('the charts draw', (await page.locator('.chart canvas').count()) >= 2);
  await page.close();
}

{
  const page = await browser.newPage();
  await page.goto(`${BASE}/registrations/?type=motorcycle&region=02`, { waitUntil: 'networkidle' });
  const selects = page.locator('select');
  check(
    'registrations restore type and region',
    (await selects.nth(0).inputValue()) === 'motorcycle' &&
      (await selects.nth(1).inputValue()) === '02',
  );
  await page.close();
}

{
  const page = await browser.newPage();
  await page.goto(`${BASE}/`, { waitUntil: 'networkidle' });
  await page.keyboard.press('Tab');
  check(
    'the first Tab reaches the skip link',
    (await page.evaluate(() => document.activeElement?.className)).includes('skip'),
  );
  await page.keyboard.press('Enter');
  check(
    'the skip link moves focus to the content',
    (await page.evaluate(() => document.activeElement?.id)) === 'main',
  );
  await page.close();
}

{
  const page = await browser.newPage({ viewport: { width: 360, height: 740 } });
  await page.goto(`${BASE}/en/`, { waitUntil: 'networkidle' });
  const nav = page.locator('#site-nav');
  check('the mobile menu starts closed', !(await nav.isVisible()));
  await page.getByRole('button', { name: 'Menu' }).click();
  check('the mobile menu opens', await nav.isVisible());
  check(
    'the page does not scroll sideways at 360 px',
    (await page.evaluate(() => document.documentElement.scrollWidth)) <= 360,
  );
  await page.close();
}

{
  const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
  await page.goto(`${BASE}/en/europe/`, { waitUntil: 'networkidle' });
  const zoom = page.getByRole('button', { name: 'Zoom in' });
  const box = await zoom.boundingBox();
  check(
    'the zoom button is at least 44 px',
    box.width >= 44 && box.height >= 44,
    `${box.width}x${box.height}`,
  );
  await page.getByRole('button', { name: 'Next', exact: true }).first().click();
  await page.waitForFunction(() => location.search.includes('page=2'));
  check('pagination writes the page into the address', page.url().includes('page=2'));
  await page.getByRole('link', { name: 'Regions of two countries next to each other' }).click();
  await page
    .waitForFunction(
      () =>
        document
          .querySelector('.page-nav .desktop a[aria-current="location"]')
          ?.textContent?.trim()
          .startsWith('Regions'),
      undefined,
      { timeout: 3000 },
    )
    .catch(() => undefined);
  const current = await page.locator('.page-nav .desktop a[aria-current="location"]').textContent();
  check(
    'the section navigation follows the scroll',
    current.trim().startsWith('Regions'),
    current.trim(),
  );
  await page.close();
}

check('no script errors on the visited pages', errors.length === 0, errors.join(' | '));
await browser.close();
const failed = results.filter((pass) => !pass).length;
console.log(`\n${results.length - failed}/${results.length} passed`);
process.exit(failed ? 1 : 0);
