/*
 * Vite configuration for the SvelteKit app.
 *
 * MapLibre and ECharts are large, so they are split into their own chunks and
 * loaded only by the pages that draw a map or a chart.
 */
import { sveltekit } from '@sveltejs/kit/vite';
import { defineConfig } from 'vite';

export default defineConfig({
  plugins: [sveltekit()],
  build: {
    chunkSizeWarningLimit: 1200,
  },
});
