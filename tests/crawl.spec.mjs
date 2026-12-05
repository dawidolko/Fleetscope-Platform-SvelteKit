/*
 * Crawl of the built site (build/): every internal link and every hreflang or
 * canonical address resolves to a built page, hreflang pairs are reciprocal,
 * every old Polish address in src/lib/redirects.json redirects to the right
 * page with noindex, and the sitemap lists no redirect page. Every sitemap
 * page also passes the search checks: a unique title of 50 to 60 characters
 * ending in the brand, a description of 140 to 160, one h1, a
 * self-referencing canonical, Open Graph tags, JSON-LD that parses with the
 * schema.org context and holds no raw "<", a BreadcrumbList on inner pages
 * that matches the visible trail, and FAQPage questions shown on the page.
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

const decode = (text) =>
  text
    .replace(/<[^>]+>/g, '')
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&#x27;/g, "'")
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&amp;/g, '&')
    .trim();
const meta = (html, key) => {
  const tag = html.match(new RegExp(`<meta (?:name|property)="${key}" content="([^"]*)"`));
  return tag ? decode(tag[1]) : null;
};
const titles = new Map();
const types = new Map();
const locs = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1].slice(SITE.length));
for (const route of locs) {
  const html = readFileSync(join(BUILD, route, 'index.html'), 'utf8');
  const title = decode(html.match(/<title>([^<]*)<\/title>/)?.[1] ?? '');
  if (title.length < 50 || title.length > 60 || !title.endsWith('| Fleetscope'))
    problems.push(`${route} title "${title}" (${title.length})`);
  titles.set(title, [...(titles.get(title) ?? []), route]);
  const description = meta(html, 'description') ?? '';
  if (description.length < 140 || description.length > 160)
    problems.push(`${route} description is ${description.length} chars`);
  const h1 = (html.match(/<h1[\s>]/g) ?? []).length;
  if (h1 !== 1) problems.push(`${route} has ${h1} h1 elements`);
  if (!html.includes(`<link rel="canonical" href="${SITE}${route}"`))
    problems.push(`${route} canonical is not self-referencing`);
  for (const key of ['og:title', 'og:description', 'og:url', 'og:type', 'og:locale', 'og:image'])
    if (!meta(html, key)) problems.push(`${route} has no ${key}`);
  const items = [];
  for (const [, raw] of html.matchAll(
    /<script type="application\/ld\+json">([\s\S]*?)<\/script>/g,
  )) {
    if (raw.includes('<')) problems.push(`${route} JSON-LD holds a raw "<"`);
    try {
      const data = JSON.parse(raw);
      for (const item of Array.isArray(data) ? data : [data]) {
        if (item['@context'] !== 'https://schema.org') problems.push(`${route} JSON-LD context`);
        types.set(item['@type'], (types.get(item['@type']) ?? 0) + 1);
        items.push(item);
      }
    } catch (error) {
      problems.push(`${route} JSON-LD does not parse: ${error.message}`);
    }
  }
  const crumbs = items.find((item) => item['@type'] === 'BreadcrumbList');
  const home = route === '/' || route === '/en/';
  if (!home && !crumbs) problems.push(`${route} has no BreadcrumbList`);
  if (crumbs) {
    const nav = html.match(/<nav class="crumbs[^"]*"[^>]*>([\s\S]*?)<\/nav>/)?.[1] ?? '';
    const visible = [...nav.matchAll(/<li[^>]*>([\s\S]*?)<\/li>/g)].map((m) => decode(m[1]));
    const names = crumbs.itemListElement.map((entry) => entry.name);
    if (names.join('|') !== visible.join('|'))
      problems.push(`${route} BreadcrumbList ${names.join(' > ')} is not the visible trail`);
    if (crumbs.itemListElement.at(-1)?.item !== `${SITE}${route}`)
      problems.push(`${route} breadcrumb does not end at the page`);
  }
  const faq = items.find((item) => item['@type'] === 'FAQPage');
  if (home && !faq) problems.push(`${route} has no FAQPage`);
  for (const question of faq?.mainEntity ?? [])
    if (!decode(html).includes(question.name))
      problems.push(`${route} FAQ question "${question.name}" is not on the page`);
}
for (const [title, list] of titles)
  if (list.length > 1) problems.push(`title "${title}" is shared by ${list.join(', ')}`);
console.log(`JSON-LD: ${[...types].map(([type, count]) => `${type} ${count}`).join(', ')}`);

console.log(
  `Crawled ${pages.length} pages, ${hreflangs.size} with hreflang, ${Object.keys(redirects).length} redirects.`,
);
if (problems.length) {
  console.log(problems.join('\n'));
  process.exit(1);
}
console.log('Crawl clean: no broken internal link, hreflang reciprocal, redirects correct.');
