# data

Snapshots written by the jobs in `scripts/fetch/` and committed, so the site builds without calling any API.

| File               | Written by                      | Holds                                                                              |
| ------------------ | ------------------------------- | ---------------------------------------------------------------------------------- |
| `cepik-stats.json` | `scripts/fetch/cepik-stats.mjs` | First registrations per month since 2014, by voivodeship and by vehicle type       |
| `eurostat.json`    | `scripts/fetch/eurostat.mjs`    | Car density, fleet and new cars by fuel, fleet by age, NUTS 2 fleet and population |
| `cepik-api.json`   | `scripts/fetch/cepik-api.mjs`   | The API's status and, per month, counts by county and by make, model and year      |

`tests/data-shape.spec.mjs` checks their shape before the workflow commits a new version.
