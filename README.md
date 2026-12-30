<p align="center">
  <a href="https://fleetscope.dawidolko.pl/"><img src="docs/readme/banner.webp" alt="Fleetscope: what the roads really drive. A speedometer dial showing the share of new cars in Poland that plug in, next to the headline" width="100%"></a>
</p>

# Fleetscope

> **What the roads really drive** - official vehicle registration data from Poland's CEPiK register and from Eurostat, laid out as maps, register cards and tables

**Fleetscope** turns registration statistics into answers people actually ask: how many cars Poland registers every month and where, how fast cars that plug in are growing, how the Polish fleet compares with the rest of Europe, and how many cars like mine were registered. It is published in Polish and English.

There is no backend and no tracking. Scheduled jobs fetch the sources once a month and commit JSON snapshots; every page is prerendered from them and served by GitHub Pages. Every screen names its source, the period it covers and the date of the last fetch.

[![Deploy](https://github.com/dawidolko/Fleetscope-Platform-SvelteKit/actions/workflows/deploy.yml/badge.svg)](https://github.com/dawidolko/Fleetscope-Platform-SvelteKit/actions/workflows/deploy.yml)
[![Fetch data](https://github.com/dawidolko/Fleetscope-Platform-SvelteKit/actions/workflows/fetch-data.yml/badge.svg)](https://github.com/dawidolko/Fleetscope-Platform-SvelteKit/actions/workflows/fetch-data.yml)
![Version](https://img.shields.io/github/v/release/dawidolko/Fleetscope-Platform-SvelteKit?label=version&color=blue)
![SvelteKit](https://img.shields.io/badge/SvelteKit-2-FF3E00?logo=svelte&logoColor=white)
![Svelte](https://img.shields.io/badge/Svelte-5-FF3E00?logo=svelte&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?logo=typescript&logoColor=white)
![MapLibre GL](https://img.shields.io/badge/MapLibre_GL-6-396CB2)
![ECharts](https://img.shields.io/badge/Apache_ECharts-6-AA344D)
![WCAG](https://img.shields.io/badge/WCAG%202.2-AA-16A34A?logo=accessibleicon&logoColor=white)
![License](https://img.shields.io/badge/License-MIT-green)

**[Live site](https://fleetscope.dawidolko.pl/)** · [Screenshots](#screenshots) · [Getting started](#getting-started) · [Data sources](#data-sources)

## Features

- **Dashboard**: A speedometer dial for the share of new cars in Poland that plug in, against the EU average, an odometer of the whole Polish car fleet, the latest month of first registrations against a year earlier, car density against the EU, and two years of registrations month by month
- **Poland map**: Every voivodeship coloured by first registrations in the latest month, per 1,000 inhabitants over twelve months, the change against the twelve months before, or cars per 1,000 inhabitants; a panel with the last 24 months and a full table
- **County map**: Every county by cars registered in the month, by the electric or the imported share or by the average production year; a panel with its place in the country, types of drive and leading makes, and a table per voivodeship
- **Registrations**: Every month since January 2014, for 17 vehicle types and 16 voivodeships, with the last four years side by side
- **The electric curve**: Battery electric, plug-in hybrid and non-plug hybrid cars for any EU or EFTA country: new registrations, their share of new cars and of the whole fleet, a country ranking, and the electric share in every Polish voivodeship
- **Europe side by side**: Car density, the battery electric and diesel shares of the fleet, cars over 20 years old and the battery electric share of new cars for 31 countries, and car density for every NUTS 2 region, with any two countries' regions next to each other
- **Cars like mine**: Make, model and production year counted by voivodeship from the CEPiK API
- **Shareable views**: Every filter lives in the address, a button copies the link, and `?embed=1` hides the header and footer for an iframe
- **Bilingual**: Polish at `/`, English at `/en/`, with `hreflang`, `lang` and canonical addresses; every visible string is in `lang/pl.json` and `lang/en.json`
- **Accessible**: WCAG 2.2 AA in both themes, checked by axe on every page; every map and chart has a table with the same figures

## Screenshots

| Dashboard - dark theme                                                                                                                                     | Dashboard - light theme                                                     |
| ---------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------- |
| ![The Fleetscope dashboard in the dark theme, with the speedometer dial for plug-in cars and the odometer of the Polish fleet](docs/readme/home-dark.webp) | ![The Fleetscope dashboard in the light theme](docs/readme/home-light.webp) |

| Poland map                                                                                                                          | The electric curve                                                                                                 |
| ----------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------ |
| ![The voivodeship map coloured by first registrations per 1,000 inhabitants, with the Mazowieckie panel](docs/readme/map-dark.webp) | ![The electric curve for Poland with the dial, the readouts and the yearly chart](docs/readme/electric-light.webp) |

| Counties                                                                                                            |
| ------------------------------------------------------------------------------------------------------------------- |
| ![The county map coloured by the share of electric cars, with the panel of Kraków](docs/readme/counties-light.webp) |

| Europe by region                                                                          | Phone                                                                                                                                                               |
| ----------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| ![Car density for every NUTS 2 region of Europe on one map](docs/readme/europe-dark.webp) | ![The dashboard on a phone in the dark theme](docs/readme/mobile-home-dark.webp) ![The Poland map on a phone in the light theme](docs/readme/mobile-map-light.webp) |

## Design

Fleetscope is the registration office's paperwork laid over an atlas, because what it shows comes from a register and is read on maps.

- **Register cards.** Figures sit on paper cards with a teal band, and labels carry the field codes of the Polish registration certificate where they apply: B for the first registration, D.1 for the make, D.3 for the model, P.3 for the fuel. The whole fleet is written into the comb boxes of a form, one digit per box.
- **Register tabs.** Each inner page lists its sections as a sticky row of index tabs; the current one is lifted with the teal band of a register card.
- **Rubber stamps.** The month and fetch date of the data are stamped at the top of every page, in stamp red.
- **An atlas sheet.** The page rests on a faint graticule; maps are drawn by MapLibre from local GeoJSON with a five-step petrol-teal ramp and a key, with no base map.
- **A civic palette and type.** Registry paper and slate ink, petrol teal for the reading, stamp red only for a fall, green for electric. Titles are Source Serif 4, as on an atlas sheet; everything else is Public Sans with tabular figures. Both are self-hosted subsets.
- **Little motion.** The dial's needle sweeps once on load and sections fade in as they scroll into view; all of it stops for readers who prefer reduced motion.

## Technology Stack

### Frontend

- **SvelteKit 2** with the static adapter, **Svelte 5** (runes), **TypeScript**
- **MapLibre GL 6** for the choropleth maps, with no tile server
- **Apache ECharts 6**, tree-shaken to line and bar charts
- **Source Serif 4** and **Public Sans**, subset to Latin and Latin Extended and self-hosted under the SIL Open Font License

### Data

- **Node 24** fetch jobs without dependencies, one per source
- **GitHub Actions** monthly schedule that commits the snapshots and redeploys

### Tooling & Quality

- **svelte-check**, **ESLint 9** (flat config with eslint-plugin-svelte and typescript-eslint), **Prettier 3**
- **node:test** for the parsers and aggregations, **Playwright** with **axe-core** for the browser suites
- A credentials scan over every tracked file

### Infrastructure

- **GitHub Pages**, deployed with `actions/deploy-pages` behind the quality gates
- Custom domain **fleetscope.dawidolko.pl** (`static/CNAME`)

## Getting Started

### Prerequisites

- Node.js 24 (`nvm use` reads `.nvmrc`)
- npm 11

### 1. Clone the Repository

```bash
git clone https://github.com/dawidolko/Fleetscope-Platform-SvelteKit.git
cd Fleetscope-Platform-SvelteKit
```

### 2. Install Dependencies

```bash
npm ci
```

### 3. Run

```bash
npm run dev        # development server
npm run build      # prerender the site into build/
npm run serve      # serve build/ at http://localhost:4791
```

### Configuration

No keys are needed: every source is public. The support links are in `src/lib/config.ts`; `PATRONITE_URL` is empty by default, and while it is empty no Patronite link is rendered.

## Data Sources

| Source                                                                                                 | What it gives                                                                      | Access                                | Terms                                                         |
| ------------------------------------------------------------------------------------------------------ | ---------------------------------------------------------------------------------- | ------------------------------------- | ------------------------------------------------------------- |
| CEPiK statistics on [dane.gov.pl](https://dane.gov.pl/pl/dataset/487) (Ministry of Digital Affairs)    | First registrations per month since 2014, by voivodeship and by vehicle type       | Public, no key                        | CC BY 4.0, attribution required                               |
| [CEPiK API](https://api.cepik.gov.pl/doc) (Ministry of Digital Affairs)                                | Anonymised single-vehicle records: make, model, year, fuel, county                 | Public, no key, 100 requests a minute | Open government data, attribution required                    |
| [Eurostat](https://ec.europa.eu/eurostat)                                                              | Car density, fleet and new cars by fuel, fleet by age, NUTS 2 fleet and population | Public, no key                        | Free reuse with attribution (Commission Decision 2011/833/EU) |
| Eurostat GISCO, NUTS 2024                                                                              | Map outlines                                                                       | Public download                       | © EuroGeographics for the administrative boundaries           |
| [GUGiK, State Register of Borders](https://www.geoportal.gov.pl/pl/dane/panstwowy-rejestr-granic-prg/) | County outlines                                                                    | Public download, no key               | Source named as GUGiK, Państwowy Rejestr Granic               |

**State on 2026-12-30:** every source is connected. The monthly statistics run to October 2026 and the CEPiK API has delivered November 2026, which fills the county map, the electric share per voivodeship and the cars like mine view. When the API does not answer, the job keeps the previous figures and those views name the date of the last attempt. Details in [.docs/data-sources.md](.docs/data-sources.md).

### How to refresh

```bash
npm run fetch:all          # all three jobs
npm run fetch:cepik-stats  # or one at a time
npm run test:data          # shape check of the snapshots
```

The [Fetch data](.github/workflows/fetch-data.yml) workflow runs on the 3rd of every month, commits changed snapshots and starts a deploy.

## Accessibility

The site targets WCAG 2.2 Level AA in both themes.

- Every map and every chart has a table with the same figures; every area on a map can be chosen from a list or a table with the keyboard.
- A skip link, visible focus, 44 px targets for the controls, and `aria-pressed` on every toggle.
- Colour never carries meaning alone: a fall is red and has a minus sign and a down arrow; the API notice has a lamp and a sentence.
- `prefers-reduced-motion` stops the needle sweep; `forced-colors` keeps the pressed state visible.
- The shared accessibility panel in the corner changes text size, contrast, colours, link underlining, the font and animation, and remembers the choice on the device. It changes how the page looks to the reader and does not by itself make the site compliant.

`tests/a11y.spec.mjs` runs axe against every page in both languages and both themes. Automated testing catches only part of the problems; the [accessibility statement](https://fleetscope.dawidolko.pl/accessibility/) lists the known limits.

## Testing

```bash
npm run verify        # secrets, typecheck, lint, formatting, unit and data tests, build
npm run test:browser  # theme, interaction, layout and axe suites (needs npm run serve)
```

| Suite                               | Covers                                                                                |
| ----------------------------------- | ------------------------------------------------------------------------------------- |
| `tests/unit/csv.test.mjs`           | Every historic shape of the CEPiK CSV files, from real fixtures                       |
| `tests/unit/regions.test.mjs`       | Voivodeship names and vehicle type labels in every spelling                           |
| `tests/unit/jsonstat.test.mjs`      | The Eurostat JSON-stat reader                                                         |
| `tests/unit/cepik-records.test.mjs` | The CEPiK API aggregation, the swapped year field, the month range                    |
| `tests/unit/i18n.test.mjs`          | Same keys and placeholders in both languages; every key used exists                   |
| `tests/data-shape.spec.mjs`         | The committed snapshots, including that both CEPiK datasets agree                     |
| `tests/theme.spec.mjs`              | Theme at first paint, explicit choice across the language switch                      |
| `tests/interaction.spec.mjs`        | Filters in the address, keyboard choice, maps and charts draw, skip link, mobile menu |
| `tests/layout.spec.mjs`             | No sideways scroll or off-screen element at six widths, menu keys, back to top, CSP   |
| `tests/a11y.spec.mjs`               | axe on every page, both themes and phone width                                        |

## Project Structure

```
Fleetscope-Platform-SvelteKit/
├── .docs/                 Architecture, data sources and roadmap
├── .github/workflows/     deploy.yml (gates, then Pages) and fetch-data.yml (monthly)
├── .tools/scripts/        Secrets scan, map outlines, icons, screenshots, static server
├── data/                  Snapshots written by the fetch jobs, committed
├── docs/readme/           Banner and screenshots for this README
├── lang/                  pl.json and en.json, every visible string
├── scripts/fetch/         One job per source, with shared code in lib/
├── src/
│   ├── lib/components/    Dial, odometer, map, chart, legend, header, footer, SEO
│   ├── lib/pages/         One component per page, shared by both languages
│   ├── lib/server/        Build-time data selectors
│   └── routes/            Polish routes at the root, English under en/
├── static/                CNAME, icons, sharing image, outlines, accessibility panel
└── tests/                 Unit, data and browser suites
```

## Deployment

Pushing to `main` runs [`deploy.yml`](.github/workflows/deploy.yml): verify (secrets, typecheck, lint, formatting, unit and data tests) → build and browser tests (theme, interaction, axe) → deploy to GitHub Pages. A build that fails any gate never reaches the live site. The Pages source is "GitHub Actions" and the custom domain is fleetscope.dawidolko.pl.

## Support

Fleetscope is free, has no ads and no tracking. If it answered a question for you, you can support further work through [GitHub Sponsors](https://github.com/sponsors/dawidolko) or [Buy Coffee](https://buycoffee.to/dawidolko). Both links are in the footer of every page and on the [support page](https://fleetscope.dawidolko.pl/support/).

## License

[MIT](LICENSE) © [Dawid Olko](https://dawidolko.pl). The data belongs to its sources and is used under their terms listed above.

## Author

**Dawid Olko**, Fullstack / AI Developer

[Website](https://dawidolko.pl) · [Portfolio](https://olkodawid.dawidolko.pl) · [CV](https://cv.dawidolko.pl) · [LinkedIn](https://www.linkedin.com/in/dawidolko/) · [GitHub](https://github.com/dawidolko)
