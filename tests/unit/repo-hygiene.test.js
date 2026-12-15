import { readFileSync } from 'node:fs';
import { extname, join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { committableFiles, ROOT } from './helpers.js';

const TEXT = new Set([
  '.html',
  '.css',
  '.js',
  '.mjs',
  '.json',
  '.md',
  '.yml',
  '.yaml',
  '.svg',
  '.txt',
]);
const files = committableFiles().filter(
  (f) => TEXT.has(extname(f).toLowerCase()) && f !== 'package-lock.json',
);
const read = (f) => readFileSync(join(ROOT, f), 'utf8');

// Patterns for credentials that must never be committed.
const SECRET_PATTERNS = [
  ['private key', /-----BEGIN [A-Z ]*PRIVATE KEY-----/],
  ['AWS access key', /\bAKIA[0-9A-Z]{16}\b/],
  ['GitHub token', /\bgh[pousr]_[A-Za-z0-9]{30,}\b/],
  ['Anthropic/OpenAI style key', /\bsk-(?:ant-)?[A-Za-z0-9_-]{20,}\b/],
  ['Google API key', /\bAIza[0-9A-Za-z_-]{35}\b/],
  ['Slack token', /\bxox[abprs]-[A-Za-z0-9-]{10,}\b/],
];

describe('no credentials in committable files', () => {
  it.each(SECRET_PATTERNS)('no %s', (_name, pattern) => {
    const hits = files.filter((f) => pattern.test(read(f)));
    expect(hits).toEqual([]);
  });

  it('no .env or key files are committable', () => {
    const bad = committableFiles().filter((f) => /(^|\/)\.env(\.|$)|\.(pem|key)$/.test(f));
    expect(bad).toEqual([]);
  });
});

describe('public pages use relative paths (GitHub Pages sub-path)', () => {
  const pages = files.filter(
    (f) => f.endsWith('.html') && (f === 'index.html' || f.startsWith('modules/')),
  );

  it('found at least the homepage', () => {
    expect(pages).toContain('index.html');
  });

  it.each(pages)('%s has no root-absolute or external src/href', (page) => {
    const refs = [...read(page).matchAll(/\b(?:src|href)\s*=\s*["']([^"']+)["']/gi)].map(
      (m) => m[1],
    );
    const bad = refs.filter((r) => r.startsWith('/') || /^[a-z][a-z0-9+.-]*:/i.test(r));
    expect(bad).toEqual([]);
  });

  it.each(pages)('%s declares a Content-Security-Policy', (page) => {
    expect(read(page)).toMatch(/http-equiv="Content-Security-Policy"/);
  });
});

describe('dependencies stay minimal and dev-only', () => {
  const pkg = JSON.parse(read('package.json'));

  it('ships no runtime dependencies', () => {
    expect(pkg.dependencies ?? {}).toEqual({});
  });

  it('pins dev dependencies to exact versions', () => {
    const loose = Object.entries(pkg.devDependencies).filter(([, v]) => !/^\d+\.\d+\.\d+$/.test(v));
    expect(loose).toEqual([]);
  });
});
