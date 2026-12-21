// Every page follows DESIGN.md: shared stylesheets in order, the app shell, tokens
// instead of raw values, no inline styles, SVG icons instead of emoji (DESIGN.md 10).
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { ROOT } from './helpers.js';

const read = (f) => readFileSync(join(ROOT, f), 'utf8');
const moduleDirs = existsSync(join(ROOT, 'modules'))
  ? readdirSync(join(ROOT, 'modules'), { withFileTypes: true })
      .filter((d) => d.isDirectory())
      .map((d) => `modules/${d.name}/index.html`)
      .filter((f) => existsSync(join(ROOT, f)))
  : [];
const PAGES = ['index.html', 'styleguide/index.html', 'templates/module/index.html', ...moduleDirs];
const SHARED = ['tokens.css', 'base.css', 'components.css', 'layout.css'];

describe.each(PAGES)('%s', (page) => {
  const html = read(page);

  it('links the shared stylesheets in order, then theme-init and app.js', () => {
    const links = [...html.matchAll(/<link rel="stylesheet" href="([^"]+)"/g)].map((m) => m[1]);
    const shared = links.filter((l) => l.includes('assets/css/'));
    expect(shared.map((l) => l.split('/').pop())).toEqual(SHARED);
    expect(links.slice(0, 4)).toEqual(shared);
    expect(html).toMatch(/<script src="[./]*assets\/js\/core\/theme-init\.js"><\/script>/);
    expect(html).toMatch(/<script type="module" src="[./]*assets\/js\/app\.js"><\/script>/);
  });

  it('uses the app shell: skip link, rail, main#main and tab bar', () => {
    expect(html).toMatch(/<a class="skip-link" href="#main">/);
    expect(html).toMatch(/<div class="app">/);
    expect(html).toMatch(/<header class="rail">/);
    expect(html).toMatch(/<main id="main" class="main"/);
    expect(html).toMatch(/<nav class="tabbar" aria-label="Quick links">/);
    expect(html).toMatch(/data-theme-toggle/);
  });

  it('declares a strict Content-Security-Policy with no inline styles or scripts', () => {
    expect(html).toMatch(/style-src 'self';/);
    expect(html).toMatch(/script-src 'self';/);
    expect(html).not.toMatch(/\sstyle="/);
    expect(html).not.toMatch(/<style[\s>]/);
    expect(html).not.toMatch(/<script>(?!<\/script>)/);
    expect(html).not.toMatch(/\son[a-z]+="/);
  });

  it('uses SVG icons, not emoji', () => {
    expect(html).not.toMatch(/[\p{Emoji_Presentation}\u{FE0F}]/u);
  });

  it('gives every icon-only button an accessible name', () => {
    const buttons = [...html.matchAll(/<button\b[^>]*class="icon-btn"[^>]*>/g)].map((m) => m[0]);
    for (const b of buttons) expect(b, b).toMatch(/aria-label="[^"]+"/);
  });
});

describe('stylesheets use tokens only', () => {
  const sheets = [
    'assets/css/base.css',
    'assets/css/components.css',
    'assets/css/layout.css',
    'styleguide/styleguide.css',
    ...moduleDirs.flatMap((p) => {
      const dir = p.replace('/index.html', '');
      return readdirSync(join(ROOT, dir))
        .filter((f) => f.endsWith('.css'))
        .map((f) => `${dir}/${f}`);
    }),
  ];

  it.each(sheets)('%s has no raw colours, font names or shadows', (sheet) => {
    const text = read(sheet).replace(/\/\*[\s\S]*?\*\//g, '');
    expect(text.match(/#[0-9a-f]{3,8}\b/gi) ?? []).toEqual([]);
    expect(text.match(/\b(rgba?|hsla?|oklch|color-mix)\(/gi) ?? []).toEqual([]);
    expect(text.match(/font-family:\s*['"A-Z]/g) ?? []).toEqual([]);
    expect(text.match(/box-shadow:(?!\s*(?:var\(|inset 0 0 0 1px var\())[^;]+/g) ?? []).toEqual([]);
  });

  it('only tokens.css declares @font-face', () => {
    for (const sheet of sheets) expect(read(sheet), sheet).not.toMatch(/@font-face/);
  });
});

describe('shared JavaScript', () => {
  it('storage keys go through core/storage.js', () => {
    const files = [
      'assets/js/app.js',
      ...readdirSync(join(ROOT, 'assets/js/components')).map((f) => `assets/js/components/${f}`),
    ];
    for (const f of files) expect(read(f), f).not.toMatch(/localStorage/);
  });
});
