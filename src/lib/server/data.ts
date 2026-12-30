/*
 * Build-time selectors over the data snapshots.
 *
 * Runs only on the server, that is while the site is prerendered: each page's
 * load function asks for its slice here, and only that slice is serialised
 * into the page. All figures come straight from the snapshots; this module
 * sums, divides and picks the latest period, and never fills a gap.
 */
import cepikStatsJson from '$data/cepik-stats.json';
import eurostatJson from '$data/eurostat.json';
import cepikApiJson from '$data/cepik-api.json';
import countiesGeo from '../../../static/geo/poland-counties.json';
import regionsGeo from '../../../static/geo/europe-regions.json';
import { JOINED_COUNTIES, countyKey } from '../../../scripts/fetch/lib/counties.mjs';
import type {
  ApiStatus,
  CepikApiSnapshot,
  CepikStatsSnapshot,
  County,
  EurostatSnapshot,
  ModelCount,
  YearSeries,
} from '$lib/types';

const stats = cepikStatsJson as unknown as CepikStatsSnapshot;
const eurostat = eurostatJson as unknown as EurostatSnapshot;
const cepikApi = cepikApiJson as unknown as CepikApiSnapshot;

export interface MonthPoint {
  month: string;
  value: number;
}

export function flatten(series: YearSeries): MonthPoint[] {
  const points: MonthPoint[] = [];
  for (const [year, values] of Object.entries(series)) {
    values.forEach((value, index) => {
      if (value === null) return;
      points.push({ month: `${year}-${String(index + 1).padStart(2, '0')}`, value });
    });
  }
  return points.sort((a, b) => a.month.localeCompare(b.month));
}

export function shiftMonth(month: string, by: number): string {
  const [year, number] = month.split('-').map(Number);
  const date = new Date(Date.UTC(year, number - 1 + by, 1));
  return `${date.getUTCFullYear()}-${String(date.getUTCMonth() + 1).padStart(2, '0')}`;
}

export function valueAt(series: YearSeries, month: string): number | null {
  const [year, number] = month.split('-');
  return series[year]?.[Number(number) - 1] ?? null;
}

export function sumWindow(series: YearSeries, end: string, months: number): number | null {
  let sum = 0;
  for (let i = 0; i < months; i += 1) {
    const value = valueAt(series, shiftMonth(end, -i));
    if (value === null) return null;
    sum += value;
  }
  return sum;
}

function ratio(part: number | null | undefined, whole: number | null | undefined): number | null {
  if (part === null || part === undefined || !whole) return null;
  return part / whole;
}

function latestKey(record: Record<string, unknown> | undefined): string | null {
  if (!record) return null;
  const keys = Object.keys(record).sort();
  return keys.at(-1) ?? null;
}

function sumSeries(list: YearSeries[]): YearSeries {
  const out: YearSeries = {};
  for (const series of list) {
    for (const [year, values] of Object.entries(series)) {
      out[year] ??= values.map(() => null);
      out[year] = out[year].map((current, index) =>
        values[index] === null ? current : (current ?? 0) + (values[index] as number),
      );
    }
  }
  return out;
}

export function apiStatus(): ApiStatus {
  return {
    status: cepikApi.meta.status === 'ok' ? 'ok' : 'unavailable',
    lastAttempt: cepikApi.meta.lastAttempt?.at ?? null,
    lastSuccess: cepikApi.meta.lastSuccess ?? null,
    months: Object.keys(cepikApi.months).sort(),
  };
}

export function sourceStamps() {
  return {
    cepik: { fetchedAt: stats.meta.fetchedAt, period: stats.meta.latestMonth },
    eurostat: {
      fetchedAt: eurostat.meta.fetchedAt,
      period: latestKey(eurostat.newByFuel.PL) ?? '',
    },
    api: apiStatus(),
  };
}

export function homeData() {
  const latest = stats.meta.latestMonth;
  const cars = stats.byType['passenger-car'];
  const all = sumSeries(Object.values(stats.byType));
  const yearAgo = shiftMonth(latest, -12);
  const ytdMonths = Number(latest.split('-')[1]);
  const evYear = latestKey(eurostat.newByFuel.PL) as string;
  const fresh = eurostat.newByFuel.PL[evYear];
  const euFresh = eurostat.newByFuel.EU27_2020?.[evYear];
  const densityYear = latestKey(eurostat.carsPerThousand.PL) as string;
  const fleetYear = latestKey(eurostat.stockByFuel.PL) as string;
  return {
    latestMonth: latest,
    cars: {
      latest: valueAt(cars, latest),
      yearAgo: valueAt(cars, yearAgo),
      ytd: sumWindow(cars, latest, ytdMonths),
      ytdPrevious: sumWindow(cars, yearAgo, ytdMonths),
    },
    allVehicles: valueAt(all, latest),
    trend: flatten(cars).slice(-25),
    ev: {
      year: evYear,
      total: fresh.TOTAL,
      bev: fresh.ELC ?? null,
      phev: (fresh.ELC_PET_PI ?? 0) + (fresh.ELC_DIE_PI ?? 0),
      euBevShare: euFresh ? ratio(euFresh.ELC, euFresh.TOTAL) : null,
      euPluginShare: euFresh
        ? ratio(
            (euFresh.ELC ?? 0) + (euFresh.ELC_PET_PI ?? 0) + (euFresh.ELC_DIE_PI ?? 0),
            euFresh.TOTAL,
          )
        : null,
    },
    density: {
      year: densityYear,
      pl: eurostat.carsPerThousand.PL[densityYear],
      eu: eurostat.carsPerThousand.EU27_2020?.[densityYear] ?? null,
    },
    fleet: {
      year: fleetYear,
      total: eurostat.stockByFuel.PL[fleetYear]?.TOTAL ?? null,
    },
    stamps: sourceStamps(),
  };
}

