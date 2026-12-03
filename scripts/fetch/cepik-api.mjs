/*
 * Fetch job: single-vehicle records from the CEPiK API (api.cepik.gov.pl).
 *
 * For the last full month it pages through the cars registered in Poland for
 * the first time, voivodeship by voivodeship, and keeps only the counts made
 * by lib/cepik-records.mjs. The API allows 100 requests a minute but answers
 * 429 well below that on long runs, so this job stays at 30 and waits out a
 * 429 with up to five patient retries. It also answers a passing 404 under
 * load, so a 404 is asked for four more times after growing pauses; on a
 * later page a lasting 404 is taken as the end of that voivodeship's list.
 * When the API does not answer, the job keeps the previous figures, records
 * the failed attempt in data/cepik-api.json and exits cleanly, so the site
 * can say the source is not responding.
 *
 *   node scripts/fetch/cepik-api.mjs [YYYY-MM]
 */
import { getJsonLegacyTls as getJson, createThrottle, HttpError, sleep } from './lib/http.mjs';
import { VOIVODESHIPS } from './lib/regions.mjs';
import { createAggregate, addRecord, summarise } from './lib/cepik-records.mjs';
import { readSnapshot, writeSnapshot } from './lib/snapshot.mjs';

const API = 'https://api.cepik.gov.pl';
const PAGE_SIZE = 500;
const MAX_PAGES_PER_VOIVODESHIP = 400;
const throttle = createThrottle(30);

export function lastFullMonth(now = new Date()) {
  const date = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - 1, 1));
  return `${date.getUTCFullYear()}-${String(date.getUTCMonth() + 1).padStart(2, '0')}`;
}

export function monthRange(month) {
  const [year, number] = month.split('-').map(Number);
  const last = new Date(Date.UTC(year, number, 0)).getUTCDate();
  const compact = `${year}${String(number).padStart(2, '0')}`;
  return { from: `${compact}01`, to: `${compact}${String(last).padStart(2, '0')}` };
}

function pageUrl(voivodeship, range, page) {
  const query = new URLSearchParams({
    wojewodztwo: voivodeship,
    'data-od': range.from,
    'data-do': range.to,
    'typ-daty': '1',
    'tylko-zarejestrowane': 'true',
    'pokaz-wszystkie-pola': 'true',
    limit: String(PAGE_SIZE),
    page: String(page),
  });
  return `${API}/pojazdy?${query}`;
}

async function fetchPage(url, page) {
  for (let attempt = 0; ; attempt += 1) {
    await throttle();
    try {
      return await getJson(url, { timeoutMs: 90000, retries: 5 });
    } catch (error) {
      const missing = error instanceof HttpError && error.status === 404;
      if (!missing) throw error;
      if (attempt >= 4) {
        if (page > 1) return null;
        throw error;
      }
      await sleep(30000 * (attempt + 1));
    }
  }
}

async function fetchMonth(month) {
  const range = monthRange(month);
  const aggregate = createAggregate();
  for (const voivodeship of VOIVODESHIPS) {
    let page = 1;
    let records = 0;
    for (;;) {
      const json = await fetchPage(pageUrl(voivodeship.code, range, page), page);
      if (!json) break;
      const rows = Array.isArray(json.data) ? json.data : [];
      for (const row of rows) addRecord(aggregate, voivodeship.code, row.attributes ?? {});
      records += rows.length;
      if (rows.length < PAGE_SIZE || !json.links?.next || page >= MAX_PAGES_PER_VOIVODESHIP) break;
      page += 1;
    }
    console.log(`[cepik-api] ${month} ${voivodeship.name}: ${records} records`);
  }
  return summarise(aggregate);
}

async function main() {
  const month = process.argv[2] ?? lastFullMonth();
  if (!/^\d{4}-\d{2}$/.test(month)) throw new Error(`Not a month: ${month}`);
  const previous = readSnapshot('cepik-api');
  const attemptedAt = new Date().toISOString();
  const base = {
    meta: {
      source: 'CEPiK API, Ministerstwo Cyfryzacji (api.cepik.gov.pl)',
      license: 'Open government data, attribution required',
      measure: 'Passenger cars registered in Poland for the first time in the month',
      ...(previous?.meta ?? {}),
      lastAttempt: { month, at: attemptedAt.slice(0, 10) },
    },
    months: previous?.months ?? {},
  };

  try {
    await throttle();
    await getJson(`${API}/slowniki/wojewodztwa`, { timeoutMs: 90000, retries: 1 });
  } catch (error) {
    console.log(`[cepik-api] the API is not responding (${error.message}); previous figures kept.`);
    writeSnapshot('cepik-api', {
      ...base,
      meta: { ...base.meta, status: 'unavailable', fetchedAt: attemptedAt },
    });
    return;
  }

  let summary;
  try {
    summary = await fetchMonth(month);
  } catch (error) {
    console.log(
      `[cepik-api] the API stopped answering mid-run (${error.message}); previous figures kept.`,
    );
    writeSnapshot('cepik-api', {
      ...base,
      meta: { ...base.meta, status: 'unavailable', fetchedAt: attemptedAt },
    });
    return;
  }
  const months = { ...base.months, [month]: summary };
  const kept = Object.keys(months).sort().slice(-12);
  writeSnapshot('cepik-api', {
    ...base,
    meta: { ...base.meta, status: 'ok', lastSuccess: month, fetchedAt: attemptedAt },
    months: Object.fromEntries(kept.map((key) => [key, months[key]])),
  });
}

if (import.meta.url === `file://${process.argv[1]}`) {
  main().catch((error) => {
    console.error(`[cepik-api] failed: ${error.message}`);
    process.exit(1);
  });
}
