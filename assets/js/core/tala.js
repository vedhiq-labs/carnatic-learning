// Tala structure and hand actions, ported from the original practice apps.
// A tala is a list of angas: ['L', n] laghu of n counts, ['D', 2] dhrutam,
// ['A', 1] anudhrutam. Each anga starts with a clap; dhrutam's second count is a
// wave; laghu counts after the clap are finger counts from the little finger
// (f0 little, f1 ring, f2 middle, f3 index, f4 thumb, then repeating).
// Regression tests: tests/unit/tala.test.js.

export const FINGERS = Object.freeze([
  'Little finger',
  'Ring finger',
  'Middle finger',
  'Index finger',
  'Thumb',
]);

export const ANGA_NAMES = Object.freeze({ L: 'Laghu', D: 'Dhrutam', A: 'Anudhrutam' });

// Only Adi tala is published for now (content register CR-010). Further talas
// arrive with their modules, each with its own register entry.
export const TALAS = Object.freeze({
  adi: Object.freeze({
    name: 'Adi tala',
    angas: Object.freeze([
      ['L', 4],
      ['D', 2],
      ['D', 2],
    ]),
  }),
});

// Speed multipliers and their names (1st to 4th speed).
export const SPEEDS = Object.freeze({ 1: '1st', 2: '2nd', 4: '3rd', 8: '4th' });

/** Expand a tala's angas into counts: { a: action, s: short label, ai: anga index }. */
export function beatsOf(angas) {
  const out = [];
  angas.forEach(([kind, n], ai) => {
    for (let j = 0; j < n; j++) {
      let a;
      let s;
      if (j === 0) {
        a = 'clap';
        s = 'Clap';
      } else if (kind === 'D') {
        a = 'wave';
        s = 'Wave';
      } else {
        a = `f${(j - 1) % 5}`;
        s = FINGERS[(j - 1) % 5].split(' ')[0];
      }
      out.push({ a, s, ai });
    }
  });
  return out;
}

/** Full label for an action, as shown beside the hand. */
export function actionLabel(a) {
  if (a === 'clap') return 'Clap';
  if (a === 'wave') return 'Wave';
  return FINGERS[Number(a[1])];
}
