# Architecture

A monthly job pulls the registration statistics, aggregates them per region and writes compact JSON snapshots into `data/`. The site is prerendered from those snapshots, so the pages load without calling any API.

## Stack

- **Framework:** SvelteKit 2 with the static adapter, Svelte 5, TypeScript
- **Map:** MapLibre GL with county and NUTS 2 boundaries
- **Charts:** Apache ECharts
- **Data jobs:** Node 24 scripts, scheduled GitHub Actions
- **Hosting:** GitHub Pages
