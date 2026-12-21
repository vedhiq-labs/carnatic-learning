// Dependency-free static server for local development and Playwright.
//
// Serves _site/ under the same sub-path GitHub Pages uses
// (https://vedhiq-labs.github.io/carnatic-learning/), so any absolute path
// that would break in production also breaks locally and in tests.

import { createReadStream, existsSync, statSync } from 'node:fs';
import { createServer } from 'node:http';
import { extname, join, normalize, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

export const BASE_PATH = '/carnatic-learning/';

const TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.ico': 'image/x-icon',
  '.woff2': 'font/woff2',
  '.webmanifest': 'application/manifest+json',
  '.txt': 'text/plain; charset=utf-8',
};

/**
 * Maps a request path to a file inside `root`, or returns null when the path
 * is outside the base path, escapes the root, or names a hidden file.
 */
export function resolveRequest(root, urlPath) {
  let pathname;
  try {
    pathname = decodeURIComponent(new URL(urlPath, 'http://localhost').pathname);
  } catch {
    return null;
  }
  if (!pathname.startsWith(BASE_PATH)) return null;
  const rel = pathname.slice(BASE_PATH.length);
  if (rel.split('/').some((seg) => seg.startsWith('.'))) return null;
  const rootAbs = resolve(root);
  let file = normalize(join(rootAbs, rel));
  if (file !== rootAbs && !file.startsWith(rootAbs + sep)) return null;
  if (existsSync(file) && statSync(file).isDirectory()) file = join(file, 'index.html');
  return file;
}

export function startServer({ root, port }) {
  const server = createServer((req, res) => {
    if (req.url === '/' || req.url === BASE_PATH.slice(0, -1)) {
      res.writeHead(302, { Location: BASE_PATH }).end();
      return;
    }
    const file = resolveRequest(root, req.url);
    if (!file || !existsSync(file) || !statSync(file).isFile()) {
      res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' }).end('Not found');
      return;
    }
    res.writeHead(200, {
      'Content-Type': TYPES[extname(file).toLowerCase()] || 'application/octet-stream',
      'Cache-Control': 'no-store',
    });
    createReadStream(file).pipe(res);
  });
  return new Promise((ok) => server.listen(port, '127.0.0.1', () => ok(server)));
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  // Optional argument: folder to serve, relative to the repository (default _site).
  // Only _site and design are accepted, so private folders can never be served.
  const dir = process.argv[2] ?? '_site';
  if (!['_site', 'design'].includes(dir)) {
    console.error(`Refusing to serve "${dir}". Use _site or design.`);
    process.exit(1);
  }
  const root = resolve(fileURLToPath(new URL('..', import.meta.url)), dir);
  const port = Number(process.env.PORT) || 4173;
  await startServer({ root, port });
  console.log(`Serving ${dir}/ at http://127.0.0.1:${port}${BASE_PATH}`);
}
