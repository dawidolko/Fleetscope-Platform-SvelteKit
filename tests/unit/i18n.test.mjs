/*
 * Tests of the language files: Polish and English carry the same keys, the
 * same {placeholders} in each string, and every key the source code asks for
 * by name exists.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';

const pl = JSON.parse(readFileSync(new URL('../../lang/pl.json', import.meta.url)));
const en = JSON.parse(readFileSync(new URL('../../lang/en.json', import.meta.url)));

test('both languages have the same keys', () => {
  assert.deepEqual(Object.keys(pl).sort(), Object.keys(en).sort());
});

test('placeholders match between languages', () => {
  const holes = (s) => (s.match(/\{\w+\}/g) ?? []).sort().join();
  for (const key of Object.keys(pl)) {
    assert.equal(holes(pl[key]), holes(en[key]), key);
  }
});

test('no string is empty', () => {
  for (const [key, value] of [...Object.entries(pl), ...Object.entries(en)]) {
    assert.ok(value.trim().length > 0, key);
  }
});

function files(dir) {
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    return statSync(path).isDirectory() ? files(path) : [path];
  });
}

test('every literal key used in the source exists', () => {
  const src = new URL('../../src', import.meta.url).pathname;
  const missing = [];
  for (const file of files(src).filter((f) => /\.(svelte|ts)$/.test(f))) {
    const text = readFileSync(file, 'utf8');
    for (const match of text.matchAll(/\bt\(\s*'([a-z0-9]+\.[A-Za-z0-9.-]+)'/g)) {
      if (!(match[1] in en)) missing.push(`${file}: ${match[1]}`);
    }
  }
  assert.deepEqual(missing, []);
});
