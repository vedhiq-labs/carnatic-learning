import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { buildSite } from '../../scripts/build-site.mjs';
import { listFiles } from './helpers.js';

let root;
let out;

const put = (rel, text = 'x') => {
  const p = join(root, rel);
  mkdirSync(dirname(p), { recursive: true });
  writeFileSync(p, text);
};

beforeEach(() => {
  root = mkdtempSync(join(tmpdir(), 'repo-'));
  out = join(root, '_site');
});
afterEach(() => rmSync(root, { recursive: true, force: true }));

describe('buildSite allowlist', () => {
  it('copies only allowlisted public paths', () => {
    put('index.html');
    put('modules.json');
    put('assets/css/site.css');
    put('modules/demo/index.html');
    put('docs/ARCHITECTURE.md');
    put('tests/unit/a.test.js');
    put('package.json');
    put('content-register.json');
    put('README.md');

    buildSite({ root, out });

    expect(listFiles(out)).toEqual([
      '.nojekyll',
      'assets/css/site.css',
      'index.html',
      'modules.json',
      'modules/demo/index.html',
    ]);
  });

  it('never deploys excluded content folders or hidden files, even when nested', () => {
    put('index.html');
    put('original-artifacts/Varnam Practice.html');
    put('private-content/notation.json');
    put('modules/varnam/original-artifacts/copy.html');
    put('modules/varnam/private-content/data.json');
    put('assets/.secret');
    put('modules/node_modules/x.js');

    buildSite({ root, out });

    expect(listFiles(out)).toEqual(['.nojekyll', 'index.html']);
  });

  it('replaces any previous build output', () => {
    put('index.html');
    mkdirSync(out, { recursive: true });
    writeFileSync(join(out, 'stale.html'), 'old');

    buildSite({ root, out });

    expect(listFiles(out)).not.toContain('stale.html');
  });
});
