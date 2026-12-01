/*
 * Builds the map outlines in static/geo/ from Eurostat GISCO.
 *
 *   npm run geo:build
 *
 * Downloads the NUTS 2024 boundaries (level 0 for countries, level 2 for
 * regions), keeps the EU and EFTA countries, clips the overseas territories,
 * simplifies the lines with mapshaper (run through npx, so it is not a project
 * dependency) and joins the two Mazowieckie NUTS 2 regions into one
 * voivodeship. The output is committed; run this again only when the NUTS
 * version changes. Boundaries: © EuroGeographics for the administrative
 * boundaries.
 */
import { execFileSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, writeFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { USER_AGENT } from '../../scripts/fetch/lib/http.mjs';
import { VOIVODESHIPS } from '../../scripts/fetch/lib/regions.mjs';
import { COUNTRIES } from '../../scripts/fetch/eurostat.mjs';

const GISCO = 'https://gisco-services.ec.europa.eu/distribution/v2/nuts/geojson';
const OUT = resolve('static/geo');
const BBOX = '-25,34,45,72';
const work = mkdtempSync(join(tmpdir(), 'fleetscope-geo-'));

async function download(name) {
  const response = await fetch(`${GISCO}/${name}.geojson`, {
    headers: { 'User-Agent': USER_AGENT },
  });
  if (!response.ok) throw new Error(`${response.status} for ${name}`);
  const path = join(work, `${name}.geojson`);
  writeFileSync(path, Buffer.from(await response.arrayBuffer()));
  return path;
}

function mapshaper(args) {
  execFileSync('npx', ['--yes', 'mapshaper@0.8.16', ...args], { stdio: 'inherit' });
}

const countryList = COUNTRIES.filter((code) => code.length === 2)
  .map((code) => `'${code}'`)
  .join(',');
const teryt = Object.fromEntries(VOIVODESHIPS.flatMap((v) => v.nuts.map((nuts) => [nuts, v.code])));
const names = Object.fromEntries(VOIVODESHIPS.map((v) => [v.code, v.name]));

try {
  mkdirSync(OUT, { recursive: true });
  const level0 = await download('NUTS_RG_20M_2024_4326_LEVL_0');
  const level2 = await download('NUTS_RG_20M_2024_4326_LEVL_2');
  const level2fine = await download('NUTS_RG_10M_2024_4326_LEVL_2');

  mapshaper([
    '-i',
    level0,
    '-filter',
    `[${countryList}].indexOf(CNTR_CODE) > -1`,
    '-clip',
    `bbox=${BBOX}`,
    '-simplify',
    '35%',
    'keep-shapes',
    '-filter-fields',
    'NUTS_ID,NAME_LATN',
    '-rename-fields',
    'id=NUTS_ID,name=NAME_LATN',
    '-o',
    'format=geojson',
    'precision=0.001',
    join(OUT, 'europe-countries.json'),
  ]);
  mapshaper([
    '-i',
    level2,
    '-filter',
    `[${countryList}].indexOf(CNTR_CODE) > -1`,
    '-clip',
    `bbox=${BBOX}`,
    '-simplify',
    '35%',
    'keep-shapes',
    '-filter-fields',
    'NUTS_ID,NUTS_NAME',
    '-rename-fields',
    'id=NUTS_ID,name=NUTS_NAME',
    '-o',
    'format=geojson',
    'precision=0.001',
    join(OUT, 'europe-regions.json'),
  ]);
  mapshaper([
    '-i',
    level2fine,
    '-filter',
    "CNTR_CODE === 'PL'",
    '-each',
    `id = (${JSON.stringify(teryt)})[NUTS_ID]`,
    '-dissolve',
    'id',
    '-each',
    `name = (${JSON.stringify(names)})[id]`,
    '-simplify',
    '50%',
    'keep-shapes',
    '-o',
    'format=geojson',
    'precision=0.001',
    join(OUT, 'poland-voivodeships.json'),
  ]);
  console.log('Outlines written to static/geo/.');
} finally {
  rmSync(work, { recursive: true, force: true });
}
