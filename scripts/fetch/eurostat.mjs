/*
 * Fetch job: Eurostat road vehicle statistics.
 *
 * Reads, for the EU and EFTA countries and since 2013: passenger cars per
 * thousand inhabitants, the car fleet and new cars by type of motor energy,
 * the fleet by age band, and the car fleet of every NUTS 2 region with the
 * regional population. Writes data/eurostat.json. No key is needed; reuse is
 * free with attribution (Commission Decision 2011/833/EU).
 *
 *   node scripts/fetch/eurostat.mjs
 */
import { getJson, createThrottle } from './lib/http.mjs';
import { toRecords, labels, nest } from './lib/jsonstat.mjs';
import { writeSnapshot } from './lib/snapshot.mjs';

const API = 'https://ec.europa.eu/eurostat/api/dissemination/statistics/1.0/data';
const SINCE = 2013;
export const COUNTRIES = [
  'EU27_2020',
  'AT',
  'BE',
  'BG',
  'CY',
  'CZ',
  'DE',
  'DK',
  'EE',
  'EL',
  'ES',
  'FI',
  'FR',
  'HR',
  'HU',
  'IE',
  'IT',
  'LT',
  'LU',
  'LV',
  'MT',
  'NL',
  'PL',
  'PT',
  'RO',
  'SE',
  'SI',
  'SK',
  'CH',
  'IS',
  'LI',
  'NO',
];
const FUELS = [
  'TOTAL',
  'PET_X_HYB',
  'DIE_X_HYB',
  'ELC_PET_HYB',
  'ELC_DIE_HYB',
  'ELC_PET_PI',
  'ELC_DIE_PI',
  'ELC',
  'LPG',
  'GAS',
  'HYD_FCELL',
  'OTH',
  'PET',
  'DIE',
];
const throttle = createThrottle(20);

async function dataset(code, params) {
  const query = new URLSearchParams({ sinceTimePeriod: String(SINCE), ...params.single });
  for (const [key, values] of Object.entries(params.multi ?? {})) {
    for (const value of values) query.append(key, value);
  }
  await throttle();
  const json = await getJson(`${API}/${code}?${query}`, { timeoutMs: 120000 });
  if (json.error) throw new Error(`${code}: ${JSON.stringify(json.error)}`);
  return json;
}

function countriesOnly(records) {
  return records.filter((record) => COUNTRIES.includes(record.geo));
}

function isRegion(code) {
  return /^[A-Z]{2}[0-9A-Z]{2}$/.test(code) && !code.endsWith('ZZ');
}

export async function fetchAll() {
  const carhab = await dataset('road_eqs_carhab', { multi: { geo: COUNTRIES } });
  const stock = await dataset('road_eqs_carpda', {
    single: { leg_form: 'TOTAL' },
    multi: { geo: COUNTRIES, mot_nrg: FUELS },
  });
  const fresh = await dataset('road_eqr_carpda', { multi: { geo: COUNTRIES, mot_nrg: FUELS } });
  const age = await dataset('road_eqs_carage', { multi: { geo: COUNTRIES } });
  const regional = await dataset('tran_r_vehst', { single: { vehicle: 'CAR' } });
  const population = await dataset('demo_r_d2jan', {
    single: { sex: 'T', age: 'TOTAL', unit: 'NR' },
  });

  const regionRecords = toRecords(regional).filter((record) => isRegion(record.geo));
  const regionNames = labels(regional, 'geo');
  const regionCodes = [...new Set(regionRecords.map((record) => record.geo))].sort();
  const populationRecords = toRecords(population).filter(
    (record) => isRegion(record.geo) && regionCodes.includes(record.geo),
  );
  const populationByRegion = nest(populationRecords, ['geo', 'time']);
  const carsByRegion = nest(
    regionRecords.filter((record) => record.unit === 'NR'),
    ['geo', 'time'],
  );
  const perThousandByRegion = nest(
    regionRecords.filter((record) => record.unit === 'P_THAB'),
    ['geo', 'time'],
  );

  const regions = Object.fromEntries(
    regionCodes.map((code) => [
      code,
      {
        name: regionNames[code] ?? code,
        cars: carsByRegion[code] ?? {},
        perThousand: perThousandByRegion[code] ?? {},
        population: populationByRegion[code] ?? {},
      },
    ]),
  );

  const result = {
    carsPerThousand: nest(countriesOnly(toRecords(carhab)), ['geo', 'time']),
    stockByFuel: nest(countriesOnly(toRecords(stock)), ['geo', 'time', 'mot_nrg']),
    newByFuel: nest(countriesOnly(toRecords(fresh)), ['geo', 'time', 'mot_nrg']),
    stockByAge: nest(countriesOnly(toRecords(age)), ['geo', 'time', 'age']),
    regions,
    updated: {
      carsPerThousand: carhab.updated,
      stockByFuel: stock.updated,
      newByFuel: fresh.updated,
      stockByAge: age.updated,
      regions: regional.updated,
      population: population.updated,
    },
  };
  if (!result.carsPerThousand.PL || !result.newByFuel.PL || regionCodes.length < 100) {
    throw new Error('Eurostat returned less data than expected; the shape may have changed.');
  }
  return result;
}

async function main() {
  const { updated, ...data } = await fetchAll();
  writeSnapshot('eurostat', {
    meta: {
      source: 'Eurostat',
      license: 'Free reuse with attribution (Commission Decision 2011/833/EU)',
      datasets: [
        'road_eqs_carhab',
        'road_eqs_carpda',
        'road_eqr_carpda',
        'road_eqs_carage',
        'tran_r_vehst',
        'demo_r_d2jan',
      ],
      updated,
      fetchedAt: new Date().toISOString(),
    },
    countries: COUNTRIES,
    ...data,
  });
}

if (import.meta.url === `file://${process.argv[1]}`) {
  main().catch((error) => {
    console.error(`[eurostat] failed: ${error.message}`);
    process.exit(1);
  });
}
