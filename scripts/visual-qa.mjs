// Visual QA: full-page screenshots plus a measurable audit at every standard width.
//
//   node scripts/visual-qa.mjs              built site (_site/): homepage and styleguide
//   node scripts/visual-qa.mjs prototypes   design prototypes (design/prototypes/, local only)
//   node scripts/visual-qa.mjs site home    one page only
//
// Widths 390, 768, 1024, 1440, 1920; light and dark; reduced motion. Also captures the
// playing state and an open dialog. Screenshots and report.md go to
// design/screenshots/<target>/ (git-ignored). Exits 1 when the audit finds problems.
// The audit itself (tests/e2e/support/audit.js) is shared with the browser tests.

import { mkdirSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from '@playwright/test';
import { audit } from '../tests/e2e/support/audit.js';
import { buildSite } from './build-site.mjs';
import { BASE_PATH, startServer } from './serve.mjs';

const ROOT = resolve(fileURLToPath(new URL('..', import.meta.url)));
const WIDTHS = [390, 768, 1024, 1440, 1920];
const THEMES = ['light', 'dark'];

const TARGETS = {
  site: {
    root: join(ROOT, '_site'),
    pages: { home: '', styleguide: 'styleguide/' },
    theme: (t) => localStorage.setItem('vedhiq.carnatic.site.theme', JSON.stringify(t)),
  },
  prototypes: {
    root: join(ROOT, 'design'),
    pages: {
      index: 'prototypes/index.html',
      heritage: 'prototypes/heritage/index.html',
      academy: 'prototypes/academy/index.html',
      studio: 'prototypes/studio/index.html',
    },
    theme: (t) => localStorage.setItem('vedhiq.carnatic.design.theme', t),
  },
};

const [targetName = 'site', ...only] = process.argv.slice(2);
const target = TARGETS[targetName];
if (!target) {
  console.error(`Unknown target "${targetName}". Use: ${Object.keys(TARGETS).join(', ')}`);
  process.exit(2);
}
const pages = Object.entries(target.pages).filter(([n]) => !only.length || only.includes(n));
const OUT = join(ROOT, 'design', 'screenshots', targetName);
mkdirSync(OUT, { recursive: true });
if (targetName === 'site') buildSite({ root: ROOT, out: target.root });

const server = await startServer({ root: target.root, port: 0 });
const origin = `http://127.0.0.1:${server.address().port}`;
const browser = await chromium.launch();
const report = [];
let problems = 0;

const merge = (a, b, tag) => {
  for (const k of ['contrast', 'targets', 'overflow'])
    a[k].push(...b[k].map((x) => `[${tag}] ${x}`));
};

try {
  for (const [name, path] of pages) {
    for (const theme of THEMES) {
      for (const width of WIDTHS) {
        const context = await browser.newContext({
          viewport: { width, height: width < 800 ? 844 : 900 },
          deviceScaleFactor: 1,
          colorScheme: theme,
          reducedMotion: 'reduce',
        });
        await context.addInitScript(target.theme, theme);
        const tab = await context.newPage();
        const issues = [];
        tab.on('console', (m) => m.type() === 'error' && issues.push(`console: ${m.text()}`));
        tab.on('pageerror', (e) => issues.push(`pageerror: ${e.message}`));
        tab.on('requestfailed', (r) => issues.push(`failed: ${r.url()}`));
        tab.on('response', (r) => r.status() >= 400 && issues.push(`${r.status()}: ${r.url()}`));
        tab.on('request', (r) => {
          if (!r.url().startsWith(origin) && !r.url().startsWith('data:'))
            issues.push(`external: ${r.url()}`);
        });
        await tab.goto(`${origin}${BASE_PATH}${path}`, { waitUntil: 'networkidle' });
        await tab.evaluate(() => globalThis.document.fonts.ready);
        const a = await tab.evaluate(audit);
        const file = `${name}-${width}-${theme}.png`;
        await tab.screenshot({ path: join(OUT, file), fullPage: true });

        // Playing state: whichever start control is visible at this width.
        const start = tab.locator('[data-start]:visible, [data-player-start]:visible').first();
        if (await start.count()) {
          await start.click();
          await tab.waitForTimeout(2600);
          const player = tab.locator('[data-player]').first();
          await player.screenshot({ path: join(OUT, `${name}-${width}-${theme}-playing.png`) });
          merge(a, await tab.evaluate(audit), 'playing');
          await start.click();
        }

        // Open dialog state, once per page and theme.
        const opener = tab.locator('[data-dialog-open]:visible').first();
        if (width === 1440 && (await opener.count())) {
          await opener.click();
          await tab.locator('dialog[open]').waitFor({ state: 'visible' });
          // Finish the entrance animation so the dialog is captured fully drawn.
          await tab.screenshot({
            path: join(OUT, `${name}-${width}-${theme}-dialog.png`),
            animations: 'disabled',
          });
          merge(a, await tab.evaluate(audit), 'dialog');
          await tab.keyboard.press('Escape');
        }

        const n = a.contrast.length + a.targets.length + a.overflow.length + issues.length;
        problems += n;
        report.push({ name, theme, width, ...a, issues });
        console.log(
          `${n ? '✖' : '✓'} ${name} ${theme} ${width}px` +
            (a.overflow.length ? `  overflow:${a.overflow.length}` : '') +
            (a.contrast.length ? `  contrast:${a.contrast.length}` : '') +
            (a.targets.length ? `  targets:${a.targets.length}` : '') +
            (issues.length ? `  issues:${issues.length}` : ''),
        );
        await context.close();
      }
    }
  }
} finally {
  await browser.close();
  server.close();
}

const md = report
  .filter((r) => r.contrast.length + r.targets.length + r.overflow.length + r.issues.length)
  .map(
    (r) =>
      `## ${r.name} · ${r.theme} · ${r.width}px\n` +
      [
        ...r.overflow.map((x) => `- overflow: ${x}`),
        ...r.contrast.map((x) => `- contrast: ${x}`),
        ...r.targets.map((x) => `- target: ${x}`),
        ...r.issues.map((x) => `- ${x}`),
      ].join('\n'),
  )
  .join('\n\n');
writeFileSync(join(OUT, 'report.md'), md || 'No measurable problems found.\n');
console.log(`\n${problems} problem(s). Screenshots and report.md in ${OUT}`);
process.exitCode = problems ? 1 : 0;