function regionPopulation(nuts: string[], year: string): number | null {
  let sum = 0;
  for (const code of nuts) {
    const value = eurostat.regions[code]?.population[year];
    if (value === undefined) return null;
    sum += value;
  }
  return sum;
}

function latestCommonYear(nuts: string[], field: 'cars' | 'population'): string | null {
  const sets = nuts.map((code) => Object.keys(eurostat.regions[code]?.[field] ?? {}));
  const common = sets.reduce((acc, keys) => acc.filter((key) => keys.includes(key)));
  return common.sort().at(-1) ?? null;
}

const joinedCities = new Set(Object.values(JOINED_COUNTIES));
const countyAreas = new Map(
  (countiesGeo as { features: { properties: { id: string; name: string } }[] }).features.map(
    ({ properties }) => [countyKey(properties.id.slice(0, 2), properties.name), properties],
  ),
);

function countiesOf(month: string): County[] {
  return cepikApi.months[month].counties
    .map((county) => {
      const area = countyAreas.get(countyKey(county.voivodeship, county.county));
      return {
        ...county,
        makes: county.makes.filter(([make]) => make !== '?').slice(0, 5),
        code: area?.id ?? countyKey(county.voivodeship, county.county),
        name: area?.name ?? county.county,
        joined: area !== undefined && joinedCities.has(area.id),
      };
    })
    .sort((a, b) => a.name.localeCompare(b.name, 'pl'));
}

export function mapData() {
  const latest = stats.meta.latestMonth;
  const voivodeships = stats.voivodeships.map((v) => {
    const series = stats.byVoivodeship[v.code];
    const last12 = sumWindow(series, latest, 12);
    const previous12 = sumWindow(series, shiftMonth(latest, -12), 12);
    const popYear = latestCommonYear(v.nuts, 'population');
    const population = popYear ? regionPopulation(v.nuts, popYear) : null;
    const carsYear = latestCommonYear(v.nuts, 'cars');
    let cars: number | null = null;
    let carsPopulation: number | null = null;
    if (carsYear) {
      cars = v.nuts.reduce((sum, code) => sum + (eurostat.regions[code].cars[carsYear] ?? 0), 0);
      carsPopulation = regionPopulation(v.nuts, carsYear);
    }
    return {
      code: v.code,
      name: v.name,
      latest: valueAt(series, latest),
      last12,
      previous12,
      change: last12 !== null && previous12 ? last12 / previous12 - 1 : null,
      population,
      populationYear: popYear,
      per1000: last12 !== null && population ? (last12 / population) * 1000 : null,
      cars,
      carsYear,
      carsPer1000: cars !== null && carsPopulation ? (cars / carsPopulation) * 1000 : null,
      trend: flatten(series).slice(-24),
    };
  });
  const api = apiStatus();
  const lastApiMonth = api.months.at(-1);
  return {
    latestMonth: latest,
    voivodeships,
    counties: lastApiMonth ? countiesOf(lastApiMonth) : [],
    countiesMonth: lastApiMonth ?? null,
    stamps: sourceStamps(),
  };
}

export function registrationsData() {
  return {
    latestMonth: stats.meta.latestMonth,
    types: Object.entries(stats.byType)
      .map(([id, years]) => ({ id, years }))
      .sort(
        (a, b) =>
          (sumWindow(b.years, stats.meta.latestMonth, 12) ?? 0) -
          (sumWindow(a.years, stats.meta.latestMonth, 12) ?? 0),
      ),
    voivodeships: stats.voivodeships.map((v) => ({
      code: v.code,
      name: v.name,
      years: stats.byVoivodeship[v.code],
    })),
    stamps: sourceStamps(),
  };
}

export interface ElectricYear {
  year: string;
  total: number | null;
  bev: number | null;
  phev: number | null;
  hev: number | null;
  fleet: number | null;
  fleetBev: number | null;
  fleetPhev: number | null;
}

