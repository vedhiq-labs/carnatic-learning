// Sruti (kattai) and swara frequencies, exactly as in the original practice apps:
//   Sa = 261.63 × 2^((offset + fine / 100) / 12)
// where offset is the semitone distance of the kattai's pitch from C4.
// Regression tests: tests/unit/sruti.test.js.

export const SA_C4_HZ = 261.63;

export const SRUTI = Object.freeze(
  [
    ['1', 'C', 0],
    ['1.5', 'C#', 1],
    ['2', 'D', 2],
    ['2.5', 'D#', 3],
    ['3', 'E', 4],
    ['4', 'F', 5],
    ['4.5', 'F#', 6],
    ['5', 'G', 7],
    ['5.5', 'G#', 8],
    ['6', 'A', 9],
    ['6.5', 'A#', 10],
    ['7', 'B', 11],
  ].map(([kattai, note, offset]) => Object.freeze({ kattai, note, offset })),
);

export const DEFAULT_SRUTI = '1.5';

// Fine tuning in cents (Varnam Practice): −50 to +50 in steps of 5.
export const FINE_TUNING = Object.freeze({ min: -50, max: 50, step: 5, default: 0 });

export function srutiOffset(kattai) {
  const entry = SRUTI.find((s) => s.kattai === String(kattai));
  if (!entry) throw new Error(`Unknown sruti: ${kattai}`);
  return entry.offset;
}

export function saHz(kattai = DEFAULT_SRUTI, fineCents = 0) {
  return SA_C4_HZ * 2 ** ((srutiOffset(kattai) + (fineCents || 0) / 100) / 12);
}

export function swaraHz(sa, semitone) {
  return sa * 2 ** (semitone / 12);
}

/** Label for display, e.g. "1.5 kattai (C♯)". */
export function srutiLabel(entry) {
  return `${entry.kattai} kattai (${entry.note.replace('#', '♯')})`;
}
