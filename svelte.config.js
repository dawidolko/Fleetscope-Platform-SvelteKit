/*
 * SvelteKit configuration.
 *
 * Every page is prerendered by the static adapter into build/, which GitHub
 * Pages serves as plain files. The $data alias points at the committed
 * snapshots in data/, so pages read them at build time and never call an API.
 */
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import adapter from '@sveltejs/adapter-static';
import { vitePreprocess } from '@sveltejs/vite-plugin-svelte';

const shell = readFileSync(new URL('./src/app.html', import.meta.url), 'utf8');
const themeScript = shell.match(/<script>([\s\S]*?)<\/script>/)?.[1] ?? '';
const themeHash = `sha256-${createHash('sha256').update(themeScript).digest('base64')}`;

const config = {
  preprocess: vitePreprocess(),
  kit: {
    adapter: adapter({ pages: 'build', assets: 'build', fallback: '404.html', strict: true }),
    alias: {
      $data: 'data',
      $lang: 'lang',
    },
    csp: {
      mode: 'hash',
      directives: {
        'default-src': ['none'],
        'script-src': ['self', `'${themeHash}'`],
        'style-src': ['self', 'unsafe-inline'],
        'img-src': ['self', 'data:', 'blob:'],
        'font-src': ['self'],
        'connect-src': ['self'],
        'worker-src': ['self', 'blob:'],
        'manifest-src': ['self'],
        'base-uri': ['self'],
        'form-action': ['none'],
        'object-src': ['none'],
      },
    },
    prerender: {
      handleHttpError: 'fail',
      handleMissingId: 'fail',
    },
  },
};

export default config;
