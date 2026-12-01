/*
 * Tests of the JSON-stat reader used for Eurostat responses: the flat value
 * index must be unpacked into the right dimension codes, in any order.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { toRecords, nest } from '../../scripts/fetch/lib/jsonstat.mjs';

const dataset = {
  id: ['unit', 'geo', 'time'],
  size: [1, 2, 3],
  dimension: {
    unit: { category: { index: { NR: 0 } } },
    geo: { category: { index: { PL: 1, DE: 0 } } },
    time: { category: { index: { 2023: 0, 2024: 1, 2025: 2 } } },
  },
  value: { 0: 10, 2: 12, 3: 20, 5: 22 },
};

test('unpacks the flat index into dimension codes', () => {
  const records = toRecords(dataset);
  assert.deepEqual(
    records.find((r) => r.value === 20),
    {
      value: 20,
      unit: 'NR',
      geo: 'PL',
      time: '2023',
    },
  );
  assert.equal(records.length, 4);
});

test('nest() groups records and leaves missing values out', () => {
  const nested = nest(toRecords(dataset), ['geo', 'time']);
  assert.deepEqual(nested, { DE: { 2023: 10, 2025: 12 }, PL: { 2023: 20, 2025: 22 } });
});
