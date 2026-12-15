import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { BASE_PATH, resolveRequest, startServer } from '../../scripts/serve.mjs';

let root;
let server;
let origin;

beforeAll(async () => {
  root = mkdtempSync(join(tmpdir(), 'serve-'));
  mkdirSync(join(root, 'assets'));
  writeFileSync(join(root, 'index.html'), '<!doctype html><title>t</title>');
  writeFileSync(join(root, 'assets', 'a.css'), 'body{}');
  writeFileSync(join(root, '.nojekyll'), '');
  server = await startServer({ root, port: 0 });
  origin = `http://127.0.0.1:${server.address().port}`;
});
afterAll(() => {
  server.close();
  rmSync(root, { recursive: true, force: true });
});

describe('resolveRequest', () => {
  it('maps the base path to index.html', () => {
    expect(resolveRequest(root, BASE_PATH)).toBe(join(root, 'index.html'));
  });

  it.each([
    '/index.html',
    '/carnatic-learning/../secret.txt',
    '/carnatic-learning/%2e%2e/secret.txt',
    '/carnatic-learning/.nojekyll',
    '/carnatic-learning/.git/config',
    '/carnatic-learning/%E0%A4%A',
  ])('rejects %s', (url) => {
    expect(resolveRequest(root, url)).toBeNull();
  });
});

describe('static server', () => {
  it('serves files under the GitHub Pages base path with the right type', async () => {
    const res = await fetch(`${origin}${BASE_PATH}assets/a.css`);
    expect(res.status).toBe(200);
    expect(res.headers.get('content-type')).toMatch(/^text\/css/);
  });

  it('redirects the bare origin to the base path', async () => {
    const res = await fetch(`${origin}/`, { redirect: 'manual' });
    expect(res.status).toBe(302);
    expect(res.headers.get('location')).toBe(BASE_PATH);
  });

  it('returns 404 for missing and hidden files', async () => {
    expect((await fetch(`${origin}${BASE_PATH}missing.html`)).status).toBe(404);
    expect((await fetch(`${origin}${BASE_PATH}.nojekyll`)).status).toBe(404);
  });
});
