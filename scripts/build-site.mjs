// Assembles the public website into _site/ from an explicit allowlist.
//
// Only paths listed in PUBLIC_PATHS are deployed. Everything else (docs, tests,
// tooling, and any content excluded by docs/CONTENT-REGISTER.md) never reaches
// GitHub Pages, even if it is present in the working tree.

import { cpSync, existsSync, mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { basename, dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

export const PUBLIC_PATHS = ['index.html', 'modules.json', 'assets', 'modules', 'styleguide'];

// Never deploy these, even if they appear inside an allowlisted folder.
export const BLOCKED_NAMES = ['original-artifacts', 'private-content', 'node_modules'];

const isBlocked = (src) => {
  const name = basename(src);
  return name.startsWith('.') || BLOCKED_NAMES.includes(name);
};

export function buildSite({ root, out }) {
  rmSync(out, { recursive: true, force: true });
  mkdirSync(out, { recursive: true });
  const copied = [];
  for (const entry of PUBLIC_PATHS) {
    const src = join(root, entry);
    if (!existsSync(src)) continue;
    cpSync(src, join(out, entry), { recursive: true, filter: (p) => !isBlocked(p) });
    copied.push(entry);
  }
  // GitHub Pages: serve files as-is, without Jekyll processing.
  writeFileSync(join(out, '.nojekyll'), '');
  return copied;
}

const here = dirname(fileURLToPath(import.meta.url));
if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const root = resolve(here, '..');
  const copied = buildSite({ root, out: join(root, '_site') });
  console.log(`Built _site/ from: ${copied.join(', ')}`);
}
