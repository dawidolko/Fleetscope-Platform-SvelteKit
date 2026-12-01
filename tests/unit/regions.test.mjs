/*
 * Tests of the voivodeship lookup and the vehicle type ids, which must match
 * every spelling the CEPiK files have used.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { VOIVODESHIPS, findVoivodeship } from '../../scripts/fetch/lib/regions.mjs';
import { vehicleTypeId } from '../../scripts/fetch/lib/vehicle-types.mjs';

test('has sixteen voivodeships with unique TERYT codes', () => {
  assert.equal(VOIVODESHIPS.length, 16);
  assert.equal(new Set(VOIVODESHIPS.map((v) => v.code)).size, 16);
});

test('matches names in any case and with the old misspelling', () => {
  assert.equal(findVoivodeship('ŁÓDZKIE').code, '10');
  assert.equal(findVoivodeship('Łódzkie').code, '10');
  assert.equal(findVoivodeship('Warmińskie-mazurskie').code, '28');
  assert.equal(findVoivodeship('WARMIŃSKO-MAZURSKIE').code, '28');
  assert.equal(findVoivodeship('POMORSKIE').code, '22');
  assert.equal(findVoivodeship('ZACHODNIOPOMORSKIE').code, '32');
  assert.equal(findVoivodeship('anything', '6').code, '06');
  assert.equal(findVoivodeship('POLSKA'), null);
});

test('maps vehicle type labels to stable ids', () => {
  assert.equal(vehicleTypeId('SAMOCHÓD OSOBOWY'), 'passenger-car');
  assert.equal(vehicleTypeId('PRZYCZ.CIĘŻAROWA ROLNICZA'), 'agricultural-trailer');
  assert.equal(vehicleTypeId('PRZYCZ.CIĘŻ.ROLNICZA'), 'agricultural-trailer');
  assert.equal(vehicleTypeId('CIĄGNIK ROLNICZY'), 'agricultural-tractor');
  assert.equal(vehicleTypeId('STATEK'), null);
});
