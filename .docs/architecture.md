# Architecture

Fleetscope is a fully static site. Scheduled jobs fetch the sources and commit JSON snapshots into `data/`; SvelteKit prerenders every page from those snapshots at build time; GitHub Pages serves the files. No page calls an API at runtime.

```
dane.gov.pl (CEPiK statistics) ─┐
api.cepik.gov.pl (CEPiK API) ───┼─> scripts/fetch/*.mjs ─> data/*.json ─> SvelteKit prerender ─> build/ ─> GitHub Pages
ec.europa.eu/eurostat ──────────┘        (monthly, GitHub Actions)          (load functions in +page.server.ts)
```

## Stack

- **Framework:** SvelteKit 2 with `@sveltejs/adapter-static`, Svelte 5 (runes), TypeScript
- **Map:** MapLibre GL 6 drawing local GeoJSON outlines (no base map, no tile server); the worker is bundled with Vite's `?url` import
- **Charts:** Apache ECharts 6, tree-shaken (line and bar charts, canvas renderer), loaded only in the browser
- **Fonts:** Source Serif 4 (titles) and Public Sans (text and figures), subset and self-hosted in `static/fonts/`
- **Data jobs:** Node 24 scripts without dependencies, scheduled GitHub Actions
- **Hosting:** GitHub Pages, deployed by `actions/deploy-pages`, custom domain fleetscope.dawidolko.pl

## Data flow

1. `scripts/fetch/cepik-stats.mjs` lists the yearly CSV files of dane.gov.pl datasets 487 (by voivodeship) and 440 (by vehicle type) through the dane.gov.pl API, parses every historic format (`scripts/fetch/lib/csv.mjs`) and writes `data/cepik-stats.json`.
2. `scripts/fetch/eurostat.mjs` reads six Eurostat datasets in JSON-stat (`scripts/fetch/lib/jsonstat.mjs`) and writes `data/eurostat.json`.
3. `scripts/fetch/cepik-api.mjs` pages through the single-vehicle records of the last full month from api.cepik.gov.pl, keeps only counts (`scripts/fetch/lib/cepik-records.mjs`) and writes `data/cepik-api.json`. When the API does not answer, it records the attempt and keeps the previous figures.
4. `src/lib/server/data.ts` cuts each page's slice from the snapshots; the `+page.server.ts` of every route returns it, so a page only carries what it shows.
5. `.tools/scripts/build-boundaries.mjs` (run by hand) builds the outlines in `static/geo/` from Eurostat GISCO NUTS 2024 with mapshaper. `.tools/scripts/build-counties.mjs` (also by hand) builds `poland-counties.json` from the GUGiK State Register of Borders.

## Pages

One Svelte component per page in `src/lib/pages/`, shared by the Polish route (`/map/`) and the English route (`/en/map/`). The routes table in `src/lib/routes.ts` drives the navigation, the language switch, hreflang links and `sitemap.xml`.

| Page                   | PL                             | EN                                   | Data                                                     |
| ---------------------- | ------------------------------ | ------------------------------------ | -------------------------------------------------------- |
| Dashboard              | `/`                            | `/en/`                               | CEPiK statistics, Eurostat                               |
| Poland map             | `/map/`                        | `/en/map/`                           | CEPiK statistics, Eurostat regions, CEPiK API (counties) |
| Registrations          | `/registrations/`              | `/en/registrations/`                 | CEPiK statistics                                         |
| Electric curve         | `/electric/`                   | `/en/electric/`                      | Eurostat, CEPiK API (share per voivodeship)              |
| Europe                 | `/europe/`                     | `/en/europe/`                        | Eurostat                                                 |
| Cars like mine         | `/my-car/`                     | `/en/my-car/`                        | CEPiK API                                                |
| Sources                | `/sources/`                    | `/en/sources/`                       | snapshot metadata                                        |
| Support, Accessibility | `/support/`, `/accessibility/` | `/en/support/`, `/en/accessibility/` | none                                                     |

## Decisions

- **Snapshots in git.** The site builds without network access and every figure has a commit that introduced it.
- **CEPiK statistics from dane.gov.pl.** The register's monthly totals are published there as CSV under CC BY 4.0 and answer reliably; the CEPiK API is used only for what the totals do not have (county, make, model, fuel, year).
- **Two maps of Poland.** The monthly statistics stop at voivodeship level and go back to 2014, so they have their own map. County figures come from the CEPiK API, one month so far, and have a second map (`CountySection`), whose outlines load only when it comes near the screen.
- **335 areas for 380 counties.** The CEPiK records name 335 counties: 45 land counties around a city never appear. `scripts/fetch/lib/counties.mjs` lists the pairs and the outlines draw each as one area. The country total of November 2026 (112,891 cars) is in line with the monthly statistics of the year before (108,830), so the cars of the 45 counties are not missing from the data.
- **Filters in the address.** Every filter is written to the query string with `replaceState` and read back after hydration, so any view can be linked or embedded (`?embed=1` hides the header and footer).
- **Maps are a convenience.** Every map has a table with the same figures and a keyboard way to choose an area; the canvas is hidden from assistive technology.
- **Installable, never stale.** `static/manifest.webmanifest` (Polish, starts at `/`) and `static/manifest-en.webmanifest` (English, starts at `/en/`) share one id and scope, and the page links the one of its language. `static/sw.js` fetches pages and data network-first with a cached copy for offline use, serves only `/_app/immutable/` cache-first and never touches other origins; `.tools/scripts/stamp-sw.mjs` writes the commit into its cache name after the build, so each deploy drops the old cache. `static/pwa.js` registers it, offers a reload when a new deploy is waiting, and drives the footer's install button (hidden when installed or unsupported, a Share hint on iOS).
- **Support in three places, never a popup.** The footer block (`SupportLinks`), the navigation pill (`NavSupport`, a panel that opens on hover, focus, click or tap; a section of the folded menu) and the shared floating button in `static/support/` (a copy of the master in the dawidolko profile repository, left out of Prettier and ESLint like `static/a11y/`) all offer GitHub Sponsors and Buy Coffee. None opens by itself.
