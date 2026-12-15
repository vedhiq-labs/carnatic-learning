import { mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { buildSite } from '../../scripts/build-site.mjs';
import { committableFiles, listFiles, ROOT } from './helpers.js';

const register = JSON.parse(readFileSync(join(ROOT, 'content-register.json'), 'utf8'));
const registerDoc = readFileSync(join(ROOT, 'docs/CONTENT-REGISTER.md'), 'utf8');
const STATUSES = Object.keys(register.statuses);
const REQUIRED = ['id', 'title', 'category', 'source', 'rightsHolder', 'license', 'status'];

const covers = (entryPath, file) =>
  entryPath.endsWith('/') ? file.startsWith(entryPath) : file === entryPath;

describe('content register', () => {
  it('defines the four statuses', () => {
    expect(STATUSES.sort()).toEqual(['cleared', 'excluded', 'pending-review', 'unverified']);
  });

  it.each(register.entries)('$id is well formed and documented', (entry) => {
    for (const key of REQUIRED) expect(entry[key], `${entry.id}.${key}`).toBeTruthy();
    expect(entry.id).toMatch(/^CR-\d{3}$/);
    expect(STATUSES).toContain(entry.status);
    expect(typeof entry.publicRepoAllowed).toBe('boolean');
    expect(Array.isArray(entry.paths)).toBe(true);
    expect(registerDoc, `${entry.id} missing from docs/CONTENT-REGISTER.md`).toContain(entry.id);
  });

  it('has unique ids', () => {
    const ids = register.entries.map((e) => e.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it('only allows cleared content in the public repository', () => {
    const wrong = register.entries.filter((e) => e.publicRepoAllowed && e.status !== 'cleared');
    expect(wrong.map((e) => e.id)).toEqual([]);
  });
});

describe('excluded content never reaches Git', () => {
  const files = committableFiles();
  const blocked = register.entries.filter((e) => !e.publicRepoAllowed);

  it.each(blocked)('$id has no tracked or committable files', (entry) => {
    const leaked = files.filter((f) => entry.paths.some((p) => covers(p, f)));
    expect(leaked).toEqual([]);
  });

  it('nothing under original-artifacts/ or private-content/ is committable', () => {
    const leaked = files.filter((f) => /^(original-artifacts|private-content)\//.test(f));
    expect(leaked).toEqual([]);
  });

  it('.gitignore excludes the private content folders', () => {
    const ignore = readFileSync(join(ROOT, '.gitignore'), 'utf8').split(/\r?\n/);
    expect(ignore).toContain('original-artifacts/');
    expect(ignore).toContain('private-content/');
  });
});

describe('every deployed file is cleared content', () => {
  let out;
  let deployed;
  beforeAll(() => {
    out = mkdtempSync(join(tmpdir(), 'site-'));
    buildSite({ root: ROOT, out });
    deployed = listFiles(out).filter((f) => f !== '.nojekyll');
  });
  afterAll(() => rmSync(out, { recursive: true, force: true }));

  it('deploys at least the homepage', () => {
    expect(deployed).toContain('index.html');
  });

  it('each deployed file is listed under a cleared register entry', () => {
    const cleared = register.entries.filter((e) => e.status === 'cleared' && e.publicRepoAllowed);
    const unregistered = deployed.filter(
      (f) => !cleared.some((e) => e.paths.some((p) => covers(p, f))),
    );
    expect(unregistered).toEqual([]);
  });
});
