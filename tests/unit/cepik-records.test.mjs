/*
 * Tests of the CEPiK API record aggregation. The records follow the field
 * names of api.cepik.gov.pl single-vehicle records, including the known swap
 * of production year and production method in some of them.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  addRecord,
  createAggregate,
  fuelCategory,
  productionYear,
  summarise,
} from '../../scripts/fetch/lib/cepik-records.mjs';
import { lastFullMonth, monthRange } from '../../scripts/fetch/cepik-api.mjs';

const car = (overrides) => ({
  marka: 'SKODA',
  model: 'OCTAVIA',
  'rodzaj-pojazdu': 'SAMOCHÓD OSOBOWY',
  'pochodzenie-pojazdu': 'NOWY ZAKUPIONY W KRAJU',
  'rok-produkcji': '2025',
  'sposob-produkcji': 'FABRYCZNY',
  'rodzaj-paliwa': 'BENZYNA',
  'rodzaj-pierwszego-paliwa-alternatywnego': null,
  'rejestracja-powiat': 'WROCŁAW',
  ...overrides,
});

test('reads the production year from either field', () => {
  assert.equal(productionYear(car({})), 2025);
  assert.equal(
    productionYear(car({ 'rok-produkcji': 'FABRYCZNY', 'sposob-produkcji': '2017' })),
    2017,
  );
  assert.equal(productionYear(car({ 'rok-produkcji': null, 'sposob-produkcji': null })), null);
});

test('sorts fuels into categories', () => {
  assert.equal(fuelCategory(car({ 'rodzaj-paliwa': 'ENERGIA ELEKTRYCZNA' })), 'electric');
  assert.equal(
    fuelCategory(car({ 'rodzaj-pierwszego-paliwa-alternatywnego': 'ENERGIA ELEKTRYCZNA' })),
    'hybrid',
  );
  assert.equal(fuelCategory(car({ 'rodzaj-paliwa': 'OLEJ NAPĘDOWY' })), 'diesel');
  assert.equal(
    fuelCategory(car({ 'rodzaj-pierwszego-paliwa-alternatywnego': 'GAZ PROPAN-BUTAN' })),
    'gas',
  );
});

test('keeps passenger cars only and counts per county and model', () => {
  const aggregate = createAggregate();
  addRecord(aggregate, '02', car({}));
  addRecord(
    aggregate,
    '02',
    car({ 'rodzaj-paliwa': 'ENERGIA ELEKTRYCZNA', marka: 'TESLA', model: 'MODEL Y' }),
  );
  addRecord(aggregate, '02', car({}));
  assert.equal(addRecord(aggregate, '02', car({ 'rodzaj-pojazdu': 'MOTOCYKL' })), false);
  const summary = summarise(aggregate, { minModelCount: 1 });
  assert.equal(summary.total, 3);
  assert.equal(summary.counties[0].county, 'WROCŁAW');
  assert.equal(summary.counties[0].fuel.electric, 1);
  assert.deepEqual(summary.counties[0].makes[0], ['SKODA', 2]);
  assert.equal(summary.counties[0].meanYear, 2025);
  assert.deepEqual(summary.models.find((m) => m.make === 'SKODA').byVoivodeship, { '02': 2 });
});

test('rare models are left out of the published counts', () => {
  const aggregate = createAggregate();
  addRecord(aggregate, '14', car({ marka: 'LANCIA', model: 'THEMA' }));
  assert.equal(summarise(aggregate).models.length, 0);
});

test('month helpers', () => {
  assert.equal(lastFullMonth(new Date('2026-12-01T10:00:00Z')), '2026-11');
  assert.equal(lastFullMonth(new Date('2027-01-15T10:00:00Z')), '2026-12');
  assert.deepEqual(monthRange('2024-02'), { from: '20240201', to: '20240229' });
});
