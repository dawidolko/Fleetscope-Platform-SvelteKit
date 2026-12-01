/*
 * Fetch job: CEPiK monthly registration statistics.
 *
 * The Ministry of Digital Affairs publishes, from the CEPiK register, the
 * number of vehicles registered in Poland for the first time, month by month,
 * by voivodeship (dane.gov.pl dataset 487) and by vehicle type (dataset 440),
 * under CC BY 4.0. This job lists every yearly CSV through the dane.gov.pl
 * API, parses them and writes data/cepik-stats.json.
 *
 *   node scripts/fetch/cepik-stats.mjs
 */
import { getBytes, getJson, createThrottle } from './lib/http.mjs';
import { decodeText, parseMonthlyTable } from './lib/csv.mjs';
import { VOIVODESHIPS, findVoivodeship } from './lib/regions.mjs';
import { vehicleTypeId } from './lib/vehicle-types.mjs';
import { writeSnapshot } from './lib/snapshot.mjs';

const API = 'https://api.dane.gov.pl/1.4';
const DATASETS = {
  byVoivodeship: { id: 487, page: 'https://dane.gov.pl/pl/dataset/487' },
  byType: { id: 440, page: 'https://dane.gov.pl/pl/dataset/440' },
};
const throttle = createThrottle(30);

async function listCsvResources(datasetId) {
  await throttle();
  const listing = await getJson(`${API}/datasets/${datasetId}/resources?per_page=100`);
  const byYear = new Map();
  for (const resource of listing.data) {
    const { format, title, file_url: url, data_date: dataDate } = resource.attributes;
    if (format !== 'csv' || !url) continue;
    const year = Number(title.match(/(20\d\d)/)?.[1]);
    if (!year) continue;
    const known = byYear.get(year);
    if (!known || (dataDate ?? '') > (known.dataDate ?? '')) {
      byYear.set(year, { year, url, dataDate, title });
    }
  }
  return [...byYear.values()].sort((a, b) => a.year - b.year);
}

async function readYear(resource) {
  await throttle();
  const text = decodeText(await getBytes(resource.url));
  return parseMonthlyTable(text);
}

export async function fetchByVoivodeship() {
  const resources = await listCsvResources(DATASETS.byVoivodeship.id);
  const series = Object.fromEntries(VOIVODESHIPS.map((v) => [v.code, {}]));
  for (const resource of resources) {
    const { rows } = await readYear(resource);
    let matched = 0;
    for (const row of rows) {
      const voivodeship = findVoivodeship(row.label, row.code);
      if (!voivodeship) {
        console.warn(`[cepik-stats] ${resource.year}: skipped unknown row "${row.label}"`);
        continue;
      }
      series[voivodeship.code][resource.year] = row.values;
      matched += 1;
    }
    if (matched !== 16) throw new Error(`${resource.year}: matched ${matched} of 16 voivodeships.`);
    console.log(`[cepik-stats] voivodeships ${resource.year}: ok`);
  }
  return series;
}

export async function fetchByType() {
  const resources = await listCsvResources(DATASETS.byType.id);
  const series = {};
  for (const resource of resources) {
    const { rows } = await readYear(resource);
    for (const row of rows) {
      const id = vehicleTypeId(row.label);
      if (!id) {
        console.warn(`[cepik-stats] ${resource.year}: skipped unknown type "${row.label}"`);
        continue;
      }
      series[id] ??= {};
      const existing = series[id][resource.year];
      series[id][resource.year] = existing
        ? existing.map((value, month) =>
            value === null && row.values[month] === null
              ? null
              : (value ?? 0) + (row.values[month] ?? 0),
          )
        : row.values;
    }
    console.log(`[cepik-stats] types ${resource.year}: ok`);
  }
  if (!series['passenger-car']) throw new Error('No passenger car row found.');
  return series;
}

export function latestMonth(series) {
  let latest = null;
  for (const years of Object.values(series)) {
    for (const [year, values] of Object.entries(years)) {
      values.forEach((value, month) => {
        if (value === null) return;
        const key = `${year}-${String(month + 1).padStart(2, '0')}`;
        if (!latest || key > latest) latest = key;
      });
    }
  }
  return latest;
}

async function main() {
  const byVoivodeship = await fetchByVoivodeship();
  const byType = await fetchByType();
  writeSnapshot('cepik-stats', {
    meta: {
      source: 'CEPiK, Ministerstwo Cyfryzacji (dane.gov.pl)',
      license: 'CC BY 4.0',
      datasets: Object.values(DATASETS).map((dataset) => dataset.page),
      measure: 'Vehicles registered in Poland for the first time, per month',
      latestMonth: latestMonth(byType),
      fetchedAt: new Date().toISOString(),
    },
    voivodeships: VOIVODESHIPS.map(({ code, name, nuts }) => ({ code, name, nuts })),
    byVoivodeship,
    byType,
  });
}

if (import.meta.url === `file://${process.argv[1]}`) {
  main().catch((error) => {
    console.error(`[cepik-stats] failed: ${error.message}`);
    process.exit(1);
  });
}
