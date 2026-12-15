// Swara picker: buttons for a raga's swaras. Pressing one selects it and plays it
// at the chosen sruti (the first press also starts audio, as browsers require).
//
// Markup: <ul class="swara-picker" data-swara-picker data-semitones="0,1,4,5,7,8,11"
//          data-sthanas=",1,3,1,,1,3" data-sruti-source="sruti-select-id"></ul>
// Emits "swara:select" with detail { index, semitone }.

import { getAudio } from '../core/audio.js';
import { SWARA_LETTERS } from '../core/notation.js';
import { DEFAULT_SRUTI, saHz } from '../core/sruti.js';

export const SWARA_NOTE_SECONDS = 0.9;

export function initSwaraPicker(root) {
  const semis = root.dataset.semitones.split(',').map(Number);
  const sthanas = (root.dataset.sthanas ?? '').split(',');
  const all = [...semis.map((s, i) => ({ i, s })), { i: 7, s: 12 }]; // up to upper Sa
  root.innerHTML = all
    .map(({ i, s }) => {
      const idx = i % 7;
      const sub = sthanas[idx] ? `<sub>${sthanas[idx]}</sub>` : '';
      const upper = i >= 7;
      const name = `${SWARA_LETTERS[idx]}${sthanas[idx] ?? ''}${upper ? ', upper octave' : ''}`;
      return `<li><button type="button" class="swara-btn" aria-pressed="false" aria-label="${name}" data-semitone="${s}" data-index="${i}"><span class="sw${upper ? ' is-upper' : ''}">${SWARA_LETTERS[idx]}${sub}</span></button></li>`;
    })
    .join('');
  root.addEventListener('click', async (e) => {
    const btn = e.target.closest('.swara-btn');
    if (!btn) return;
    for (const b of root.querySelectorAll('.swara-btn'))
      b.setAttribute('aria-pressed', String(b === btn));
    const semitone = Number(btn.dataset.semitone);
    const source = document.getElementById(root.dataset.srutiSource ?? '');
    try {
      const audio = getAudio();
      await audio.resume();
      audio.note(
        audio.now() + 0.01,
        semitone,
        SWARA_NOTE_SECONDS,
        saHz(source?.value || DEFAULT_SRUTI),
      );
    } catch {
      /* no audio available: selection still works */
    }
    root.dispatchEvent(
      new CustomEvent('swara:select', { detail: { index: Number(btn.dataset.index), semitone } }),
    );
  });
}
