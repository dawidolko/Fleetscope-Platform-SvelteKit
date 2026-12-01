/*
 * SvelteKit configuration.
 *
 * Every page is prerendered by the static adapter into build/, which GitHub
 * Pages serves as plain files. The $data alias points at the committed
 * snapshots in data/, so pages read them at build time and never call an API.
 */
import adapter from '@sveltejs/adapter-static';
import { vitePreprocess } from '@sveltejs/vite-plugin-svelte';

const config = {
  preprocess: vitePreprocess(),
  kit: {
    adapter: adapter({ pages: 'build', assets: 'build', fallback: '404.html', strict: true }),
    alias: {
      $data: 'data',
      $lang: 'lang',
    },
    prerender: {
      handleHttpError: 'fail',
      handleMissingId: 'fail',
    },
  },
};

export default config;
