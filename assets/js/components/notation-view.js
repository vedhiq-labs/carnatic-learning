// Notation view: renders an exercise's lines with sthana subscripts, octave dots,
// karvai commas and barlines at anga boundaries. Every page shows notation this way
// (DESIGN.md section 7).

import { parseLine } from '../core/notation.js';
import { SWARA_LETTERS } from '../core/notation.js';

const esc = (s) =>
  String(s).replace(
    /[&<>"]/g,
    (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c],
  );

/** Swara indices after which a barline falls, from the tala's angas and the base. */
export function barPositions(angas, base = 1) {
  const out = [];
  let n = 0;
  for (const [, count] of angas) {
    n += count * base;
    out.push(n);
  }
  return out;
}

export function swaraMarkup(token, sthanas, id) {
  if (token.k) return `<span class="sw is-karvai" data-swara="${id}">,</span>`;
  const idx = token.i % 7;
  const sub = sthanas?.[idx] ? `<sub>${sthanas[idx]}</sub>` : '';
  const cls = token.i >= 7 ? 'sw is-upper' : 'sw';
  return `<span class="${cls}" data-swara="${id}">${SWARA_LETTERS[idx]}${sub}</span>`;
}

export function renderNotation(container, exercise, tala) {
  const bars = barPositions(tala.angas, exercise.base ?? 1);
  const cycle = bars[bars.length - 1];
  const lines = exercise.lines.map((l) => parseLine(l.swaras));
  const html = lines
    .map((tokens, li) => {
      const parts = [];
      tokens.forEach((tok, p) => {
        parts.push(swaraMarkup(tok, exercise.raga?.sthanas, `${li}-${p}`));
        const pos = (p + 1) % cycle;
        const last = p === tokens.length - 1;
        if (last) parts.push('<span class="barline" aria-hidden="true">‖</span>');
        else if (pos === 0 || bars.includes(pos))
          parts.push('<span class="barline" aria-hidden="true">|</span>');
      });
      return `<p class="notation-line" data-line="${li}"><span class="notation-label">${esc(exercise.lines[li].label)}</span><span class="notation-swaras">${parts.join('')}</span></p>`;
    })
    .join('');
  const sub = exercise.subtitle ? ` <span>${esc(exercise.subtitle)}</span>` : '';
  container.innerHTML = `<p class="notation-title">${esc(exercise.title)}${sub}</p>${html}`;
  return lines;
}

export function showSwara(container, line, pos) {
  for (const el of container.querySelectorAll('.sw.is-on')) el.classList.remove('is-on');
  for (const el of container.querySelectorAll('[data-line]'))
    el.classList.toggle('is-current', Number(el.dataset.line) === line);
  container.querySelector(`[data-swara="${line}-${pos}"]`)?.classList.add('is-on');
}

export function clearNotation(container) {
  for (const el of container.querySelectorAll('.is-on, .is-current'))
    el.classList.remove('is-on', 'is-current');
}
