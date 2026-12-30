/*
 * Tests of the county map: the outlines carry one area per county name of the
 * CEPiK records, the joined counties lie in the voivodeship of their city,
 * and the GML reader keeps names, holes and the order of coordinates.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { JOINED_COUNTIES, countyKey, countyLabel } from '../../scripts/fetch/lib/counties.mjs';
import { VOIVODESHIPS } from '../../scripts/fetch/lib/regions.mjs';
import { countiesFromGml } from '../../.tools/scripts/lib/prg-gml.mjs';

const outlines = JSON.parse(
  readFileSync(new URL('../../static/geo/poland-counties.json', import.meta.url)),
).features;

test('joins 45 land counties with a city of the same voivodeship', () => {
  const pairs = Object.entries(JOINED_COUNTIES);
  assert.equal(pairs.length, 45);
  assert.equal(new Set(pairs.map(([, city]) => city)).size, 45);
  for (const [land, city] of pairs) {
    assert.match(land, /^\d{4}$/);
    assert.equal(land.slice(0, 2), city.slice(0, 2));
    assert.ok(Number(land.slice(2)) < 61 && Number(city.slice(2)) >= 61, `${land} ${city}`);
  }
});

test('the outlines have 335 areas, none of them a joined land county', () => {
  const ids = outlines.map((feature) => feature.properties.id);
  assert.equal(ids.length, 335);
  assert.equal(new Set(ids).size, 335);
  assert.ok(ids.every((id) => !(id in JOINED_COUNTIES)));
  assert.deepEqual(
    [...new Set(ids.map((id) => id.slice(0, 2)))].sort(),
    VOIVODESHIPS.map((v) => v.code),
  );
  for (const { geometry, properties } of outlines) {
    const [lon, lat] = geometry.coordinates.flat(Infinity);
    assert.ok(lon > 14 && lon < 24.2 && lat > 49 && lat < 55, properties.name);
  }
});

test('names from the records and from the register of borders meet', () => {
  assert.equal(countyLabel('powiat łódzki wschodni'), 'Łódzki wschodni');
  assert.equal(countyLabel('powiat Gdańsk'), 'Gdańsk');
  assert.equal(countyKey('24', 'BIERUŃSKO-LĘDZIŃSKI'), countyKey('24', 'Bieruńsko-lędziński'));
  assert.notEqual(countyKey('16', 'BRZESKI'), countyKey('12', 'BRZESKI'));
});

test('reads code, name, holes and longitude first from the GML', () => {
  const posList = (text) => `<gml:posList srsDimension="2">${text}</gml:posList>`;
  const [county] = countiesFromGml(
    `<ms:A02_Granice_powiatow><gml:Polygon gml:id="a"><gml:exterior>${posList('50 20 50 21 51 21 50 20')}</gml:exterior>` +
      `<gml:interior>${posList('50.1 20.5 50.2 20.6 50.1 20.6 50.1 20.5')}</gml:interior></gml:Polygon>` +
      '<ms:JPT_KOD_JE>1206</ms:JPT_KOD_JE><ms:JPT_NAZWA_>powiat krakowski</ms:JPT_NAZWA_></ms:A02_Granice_powiatow>',
  );
  assert.equal(county.code, '1206');
  assert.equal(county.name, 'powiat krakowski');
  assert.equal(county.polygons[0].length, 2);
  assert.deepEqual(county.polygons[0][0][1], [21, 50]);
});
