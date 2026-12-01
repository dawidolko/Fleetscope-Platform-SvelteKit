/*
 * A small static file server for the built site, used by the browser tests
 * and the screenshot script, locally and in CI.
 *
 *   node .tools/scripts/serve.mjs [port]
 *
 * It serves build/ the way GitHub Pages does: a folder answers with its
 * index.html, a missing file with 404.html, and .mjs files as JavaScript so
 * the map's module worker loads.
 */
import { createServer } from 'node:http';
import { createReadStream, existsSync, statSync } from 'node:fs';
import { extname, join, normalize, resolve } from 'node:path';

const ROOT = resolve('build');
const PORT = Number(process.argv[2] ?? process.env.PORT ?? 4791);
const TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.xml': 'application/xml; charset=utf-8',
  '.txt': 'text/plain; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.ico': 'image/x-icon',
  '.woff2': 'font/woff2',
  '.woff': 'font/woff',
  '.webmanifest': 'application/manifest+json',
};

function resolvePath(url) {
  const pathname = decodeURIComponent(new URL(url, 'http://localhost').pathname);
  const path = normalize(join(ROOT, pathname));
  if (!path.startsWith(ROOT)) return null;
  if (existsSync(path) && statSync(path).isDirectory()) {
    const index = join(path, 'index.html');
    return existsSync(index) ? index : null;
  }
  return existsSync(path) ? path : null;
}

createServer((request, response) => {
  const path = resolvePath(request.url ?? '/');
  const file = path ?? join(ROOT, '404.html');
  response.writeHead(path ? 200 : 404, {
    'Content-Type': TYPES[extname(file)] ?? 'application/octet-stream',
  });
  createReadStream(file).pipe(response);
}).listen(PORT, () => console.log(`Serving build/ at http://localhost:${PORT}`));
