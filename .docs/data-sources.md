# Data sources

Checked on 2026-12-01: the endpoint, the access, the terms and the attribution text.

| Source                                                                                                                                                          | What it gives                                                                                                     | Access                                                         | Terms                                                                                                                                                       | Job                                             |
| --------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------- |
| CEPiK statistics on dane.gov.pl (Ministry of Digital Affairs), datasets [487](https://dane.gov.pl/pl/dataset/487) and [440](https://dane.gov.pl/pl/dataset/440) | Vehicles registered in Poland for the first time, monthly since 2014, by voivodeship and by vehicle type          | Public, no key; the dane.gov.pl API lists the yearly CSV files | CC BY 4.0, attribution required                                                                                                                             | `scripts/fetch/cepik-stats.mjs`                 |
| CEPiK API, [api.cepik.gov.pl](https://api.cepik.gov.pl/doc) (Ministry of Digital Affairs)                                                                       | Anonymised single-vehicle records (make, model, production year, fuel, county) for a voivodeship and a date range | Public, no key; documented limit 100 requests a minute         | Open government data, attribution required                                                                                                                  | `scripts/fetch/cepik-api.mjs`                   |
| [Eurostat](https://ec.europa.eu/eurostat)                                                                                                                       | Car density, the fleet and new cars by motor energy, the fleet by age, the regional fleet and population          | Public, no key                                                 | Free reuse with attribution (Commission Decision 2011/833/EU)                                                                                               | `scripts/fetch/eurostat.mjs`                    |
| Eurostat GISCO, NUTS 2024                                                                                                                                       | Country and region outlines for the maps                                                                          | Public download                                                | Attribution "© EuroGeographics for the administrative boundaries"; Fleetscope is free and non-commercial, check the GISCO terms before any commercial reuse | `.tools/scripts/build-boundaries.mjs` (by hand) |
| GUGiK, State Register of Borders (PRG), [WFS](https://www.geoportal.gov.pl/pl/dane/panstwowy-rejestr-granic-prg/)                                               | County outlines, checked on 2026-12-30                                                                            | Public download, no key, no fee                                | Source named as GUGiK, Państwowy Rejestr Granic                                                                                                             | `.tools/scripts/build-counties.mjs` (by hand)   |

Eurostat datasets read: `road_eqs_carhab`, `road_eqs_carpda`, `road_eqr_carpda`, `road_eqs_carage`, `tran_r_vehst`, `demo_r_d2jan`.

Refresh: monthly, on the 3rd (`.github/workflows/fetch-data.yml`). The ministry publishes a month's statistics at the end of the following month.

## State on 2026-12-30

- **CEPiK statistics:** connected. The first snapshot covers January 2014 to October 2026.
- **Eurostat:** connected. Annual figures up to 2025 for most countries.
- **CEPiK API:** connected. Every endpoint answered `504` with `API-ERR-100001` on 2026-12-01; the scheduled run of 2026-12-04 collected November 2026 (112,891 passenger cars, 335 county names). When a run gets no answer, the job records the attempt, keeps the previous figures and the views that need it say so. The server negotiates TLS with a 1024-bit Diffie-Hellman key, which Node refuses by default; the job lowers the OpenSSL security level for that host only.

## Rules

- No source needs a key. A source that ever does is called only by a job, never by the browser.
- Each job sends `User-Agent: Fleetscope/1.0 (+https://github.com/dawidolko/Fleetscope-Platform-SvelteKit)`, throttles itself (dane.gov.pl 30/min, Eurostat 20/min, CEPiK API 60/min), retries twice and times out.
- The CEPiK API job keeps only counts. No record identifier leaves the job; `tests/data-shape.spec.mjs` fails if one does.
- Every screen names its source, the period the figures cover and the date of the last fetch.
- Nothing is estimated: a missing value is shown as a dash or as "no data", never filled in.
