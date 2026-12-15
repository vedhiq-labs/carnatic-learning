// Licence check for npm dependencies, with no extra tooling.
//
// Reads package-lock.json and fails when a package has a missing or
// disallowed licence. Every dependency is dev-only today, but strong copyleft
// licences are still rejected so they cannot slip into anything that ships.

import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

export const ALLOWED = new Set([
  'MIT',
  'MIT-0',
  'ISC',
  '0BSD',
  'BSD-2-Clause',
  'BSD-3-Clause',
  'Apache-2.0',
  'BlueOak-1.0.0',
  'CC0-1.0',
  'CC-BY-4.0',
  'Python-2.0',
  // Weak, file-level copyleft. Allowed for unmodified dev-only tools (lightningcss via Vitest).
  'MPL-2.0',
]);

/** Returns { counts, problems } for the packages in a package-lock.json object. */
export function checkLicenses(lock) {
  const counts = {};
  const problems = [];
  for (const [path, pkg] of Object.entries(lock.packages ?? {})) {
    if (!path) continue; // the root project itself
    const license = pkg.license ?? '(missing)';
    counts[license] = (counts[license] ?? 0) + 1;
    // Accept simple "A OR B" expressions when any option is allowed.
    const options = license.replace(/[()]/g, '').split(/\s+OR\s+/);
    if (!options.some((l) => ALLOWED.has(l.trim()))) problems.push(`${path}: ${license}`);
  }
  return { counts, problems };
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const root = resolve(fileURLToPath(new URL('..', import.meta.url)));
  const lock = JSON.parse(readFileSync(resolve(root, 'package-lock.json'), 'utf8'));
  const { counts, problems } = checkLicenses(lock);
  console.log('Dependency licences:', counts);
  if (problems.length) {
    console.error('Disallowed or missing licences:\n  ' + problems.join('\n  '));
    process.exit(1);
  }
  console.log('Licence check passed.');
}
