/*
 * Crawl of the built site (build/): every internal link and every hreflang or
 * canonical address resolves to a built page, hreflang pairs are reciprocal,
 * every old Polish address in src/lib/redirects.json redirects to the right
 * page with noindex, and the sitemap lists no redirect page.
 *
 *   npm run build
 *   npm run test:crawl
 */
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { join, resolve } from 'node:path';

const BUILD = resolve('build');
const SITE = 'https://fleetscope.dawidolko.pl';
const redirects = JSON.parse(readFileSync('src/lib/redirects.json', 'utf8'));
const problems = [];

const walk = (dir) =>
  readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    return statSync(path).isDirectory() ? walk(path) : [path];
  });

const exists = (url) => {
  const path = url.split(/[?#]/)[0];
  if (!path.startsWith('/')) return true;
  const file = join(BUILD, path);
  return existsSync(path.endsWith('/') ? join(file, 'index.html') : file);
};

const pages = walk(BUILD).filter((file) => file.endsWith('.html'));
const hreflangs = new Map();
for (const file of pages) {
  const html = readFileSync(file, 'utf8');
  const route = '/' + file.slice(BUILD.length + 1).replace(/index\.html$/, '');
  if (route === '/404.html') continue;
  const links = [...html.matchAll(/(?:href|src)="([^"]+)"/g)].map((m) => m[1]);
  for (const link of links) {
    const local = link.startsWith(SITE) ? link.slice(SITE.length) || '/' : link;
    if (/^(https?:|mailto:|data:|#|javascript:)/.test(local)) continue;
    if (!exists(local)) problems.push(`${route} links to missing ${link}`);
  }
  if (redirects[route]) continue;
  const alternates = [...html.matchAll(/<link rel="alternate" hreflang="([^"]+)" href="([^"]+)"/g)];
  if (alternates.length)
    hreflangs.set(route, Object.fromEntries(alternates.map((m) => [m[1], m[2]])));
}

for (const [route, map] of hreflangs) {
  for (const target of [map.pl, map.en]) {
    const path = target.slice(SITE.length);
    const back = hreflangs.get(path);
    if (!back || back.pl !== map.pl || back.en !== map.en) {
      problems.push(`hreflang of ${route} is not reciprocal with ${path}`);
    }
  }
}

const sitemap = readFileSync(join(BUILD, 'sitemap.xml'), 'utf8');
for (const [from, to] of Object.entries(redirects)) {
  const file = join(BUILD, from, 'index.html');
  if (!existsSync(file)) {
    problems.push(`redirect page for ${from} is missing`);
    continue;
  }
  const html = readFileSync(file, 'utf8');
  if (!html.includes(`url=${to}`) || !html.includes(`href="${SITE}${to}"`)) {
    problems.push(`${from} does not point to ${to}`);
  }
  if (!html.includes('noindex')) problems.push(`${from} lacks noindex`);
  if (!exists(to)) problems.push(`${from} redirects to missing ${to}`);
  if (sitemap.includes(`${SITE}${from}`)) problems.push(`${from} is in the sitemap`);
}

console.log(
  `Crawled ${pages.length} pages, ${hreflangs.size} with hreflang, ${Object.keys(redirects).length} redirects.`,
);
if (problems.length) {
  console.log(problems.join('\n'));
  process.exit(1);
}
console.log('Crawl clean: no broken internal link, hreflang reciprocal, redirects correct.');
