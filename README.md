# Fleetscope

> 🚗 **What the roads really drive**

Fleetscope turns official vehicle registration data into answers people actually ask: which makes dominate my county, how fast are electric cars growing here, how old are the cars around me, and how many cars like mine are registered nearby. It starts with Poland's central vehicle register (CEPiK) and adds the European picture from Eurostat, so a Polish county can be read next to a German state or a French region.

![Status](https://img.shields.io/badge/status-planning-orange) ![Version](https://img.shields.io/badge/version-0.1.0-blue) ![SvelteKit 2](https://img.shields.io/badge/SvelteKit_2-2f3b52) ![MapLibre GL](https://img.shields.io/badge/MapLibre_GL-2f3b52) ![License](https://img.shields.io/badge/License-MIT-green)

**Status:** planning. This release (v0.1.0) holds the plan, the structure and the data sources; the application is built in the next releases. Planned address: [fleetscope.dawidolko.pl](https://fleetscope.dawidolko.pl).

---

## 🎯 Planned Features

- **County map** with the leading makes, fuel types and fleet age for every Polish county and voivodeship
- **"Cars like mine"**: pick make, model and year and see how many are registered in your area and how that changed
- **The electric curve**: new registrations of BEV and PHEV cars month by month, per region, with the share of the whole fleet
- **Europe side by side**: passenger cars per 1,000 people, fuel mix and fleet age across EU countries
- **Shareable views**: every filter lives in the URL, so a view can be linked and embedded

## 🌍 Poland First, Then Everywhere

Poland is read at county level from CEPiK. Every EU country is read at national and regional level from Eurostat, and the same screens work for both, so the site is useful outside Poland from day one.

## 📡 Data Sources

| Source | What it gives | Access | Terms |
| ------ | ------------- | ------ | ----- |
| CEPiK API (Ministry of Digital Affairs) | Vehicle registrations by region, make, model, fuel and year | Public, no key | Open government data, attribution required |
| Eurostat API | Passenger car stock and new registrations by fuel and country | Public, no key | Free reuse with attribution (Commission Decision 2011/833/EU) |

Data refresh: **monthly**. Every screen names its source and the time of the last update. The terms of each source are checked again before launch.

## 🏗️ Architecture

A monthly job pulls the registration statistics, aggregates them per region and writes compact JSON snapshots into `data/`. The site is prerendered from those snapshots, so the pages load without calling any API.

## 🛠️ Technology Stack

| Area | Choice |
| ---- | ------ |
| Framework | SvelteKit 2 with the static adapter, Svelte 5, TypeScript |
| Map | MapLibre GL with county and NUTS 2 boundaries |
| Charts | Apache ECharts |
| Data jobs | Node 24 scripts, scheduled GitHub Actions |
| Hosting | GitHub Pages |

## 🎨 Design

A dark instrument-cluster look: gauges, a speedometer-style dial for the EV share, amber and white numerals on graphite.

## 📁 Project Structure

```
Fleetscope-Platform-SvelteKit/
├── .docs/                 Architecture, data sources and roadmap notes
├── .github/FUNDING.yml    GitHub Sponsors button
├── data/                  Snapshots written by the fetch jobs (JSON), committed
├── docs/readme/           Banner and screenshots for this README
├── lang/                  pl.json and en.json, every visible string
├── public/                Static files served as they are
├── scripts/fetch/         One job per data source, run on a schedule
├── src/                   The application
├── .env.example           Names of the keys the jobs need (values never in git)
├── AGENTS.md              Rules for coding agents working in this repository
├── CHANGELOG.md
├── CNAME                  fleetscope.dawidolko.pl
└── LICENSE
```

## 🗺️ Roadmap

- [x] **v0.1.0**: plan, data sources, structure
- [ ] **v0.2.0**: data jobs and the first snapshots in `data/`
- [ ] **v0.3.0**: the main screens in Polish and English
- [ ] **v0.4.0**: accessibility pass, tests, SEO
- [ ] **v1.0.0**: public launch at [fleetscope.dawidolko.pl](https://fleetscope.dawidolko.pl)

## 🔗 Related Projects

- **[Revline](https://revline.dawidolko.pl)**: motoring news and recalls
- **[Voltfare](https://voltfare.dawidolko.pl)**: EV charging prices

## 💖 Support

Fleetscope will be free, without ads and without tracking. If you want to help keep it running, you can support the work through [GitHub Sponsors](https://github.com/sponsors/dawidolko).

## 📄 License

MIT, see [LICENSE](LICENSE). The data belongs to its sources and is used under their terms listed above.

## 👨‍💻 Author

**Dawid Olko**: [dawidolko.pl](https://dawidolko.pl) · [GitHub](https://github.com/dawidolko)
