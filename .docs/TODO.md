# Fleetscope: TODO

Work list for any coding agent or person. Read `AGENTS.md`, the README, [architecture](architecture.md), [data sources](data-sources.md) and [roadmap](roadmap.md) first. Tick a task only after its check passes.

## State (2026-12-31)

Version 1.2.0, live at https://fleetscope.dawidolko.pl. CEPiK statistics, the CEPiK API, Eurostat and the county outlines of GUGiK are connected. The data job runs on the 3rd of each month; the API has delivered one month so far, November 2026.

Progress: 78% (7 of 9 tasks of this list are done, each counts as one).

## Who can take what

| Who                              | Open tasks | Start with                                        |
| -------------------------------- | ---------- | ------------------------------------------------- |
| An agent alone                   | 2          | County figures over several months.<br>npm audit. |
| An agent, then a person reads it | 0          | nothing                                           |
| Any person                       | 0          | nothing                                           |
| The owner                        | 0          | nothing                                           |
| The lawyer                       | 0          | nothing                                           |

## Open

- [ ] **County figures over several months.** The API holds one month; the job of January brings the second. Then show how a county changes over time. Who: agent.
- [ ] **npm audit.** On 2026-12-31 it reports high or critical advisories in `@sveltejs/kit` and js-yaml. The pages are static files, so no server code of the kit runs; `npm audit --omit=dev` is clean. Who: agent.

## Done

- [x] Hero with live data, source month and fetch date; stale label.
- [x] Keyboard-safe mobile menu, footer with back to top.
- [x] Strict CSP and referrer policy; layout suite.
- [x] Lighthouse 95+ in all four categories, mobile and desktop.
- [x] CEPiK API: the scheduled run of 2026-12-04 delivered November 2026; the county figures and Cars like mine are filled in.
- [x] County map with outlines from GUGiK PRG.
- [x] **Patronite** (2026-12-31): the owner decided that GitHub Sponsors and Buy Coffee are enough; the empty address is gone from `src/lib/config.ts`, with its texts and links.