function electricRegions() {
  const month = apiStatus().months.at(-1) ?? null;
  const counties = month ? cepikApi.months[month].counties : [];
  const rows = stats.voivodeships
    .map(({ code, name }) => {
      const own = counties.filter((county) => county.voivodeship === code);
      const total = own.reduce((sum, county) => sum + county.total, 0);
      const electric = own.reduce((sum, county) => sum + (county.fuel.electric ?? 0), 0);
      return { code, name, total, electric, share: total ? electric / total : null };
    })
    .filter((row): row is typeof row & { share: number } => row.share !== null)
    .sort((a, b) => b.share - a.share);
  return { month, rows };
}

export function electricData() {
  const countries = eurostat.countries
    .map((code) => {
      const fresh = eurostat.newByFuel[code] ?? {};
      const stock = eurostat.stockByFuel[code] ?? {};
      const years = [...new Set([...Object.keys(fresh), ...Object.keys(stock)])].sort();
      const rows: ElectricYear[] = years.map((year) => {
        const n = fresh[year] ?? {};
        const s = stock[year] ?? {};
        const plug = (a?: number, b?: number) =>
          a === undefined && b === undefined ? null : (a ?? 0) + (b ?? 0);
        return {
          year,
          total: n.TOTAL ?? null,
          bev: n.ELC ?? null,
          phev: plug(n.ELC_PET_PI, n.ELC_DIE_PI),
          hev: plug(n.ELC_PET_HYB, n.ELC_DIE_HYB),
          fleet: s.TOTAL ?? null,
          fleetBev: s.ELC ?? null,
          fleetPhev: plug(s.ELC_PET_PI, s.ELC_DIE_PI),
        };
      });
      return { code, years: rows };
    })
    .filter((country) => country.years.some((row) => row.total !== null));
  return { countries, regions: electricRegions(), stamps: sourceStamps() };
}

function shareOf(record: Record<string, number> | undefined, keys: string[]): number | null {
  if (!record?.TOTAL) return null;
  let part = 0;
  let found = false;
  for (const key of keys) {
    if (record[key] !== undefined) {
      part += record[key];
      found = true;
    }
  }
  return found ? part / record.TOTAL : null;
}

export function europeData() {
  const countries = eurostat.countries.map((code) => {
    const densityYear = latestKey(eurostat.carsPerThousand[code]);
    const fleetYear = latestKey(eurostat.stockByFuel[code]);
    const fleet = fleetYear ? eurostat.stockByFuel[code][fleetYear] : undefined;
    const ageYears = Object.keys(eurostat.stockByAge[code] ?? {})
      .filter((year) => eurostat.stockByAge[code][year].Y_GT20 !== undefined)
      .sort();
    const ageYear = ageYears.at(-1) ?? null;
    const age = ageYear ? eurostat.stockByAge[code][ageYear] : undefined;
    const newYear = latestKey(eurostat.newByFuel[code]);
    const fresh = newYear ? eurostat.newByFuel[code][newYear] : undefined;
    return {
      code,
      per1000: densityYear ? eurostat.carsPerThousand[code][densityYear] : null,
      per1000Year: densityYear,
      fleet: fleet?.TOTAL ?? null,
      fleetYear,
      bevShare: shareOf(fleet, ['ELC']),
      dieselShare: shareOf(fleet, ['DIE']),
      over20Share: shareOf(age, ['Y_GT20']),
      ageYear,
      newBevShare: shareOf(fresh, ['ELC']),
      newYear,
    };
  });
  const mapped = new Set(
    (regionsGeo as { features: { properties: { id: string } }[] }).features.map(
      (feature) => feature.properties.id,
    ),
  );
  const regions = Object.entries(eurostat.regions)
    .filter(([code]) => mapped.has(code))
    .map(([code, region]) => {
      const year = latestKey(region.perThousand);
      return {
        code,
        name: region.name,
        country: code.slice(0, 2),
        per1000: year ? region.perThousand[year] : null,
        year,
        cars: year ? (region.cars[year] ?? null) : null,
      };
    })
    .filter((region) => region.per1000 !== null);
  return { countries, regions, stamps: sourceStamps() };
}

export function myCarData() {
  const api = apiStatus();
  const merged = new Map<string, ModelCount>();
  for (const month of api.months) {
    for (const entry of cepikApi.months[month].models) {
      const key = `${entry.make}|${entry.model}|${entry.year}`;
      const current = merged.get(key) ?? { ...entry, total: 0, byVoivodeship: {} };
      current.total += entry.total;
      for (const [code, count] of Object.entries(entry.byVoivodeship)) {
        current.byVoivodeship[code] = (current.byVoivodeship[code] ?? 0) + count;
      }
      merged.set(key, current);
    }
  }
  return {
    models: [...merged.values()],
    months: api.months,
    voivodeships: stats.voivodeships.map(({ code, name }) => ({ code, name })),
    stamps: sourceStamps(),
  };
}

export function sourcesData() {
  return {
    cepik: stats.meta,
    eurostat: eurostat.meta,
    api: { ...cepikApi.meta, months: apiStatus().months },
    stamps: sourceStamps(),
  };
}
