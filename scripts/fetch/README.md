# scripts/fetch

One job per data source. Each job writes only into `data/`, sends a descriptive User-Agent, throttles itself and writes a snapshot only when its content changed.

```bash
npm run fetch:cepik-stats   # CEPiK statistics from dane.gov.pl
npm run fetch:eurostat      # Eurostat
npm run fetch:cepik-api     # CEPiK API, the last full month (or pass YYYY-MM)
npm run fetch:all
```

Shared code is in `lib/`: HTTP with retries and throttling, the CSV parser for every historic CEPiK file shape, the JSON-stat reader, the record aggregation and the voivodeship table.
