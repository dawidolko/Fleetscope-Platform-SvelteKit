/*
 * Reading and writing the JSON snapshots in data/.
 *
 * A snapshot is written only when its content changed (the fetch time aside),
 * so a scheduled run that finds nothing new leaves the working tree clean and
 * the workflow commits nothing.
 */
import { existsSync, readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

export const DATA_DIR = resolve(dirname(fileURLToPath(import.meta.url)), '../../../data');

export function snapshotPath(name) {
  return resolve(DATA_DIR, `${name}.json`);
}

export function readSnapshot(name) {
  const path = snapshotPath(name);
  if (!existsSync(path)) return null;
  return JSON.parse(readFileSync(path, 'utf8'));
}

function withoutVolatile(snapshot) {
  if (!snapshot) return null;
  const { meta = {}, ...rest } = snapshot;
  const { fetchedAt: _fetchedAt, ...stableMeta } = meta;
  return JSON.stringify({ meta: stableMeta, ...rest });
}

export function writeSnapshot(name, snapshot) {
  const previous = readSnapshot(name);
  if (previous && withoutVolatile(previous) === withoutVolatile(snapshot)) {
    console.log(`[${name}] no change since ${previous.meta?.fetchedAt ?? 'the last run'}`);
    return false;
  }
  mkdirSync(DATA_DIR, { recursive: true });
  writeFileSync(snapshotPath(name), `${JSON.stringify(snapshot, null, 1)}\n`);
  console.log(`[${name}] written to data/${name}.json`);
  return true;
}
