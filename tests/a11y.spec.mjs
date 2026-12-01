/*
 * Accessibility audit with axe-core in a real browser.
 *
 * Every page is checked in both themes against the WCAG 2.0, 2.1 and 2.2 A
 * and AA rules, after the maps and charts have drawn, and once more on the
 * map pages with the region view switched on. A second pass repeats every page
 * at phone width with the data tables opened, because tables only scroll
 * sideways there. Automated checks find only part of the problems: passing
 * this suite is a floor, not a certificate.
 *
 *   npm run build && npm run serve
 *   npm run test:a11y
 */
import { chromium } from 'playwright';
import { AxeBuilder } from '@axe-core/playwright';
import { BASE, PAGES } from './pages.mjs';

const browser = await chromium.launch();
let violationCount = 0;

async function audit(page, label) {
  const { violations } = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
    .exclude('.maplibregl-canvas')
    .analyze();
  if (violations.length === 0) return;
  violationCount += violations.length;
  console.log(`\n${label}`);
  for (const violation of violations) {
    console.log(`  ${violation.impact?.toUpperCase()} ${violation.id}: ${violation.help}`);
    for (const node of violation.nodes.slice(0, 3)) console.log(`     ${node.target.join(' ')}`);
  }
}

for (const theme of ['light', 'dark']) {
  const context = await browser.newContext({ colorScheme: theme });
  for (const path of PAGES) {
    const page = await context.newPage();
    await page.goto(BASE + path, { waitUntil: 'networkidle' });
    await page.waitForTimeout(800);
    await audit(page, `[${theme}] ${path}`);
    await page.close();
  }
  const page = await context.newPage();
  await page.goto(`${BASE}/europa/?level=regions`, { waitUntil: 'networkidle' });
  await page.waitForTimeout(800);
  await audit(page, `[${theme}] /europa/?level=regions`);
  await page.close();
  await context.close();
}

const phone = await browser.newContext({ viewport: { width: 360, height: 800 } });
for (const path of PAGES) {
  const page = await phone.newPage();
  await page.goto(BASE + path, { waitUntil: 'networkidle' });
  await page.evaluate(() => {
    for (const details of document.querySelectorAll('details')) details.open = true;
  });
  await page.waitForTimeout(800);
  await audit(page, `[phone] ${path}`);
  await page.close();
}
await phone.close();

await browser.close();
console.log(
  violationCount === 0
    ? `\nNo WCAG A/AA violations across ${PAGES.length + 1} views in both themes and ${PAGES.length} at phone width.`
    : `\n${violationCount} violation group(s) found.`,
);
process.exit(violationCount > 0 ? 1 : 0);
