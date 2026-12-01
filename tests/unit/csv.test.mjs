/*
 * Tests of the CEPiK statistics CSV parser against the three file shapes the
 * ministry has published: pipe-separated Windows-1250 with a TERYT column,
 * semicolon-separated with spaces as thousand separators, and comma-separated
 * UTF-8 with the months not yet published left empty.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { decodeText, parseMonthlyTable } from '../../scripts/fetch/lib/csv.mjs';
import { findVoivodeship } from '../../scripts/fetch/lib/regions.mjs';
import { vehicleTypeId } from '../../scripts/fetch/lib/vehicle-types.mjs';

const read = (name) => decodeText(readFileSync(new URL(`../fixtures/${name}`, import.meta.url)));

test('pipe-separated Windows-1250 file with a TERYT column', () => {
  const { rows, publishedMonths } = parseMonthlyTable(read('voivodeships-2014-pipe-cp1250.csv'));
  assert.equal(publishedMonths, 12);
  assert.equal(rows[0].label, 'Dolnośląskie');
  assert.equal(rows[0].code, '02');
  assert.equal(rows[0].values[11], 7885);
  assert.equal(findVoivodeship(rows[1].label, rows[1].code).code, '28');
});

test('semicolon file with spaces in numbers and empty cells meaning zero', () => {
  const { rows } = parseMonthlyTable(read('types-2023-semicolon-cp1250.csv'));
  assert.equal(rows[0].values[7], 3243);
  assert.equal(vehicleTypeId(rows[0].label), 'agricultural-tractor');
  assert.deepEqual(rows[1].values, [0, 0, 0, 3, 0, 0, 0, 0, 0, 0, 2, 0]);
});

test('UTF-8 file with months not published yet', () => {
  const { rows, publishedMonths } = parseMonthlyTable(read('voivodeships-2026-comma-utf8.csv'));
  assert.equal(publishedMonths, 10);
  assert.equal(rows[1].values[9], 9499);
  assert.equal(rows[1].values[10], null);
  assert.equal(findVoivodeship(rows[1].label).code, '10');
});

test('every voivodeship name variant maps to its TERYT code', () => {
  assert.equal(findVoivodeship('WARMIŃSKO-MAZURSKIE').code, '28');
  assert.equal(findVoivodeship('Warmińskie-mazurskie').code, '28');
  assert.equal(findVoivodeship('ŚWIĘTOKRZYSKIE').code, '26');
  assert.equal(findVoivodeship('Pomorskie').code, '22');
  assert.equal(findVoivodeship('ZACHODNIOPOMORSKIE').code, '32');
  assert.equal(findVoivodeship('Nowhere'), null);
});

test('a non-numeric cell fails loudly instead of becoming a number', () => {
  const text = 'RODZAJ;1;2;3;4;5;6;7;8;9;10;11;12\nAUTOBUS;1;x;3;4;5;6;7;8;9;10;11;12\n';
  assert.throws(() => parseMonthlyTable(text), /Not a number/);
});
