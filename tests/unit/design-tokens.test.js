// Design tokens (assets/css/tokens.css): completeness, theme parity and WCAG 2.2 AA
// contrast for every foreground/background pair the components use (DESIGN.md 3 and 9).
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { ROOT } from './helpers.js';

const css = readFileSync(join(ROOT, 'assets/css/tokens.css'), 'utf8');
const design = readFileSync(join(ROOT, 'DESIGN.md'), 'utf8');

function block(selector) {
  const i = css.indexOf(`${selector} {`);
  if (i < 0) throw new Error(`No block for ${selector}`);
  let depth = 0;
  for (let j = css.indexOf('{', i); j < css.length; j++) {
    if (css[j] === '{') depth++;
    if (css[j] === '}' && --depth === 0) return css.slice(css.indexOf('{', i) + 1, j);
  }
  throw new Error('Unclosed block');
}
const vars = (text) =>
  Object.fromEntries([...text.matchAll(/(--[\w-]+):\s*([^;]+);/g)].map((m) => [m[1], m[2].trim()]));

const light = vars(block(':root'));
const dark = vars(block(":root[data-theme='dark']"));
const darkMedia = vars(block(':root:not([data-theme])'));
const colourTokens = Object.keys(light).filter((k) => k.startsWith('--color-'));

function luminance(hex) {
  const n = hex.replace('#', '');
  const c = [0, 2, 4].map((i) => parseInt(n.slice(i, i + 2), 16) / 255);
  const f = (v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4);
  return 0.2126 * f(c[0]) + 0.7152 * f(c[1]) + 0.0722 * f(c[2]);
}
function contrast(a, b) {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}

// [foreground, background, minimum]: 4.5 text, 3 large text and UI boundaries.
const PAIRS = [
  ['ink', 'bg', 4.5],
  ['ink', 'surface', 4.5],
  ['ink', 'surface-raised', 4.5],
  ['ink', 'highlight', 4.5],
  ['muted', 'bg', 4.5],
  ['muted', 'surface', 4.5],
  ['muted', 'surface-raised', 4.5],
  ['muted', 'highlight', 4.5],
  ['band-ink', 'band', 4.5],
  ['band-muted', 'band', 4.5],
  ['on-accent', 'accent', 4.5],
  ['on-accent', 'accent-hover', 4.5],
  ['accent-text', 'bg', 4.5],
  ['accent-text', 'surface', 4.5],
  ['on-selected', 'selected', 4.5],
  ['success', 'bg', 4.5],
  ['success', 'surface', 4.5],
  ['control', 'bg', 3],
  ['control', 'surface', 3],
  ['control', 'surface-raised', 3],
  ['accent', 'bg', 3],
  ['accent', 'surface', 3],
  ['focus', 'bg', 3],
  ['focus', 'surface', 3],
  ['focus', 'band', 3],
  ['band-ink', 'band', 3],
  ['hand-ink', 'band', 3],
  ['hand-on', 'band', 3],
];

describe('design tokens', () => {
  it('defines the token groups DESIGN.md promises', () => {
    for (const prefix of [
      '--color-',
      '--font-',
      '--text-',
      '--space-',
      '--radius-',
      '--border-',
      '--shadow-',
      '--duration-',
      '--ease-',
      '--z-',
    ])
      expect(
        Object.keys(light).some((k) => k.startsWith(prefix)),
        prefix,
      ).toBe(true);
  });

  it('gives every colour token a dark value', () => {
    const missing = colourTokens.filter((k) => !(k in dark));
    expect(missing).toEqual([]);
  });

  it('keeps the two dark blocks identical (data-theme and no-JavaScript fallback)', () => {
    expect(darkMedia).toEqual(dark);
  });

  it('documents every colour token in DESIGN.md', () => {
    const undocumented = colourTokens.filter((k) => !design.includes(`\`${k}\``));
    expect(undocumented).toEqual([]);
  });

  for (const [theme, values] of [
    ['light', light],
    ['dark', { ...light, ...dark }],
  ]) {
    it.each(PAIRS)(`${theme}: %s on %s meets %f:1`, (fg, bg, min) => {
      const a = values[`--color-${fg}`];
      const b = values[`--color-${bg}`];
      expect(a, fg).toMatch(/^#[0-9a-f]{6}$/i);
      expect(b, bg).toMatch(/^#[0-9a-f]{6}$/i);
      expect(contrast(a, b)).toBeGreaterThanOrEqual(min);
    });
  }

  it('playful tone changes shape and motion only, never colour or fonts', () => {
    const playful = vars(block("[data-tone='playful']"));
    const bad = Object.keys(playful).filter((k) => /^--(color|font)-/.test(k));
    expect(bad).toEqual([]);
  });

  it('reduced motion sets every duration to 0', () => {
    const i = css.indexOf('@media (prefers-reduced-motion: reduce)');
    const reduced = vars(css.slice(i));
    for (const k of Object.keys(light).filter((x) => x.startsWith('--duration-')))
      expect(reduced[k], k).toBe('0ms');
  });
});
