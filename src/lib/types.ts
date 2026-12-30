/*
 * Shapes of the committed data snapshots and of the slices the pages receive.
 * The snapshots are written by scripts/fetch/; the slices are cut from them at
 * build time in $lib/server/data.ts, so a page only carries what it shows.
 */
export type MonthValues = (number | null)[];
export type YearSeries = Record<string, MonthValues>;

export interface CepikStatsSnapshot {
  meta: {
    source: string;
    license: string;
    datasets: string[];
    latestMonth: string;
    fetchedAt: string;
  };
  voivodeships: { code: string; name: string; nuts: string[] }[];
  byVoivodeship: Record<string, YearSeries>;
  byType: Record<string, YearSeries>;
}

export interface EurostatSnapshot {
  meta: {
    source: string;
    license: string;
    datasets: string[];
    updated: Record<string, string>;
    fetchedAt: string;
  };
  countries: string[];
  carsPerThousand: Record<string, Record<string, number>>;
  stockByFuel: Record<string, Record<string, Record<string, number>>>;
  newByFuel: Record<string, Record<string, Record<string, number>>>;
  stockByAge: Record<string, Record<string, Record<string, number>>>;
  regions: Record<
    string,
    {
      name: string;
      cars: Record<string, number>;
      perThousand: Record<string, number>;
      population: Record<string, number>;
    }
  >;
}

export interface CountySummary {
  voivodeship: string;
  county: string;
  total: number;
  fuel: Record<string, number>;
  origin: Record<string, number>;
  makes: [string, number][];
  meanYear: number | null;
}

export interface County extends CountySummary {
  code: string;
  name: string;
  joined: boolean;
}

export interface ModelCount {
  make: string;
  model: string;
  year: number | null;
  total: number;
  byVoivodeship: Record<string, number>;
}

export interface CepikApiSnapshot {
  meta: {
    source: string;
    license: string;
    status?: 'ok' | 'unavailable';
    lastAttempt?: { month: string; at: string };
    lastSuccess?: string;
    fetchedAt?: string;
  };
  months: Record<string, { total: number; counties: CountySummary[]; models: ModelCount[] }>;
}

export interface ApiStatus {
  status: 'ok' | 'unavailable';
  lastAttempt: string | null;
  lastSuccess: string | null;
  months: string[];
}

export interface SourceStamp {
  fetchedAt: string;
  period: string;
}
