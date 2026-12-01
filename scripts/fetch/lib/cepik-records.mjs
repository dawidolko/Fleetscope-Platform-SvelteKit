/*
 * Aggregation of single-vehicle records from the CEPiK API.
 *
 * The API returns anonymised records (no VIN, no plate) for a voivodeship and
 * a date range. Only passenger cars are kept, and only counts leave this
 * module: per county the fuel mix, the leading makes, the production years and
 * the origin, plus make, model and year counts per voivodeship for the
 * "cars like mine" view. Production year and method are swapped in some API
 * records, so the year is read from whichever of the two holds one.
 */
export const PASSENGER_CAR = 'SAMOCHÓD OSOBOWY';

export function productionYear(attributes) {
  for (const field of ['rok-produkcji', 'sposob-produkcji']) {
    const value = String(attributes[field] ?? '').trim();
    if (/^(19|20)\d\d$/.test(value)) return Number(value);
  }
  return null;
}

export function fuelCategory(attributes) {
  const main = String(attributes['rodzaj-paliwa'] ?? '').toUpperCase();
  const alternatives = [
    attributes['rodzaj-pierwszego-paliwa-alternatywnego'],
    attributes['rodzaj-drugiego-paliwa-alternatywnego'],
  ].map((value) => String(value ?? '').toUpperCase());
  if (main.includes('ENERGIA ELEKTRYCZNA')) return 'electric';
  if (main.includes('WODÓR')) return 'hydrogen';
  if (alternatives.some((value) => value.includes('ENERGIA ELEKTRYCZNA'))) return 'hybrid';
  if (alternatives.some((value) => value.includes('GAZ')) || main.includes('GAZ')) return 'gas';
  if (main.includes('OLEJ NAPĘDOWY')) return 'diesel';
  if (main.includes('BENZYNA')) return 'petrol';
  return 'other';
}

export function originCategory(attributes) {
  const origin = String(attributes['pochodzenie-pojazdu'] ?? '').toUpperCase();
  if (origin.includes('NOWY')) return 'new';
  if (origin.includes('IMPORT')) return 'imported';
  if (origin.includes('UŻYW')) return 'used';
  return 'other';
}

function clean(value) {
  const text = String(value ?? '')
    .trim()
    .replace(/\s+/g, ' ');
  return text === '' || text === '---' ? null : text;
}

function increment(object, key, by = 1) {
  object[key] = (object[key] ?? 0) + by;
}

export function createAggregate() {
  return { total: 0, counties: {}, models: {} };
}

export function addRecord(aggregate, voivodeshipCode, attributes) {
  if (clean(attributes['rodzaj-pojazdu']) !== PASSENGER_CAR) return false;
  const county = clean(attributes['rejestracja-powiat']) ?? '?';
  const make = clean(attributes.marka) ?? '?';
  const model = clean(attributes.model) ?? '?';
  const year = productionYear(attributes);

  aggregate.total += 1;
  const key = `${voivodeshipCode}|${county}`;
  const entry = (aggregate.counties[key] ??= {
    voivodeship: voivodeshipCode,
    county,
    total: 0,
    fuel: {},
    origin: {},
    makes: {},
    yearSum: 0,
    yearCount: 0,
  });
  entry.total += 1;
  increment(entry.fuel, fuelCategory(attributes));
  increment(entry.origin, originCategory(attributes));
  increment(entry.makes, make);
  if (year) {
    entry.yearSum += year;
    entry.yearCount += 1;
  }
  const modelKey = `${make}|${model}|${year ?? '?'}`;
  aggregate.models[modelKey] ??= {};
  increment(aggregate.models[modelKey], voivodeshipCode);
  return true;
}

export function topEntries(counts, limit) {
  return Object.entries(counts)
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
    .slice(0, limit);
}

export function summarise(aggregate, { topMakes = 10, minModelCount = 3 } = {}) {
  const counties = Object.values(aggregate.counties)
    .map((entry) => ({
      voivodeship: entry.voivodeship,
      county: entry.county,
      total: entry.total,
      fuel: entry.fuel,
      origin: entry.origin,
      makes: topEntries(entry.makes, topMakes),
      meanYear: entry.yearCount ? Math.round((entry.yearSum / entry.yearCount) * 10) / 10 : null,
    }))
    .sort((a, b) => a.voivodeship.localeCompare(b.voivodeship) || a.county.localeCompare(b.county));
  const models = Object.entries(aggregate.models)
    .map(([key, byVoivodeship]) => {
      const [make, model, year] = key.split('|');
      const total = Object.values(byVoivodeship).reduce((sum, value) => sum + value, 0);
      return { make, model, year: year === '?' ? null : Number(year), total, byVoivodeship };
    })
    .filter((entry) => entry.total >= minModelCount && entry.make !== '?')
    .sort((a, b) => a.make.localeCompare(b.make) || a.model.localeCompare(b.model));
  return { total: aggregate.total, counties, models };
}
