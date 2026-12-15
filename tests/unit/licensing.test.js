import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { checkLicenses } from '../../scripts/check-licenses.mjs';
import { ROOT } from './helpers.js';

const read = (f) => readFileSync(join(ROOT, f), 'utf8');
const pkg = JSON.parse(read('package.json'));
const register = JSON.parse(read('content-register.json'));

describe('application code is proprietary', () => {
  const license = read('LICENSE');

  it('LICENSE reserves all rights for VedhIQ Labs', () => {
    expect(license).toMatch(/Copyright \(c\) \d{4} VedhIQ Labs\. All rights reserved\./);
    expect(license).toMatch(/No licence is granted/);
  });

  it('LICENSE does not grant an open-source licence', () => {
    expect(license).not.toMatch(/Permission is hereby granted, free of charge/i); // MIT
    expect(license).not.toMatch(/Apache License|GNU (General|Lesser|Affero)/i);
  });

  it('package.json is marked UNLICENSED and private', () => {
    expect(pkg.license).toBe('UNLICENSED');
    expect(pkg.private).toBe(true);
  });

  it('code entries in the register are owned by VedhIQ Labs under the proprietary licence', () => {
    const code = register.entries.filter((e) => e.domain === 'application-code');
    expect(code.length).toBeGreaterThan(0);
    for (const e of code) {
      expect(e.rightsHolder, e.id).toBe('VedhIQ Labs');
      expect(e.license, e.id).toMatch(/^Proprietary/);
    }
  });
});

describe('code and content ownership are recorded separately', () => {
  it.each(register.entries)('$id has a known ownership domain', (e) => {
    expect(Object.keys(register.domains)).toContain(e.domain);
  });
});

describe('third-party notices', () => {
  const notices = read('THIRD-PARTY-NOTICES.md');

  it.each(Object.entries(pkg.devDependencies))('lists %s %s', (name, version) => {
    const row = notices.split('\n').find((l) => l.startsWith(`| ${name} `));
    expect(row, `${name} missing from THIRD-PARTY-NOTICES.md`).toBeTruthy();
    expect(row).toContain(version);
  });

  it('lists every cleared third-party asset from the register', () => {
    const assets = register.entries.filter((e) => e.domain === 'third-party-asset');
    for (const e of assets) expect(notices).toContain(e.title.split(' ')[0]);
  });
});

describe('dependency licence check', () => {
  it('passes for the current lockfile', () => {
    const { problems } = checkLicenses(JSON.parse(read('package-lock.json')));
    expect(problems).toEqual([]);
  });

  it('rejects strong copyleft and missing licences', () => {
    const { problems } = checkLicenses({
      packages: {
        '': {},
        'node_modules/a': { license: 'GPL-3.0' },
        'node_modules/b': { license: 'AGPL-3.0-only' },
        'node_modules/c': {},
        'node_modules/d': { license: '(MIT OR GPL-3.0)' },
      },
    });
    expect(problems).toEqual([
      'node_modules/a: GPL-3.0',
      'node_modules/b: AGPL-3.0-only',
      'node_modules/c: (missing)',
    ]);
  });
});
