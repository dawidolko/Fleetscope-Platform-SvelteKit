# Fleetscope

Vehicle registration data as maps, gauges and tables: first registrations in Poland from the CEPiK register (dane.gov.pl statistics and the CEPiK API) and the European fleet from Eurostat. SvelteKit 2, prerendered, GitHub Pages. Details in `.docs/`.

## Rules

- English code, commit messages and docs; every visible string in `lang/pl.json` and `lang/en.json` (same keys, checked by `tests/unit/i18n.test.mjs`).
- One header comment at the top of each source file, no comments inside function bodies, no one-line `//` comments.
- Data jobs live in `scripts/fetch/`, one file per source, and write only into `data/`. They never call a keyed API from the browser. Never invent or fill in a number.
- API keys come from the environment (GitHub Actions secrets); never commit a value, never print one in a log.
- Every screen shows its data source, the period and the time of the last fetch (`SourceNote`).
- Every map and chart has a table with the same figures and a keyboard way to choose an area.
- Respect each source's terms in `.docs/data-sources.md`.
- Commits: Conventional Commits, no AI trailers.

## Commands

- `npm run verify`: secrets, typecheck, lint, formatting, unit and data tests, build
- `npm run serve` then `npm run test:browser`: theme, interaction and axe suites against `build/`
- `npm run fetch:all`: refresh the snapshots
