// SPDX-License-Identifier: AGPL-3.0-or-later
//
// Checks the locales against en.json, the source of truth. Fails when a locale has keys en.json
// lacks, or misses keys en.json has; reports which.
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

const dir = join(import.meta.dirname, '..', 'src', 'i18n', 'locales');
const reference = 'en.json';

function keys(value, prefix = '') {
  if (value === null || typeof value !== 'object' || Array.isArray(value)) return [prefix];
  return Object.entries(value).flatMap(([key, child]) =>
    keys(child, prefix ? `${prefix}.${key}` : key),
  );
}

// Plural forms differ by language (Spanish has `_many`, English does not): compare the base keys.
const PLURAL = /_(zero|one|two|few|many|other)$/;
const load = (file) =>
  new Set(
    keys(JSON.parse(readFileSync(join(dir, file), 'utf8'))).map((k) => k.replace(PLURAL, '')),
  );
const expected = load(reference);
let failed = false;

for (const file of readdirSync(dir).filter((f) => f.endsWith('.json') && f !== reference)) {
  const actual = load(file);
  const extra = [...actual].filter((k) => !expected.has(k));
  const missing = [...expected].filter((k) => !actual.has(k));
  for (const key of extra) console.error(`${file}: key not in ${reference}: ${key}`);
  for (const key of missing) console.error(`${file}: missing key: ${key}`);
  if (extra.length || missing.length) failed = true;
  else console.log(`${file}: ${actual.size} keys, same as ${reference}.`);
}

process.exit(failed ? 1 : 0);
