/*
 * Builds static/geo/poland-counties.json from the State Register of Borders
 * (PRG) of the Head Office of Geodesy and Cartography (GUGiK).
 *
 *   npm run geo:counties
 *
 * Downloads every county from the public WFS (no key, no fee), joins the
 * counties that share one name in the CEPiK records (scripts/fetch/lib/
 * counties.mjs), simplifies the lines with mapshaper (run through npx, so it
 * is not a project dependency) and writes the TERYT code and the name of each
 * area. The output is committed; run this again only when a county changes.
 */
import { execFileSync } from 'node:child_process';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { request } from '../../scripts/fetch/lib/http.mjs';
import { JOINED_COUNTIES, countyLabel } from '../../scripts/fetch/lib/counties.mjs';
import { countiesFromGml } from './lib/prg-gml.mjs';

const WFS =
  'https://mapy.geoportal.gov.pl/wss/service/PZGIK/PRG/WFS/AdministrativeBoundaries' +
  '?service=WFS&version=2.0.0&request=GetFeature' +
  '&typeNames=ms:A02_Granice_powiatow&srsName=EPSG:4326';
const OUT = resolve('static/geo/poland-counties.json');
const EXPECTED = 380;
const work = mkdtempSync(join(tmpdir(), 'fleetscope-counties-'));

try {
  const response = await request(WFS, { timeoutMs: 600000 });
  const counties = countiesFromGml(await response.text());
  if (counties.length !== EXPECTED) {
    throw new Error(`Expected ${EXPECTED} counties, got ${counties.length}`);
  }
  const names = Object.fromEntries(counties.map((c) => [c.code, countyLabel(c.name)]));
  const input = join(work, 'counties.geojson');
  writeFileSync(
    input,
    JSON.stringify({
      type: 'FeatureCollection',
      features: counties.map((c) => ({
        type: 'Feature',
        properties: { id: JOINED_COUNTIES[c.code] ?? c.code },
        geometry: { type: 'MultiPolygon', coordinates: c.polygons },
      })),
    }),
  );
  execFileSync(
    'npx',
    [
      '--yes',
      'mapshaper@0.8.16',
      '-i',
      input,
      'snap',
      '-dissolve',
      'id',
      '-simplify',
      '0.45%',
      'keep-shapes',
      '-each',
      `name = (${JSON.stringify(names)})[id]`,
      '-sort',
      'id',
      '-o',
      'format=geojson',
      'precision=0.001',
      OUT,
    ],
    { stdio: 'inherit' },
  );
  console.log('Outlines written to static/geo/poland-counties.json.');
} finally {
  rmSync(work, { recursive: true, force: true });
}
