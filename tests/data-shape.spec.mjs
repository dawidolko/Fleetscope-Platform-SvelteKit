/*
 * Shape check of the committed data snapshots. It fails when a source changes
 * the shape of what it returns, before a broken snapshot reaches the site:
 * sixteen voivodeships with twelve months per year, passenger cars among the
 * vehicle types, Eurostat figures for Poland and the EU, plausible ranges, and
 * an outline on the county map for the counties the records name.
 *
 *   npm run test:data
 */
import { readFileSync } from 'node:fs';
import assert from 'node:assert/strict';
import { countyKey } from '../scripts/fetch/lib/counties.mjs';

const load = (name) => JSON.parse(readFileSync(new URL(`../data/${name}.json`, import.meta.url)));
const stats = load('cepik-stats');
const eurostat = load('eurostat');
const api = load('cepik-api');
let checks = 0;
const check = (fn, label) => {
  fn();
  checks += 1;
  if (process.env.VERBOSE) console.log(`ok ${label}`);
};

check(() => assert.match(stats.meta.latestMonth, /^\d{4}-\d{2}$/), 'latest month');
check(() => assert.equal(Object.keys(stats.byVoivodeship).length, 16), '16 voivodeships');
check(() => {
  for (const [code, years] of Object.entries(stats.byVoivodeship)) {
    assert.match(code, /^\d{2}$/);
    for (const [year, values] of Object.entries(years)) {
      assert.equal(values.length, 12, `${code} ${year}`);
      for (const v of values)
        assert.ok(v === null || (Number.isInteger(v) && v >= 0 && v < 200000));
    }
  }
}, 'voivodeship series');
check(() => {
  const cars = stats.byType['passenger-car'];
  assert.ok(cars, 'passenger cars present');
  const year = stats.meta.latestMonth.slice(0, 4);
  const month = Number(stats.meta.latestMonth.slice(5)) - 1;
  assert.ok(cars[year][month] > 30000 && cars[year][month] < 300000, 'monthly cars plausible');
}, 'passenger cars');
check(() => {
  const [year, month] = [
    stats.meta.latestMonth.slice(0, 4),
    Number(stats.meta.latestMonth.slice(5)) - 1,
  ];
  const byRegion = Object.values(stats.byVoivodeship).reduce(
    (s, y) => s + (y[year]?.[month] ?? 0),
    0,
  );
  const byType = Object.values(stats.byType).reduce((s, y) => s + (y[year]?.[month] ?? 0), 0);
  assert.equal(byRegion, byType, 'both datasets add up to the same total');
}, 'totals agree');
check(() => {
  for (const code of ['PL', 'EU27_2020', 'DE']) assert.ok(eurostat.carsPerThousand[code], code);
  const pl = eurostat.newByFuel.PL;
  const latest = Object.keys(pl).sort().at(-1);
  assert.ok(pl[latest].TOTAL > 100000 && pl[latest].ELC < pl[latest].TOTAL);
}, 'eurostat countries');
check(() => {
  assert.ok(Object.keys(eurostat.regions).length > 200);
  for (const code of ['PL21', 'PL91', 'PL92', 'DE11', 'FR10']) {
    assert.ok(Object.keys(eurostat.regions[code]?.perThousand ?? {}).length, code);
  }
}, 'eurostat regions');
check(() => {
  assert.ok(['ok', 'unavailable'].includes(api.meta.status));
  assert.equal(typeof api.months, 'object');
  if (api.meta.status === 'ok') assert.ok(Object.keys(api.months).length > 0);
}, 'cepik api status');
check(() => {
  const areas = new Set(
    JSON.parse(
      readFileSync(new URL('../static/geo/poland-counties.json', import.meta.url)),
    ).features.map(({ properties }) => countyKey(properties.id.slice(0, 2), properties.name)),
  );
  for (const [month, { counties }] of Object.entries(api.months)) {
    const placed = counties.filter((c) => areas.has(countyKey(c.voivodeship, c.county))).length;
    assert.ok(placed / counties.length > 0.98, `${month}: ${placed} of ${counties.length}`);
  }
}, 'counties have an outline');

console.log(`Data snapshots: ${checks} checks passed.`);
