/*
 * Writes one tiny static redirect page per old Polish address listed in
 * src/lib/redirects.json into build/. Each page carries a meta refresh, a
 * canonical link to the new address, noindex and a visible link. They are not
 * in the sitemap. Runs after the SvelteKit build.
 */
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';

const SITE = 'https://fleetscope.dawidolko.pl';
const table = JSON.parse(readFileSync(resolve('src/lib/redirects.json'), 'utf8'));
const out = resolve('build');

for (const [from, to] of Object.entries(table)) {
  const html = `<!doctype html>
<html lang="pl">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>Fleetscope</title>
    <meta name="robots" content="noindex" />
    <link rel="canonical" href="${SITE}${to}" />
    <meta http-equiv="refresh" content="0; url=${to}" />
  </head>
  <body>
    <p><a href="${to}">${to}</a></p>
  </body>
</html>
`;
  mkdirSync(join(out, from), { recursive: true });
  writeFileSync(join(out, from, 'index.html'), html);
}
console.log(`Wrote ${Object.keys(table).length} redirect pages.`);
