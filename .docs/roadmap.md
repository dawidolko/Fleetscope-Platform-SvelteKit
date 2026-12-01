# Roadmap

## Done in v0.9.0

- Data jobs for the CEPiK statistics, the CEPiK API and Eurostat, with a monthly workflow and a shape check.
- Dashboard, Poland map, registrations, electric curve, Europe, cars like mine, sources, support and accessibility pages in Polish and English.
- Unit, data, theme, interaction and axe tests; deployment to GitHub Pages behind quality gates.

## Next

- **CEPiK API data.** The job runs every month. On the first successful run the county table, the monthly electric curve per voivodeship and the cars like mine view fill in; check the record fields against `scripts/fetch/lib/cepik-records.mjs` then.
- **County outlines.** Once county figures exist, add powiat outlines (GUGiK PRG, open data) to draw the county map next to the table.
- **v1.0.0.** Release once the CEPiK API has delivered at least one month.
