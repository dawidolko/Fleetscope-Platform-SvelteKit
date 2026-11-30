# Data sources

Checked on 2026-11-30. Each source is checked again before v1.0.0: the endpoint, the rate limits, the terms and the attribution text.

| Source | What it gives | Access | Terms |
| ------ | ------------- | ------ | ----- |
| CEPiK API (Ministry of Digital Affairs) | Vehicle registrations by region, make, model, fuel and year | Public, no key | Open government data, attribution required |
| Eurostat API | Passenger car stock and new registrations by fuel and country | Public, no key | Free reuse with attribution (Commission Decision 2011/833/EU) |

Refresh: monthly.

## Rules

- A source that needs a key is called only by a job, never by the browser.
- Each job stays well inside the source's free limits and caches what it can.
- Each screen shows the source's attribution and the time of the last update.
