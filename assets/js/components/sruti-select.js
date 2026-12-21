// Standalone sruti select (outside a player): <select data-sruti-select>.
// Fills the twelve kattai options and selects the default (1.5 kattai, C♯).

import { DEFAULT_SRUTI, SRUTI, srutiLabel } from '../core/sruti.js';

export function initSrutiSelect(select) {
  select.innerHTML = SRUTI.map((s) => `<option value="${s.kattai}">${srutiLabel(s)}</option>`).join(
    '',
  );
  select.value = select.dataset.default || DEFAULT_SRUTI;
}
