// Tala strip: one cell per count, grouped by anga. Rendered from a tala definition,
// so any tala in core/tala.js displays correctly.

import { ANGA_NAMES, beatsOf } from '../core/tala.js';

export function renderTalaStrip(container, tala) {
  const beats = beatsOf(tala.angas);
  let n = 0;
  const angas = tala.angas
    .map(([kind, count]) => {
      const cells = [];
      for (let j = 0; j < count; j++, n++)
        cells.push(
          `<li class="tala-cell" data-beat="${n}"><b>${n + 1}</b><small>${beats[n].s}</small></li>`,
        );
      return `<li class="tala-anga"><span class="tala-anga-name">${ANGA_NAMES[kind]}</span><ol class="tala-cells" role="list">${cells.join('')}</ol></li>`;
    })
    .join('');
  container.innerHTML = `<p class="tala-name">${tala.name}, ${beats.length} counts</p><ol class="tala-angas" role="list">${angas}</ol>`;
  return beats;
}

export function showCount(container, index) {
  for (const el of container.querySelectorAll('[data-beat]'))
    el.classList.toggle('is-on', Number(el.dataset.beat) === index);
}
