// Practice timeline, ported from the original practice apps' build() function.
// Pure: no audio or DOM, so tests can check every event time exactly
// (tests/unit/scheduler.test.js).
//
// Timing rules (unchanged from the originals):
// - one count lasts 60 / bpm seconds;
// - an optional lead-in of `leadIn` counts precedes the exercise;
// - at speed m the exercise is played m times, each swara lasting
//   60 / bpm / (base × m) seconds, so every speed fills the same number of counts;
// - a swara followed by karvai commas is held through them;
// - tala counts run from the end of the lead-in to the end of the exercise.

export const SCHEDULER = Object.freeze({
  tickMs: 25, // how often the scheduler wakes up
  lookahead: 0.15, // seconds of audio scheduled ahead of the clock
  startDelay: 0.15, // gap between pressing Start and the first event
  leadIn: 2, // "Get ready", "Go"
  endTolerance: 0.05,
  stopAfterEnd: 0.1,
});

export const TEMPO = Object.freeze({ min: 30, max: 120, step: 2, default: 60 });

export function countSeconds(bpm) {
  return 60 / bpm;
}

/**
 * @param {object} o
 * @param {Array<Array<{i?:number,k?:number}>>} o.lines parsed notation lines
 * @param {Array} o.beats tala counts from beatsOf()
 * @param {number} o.bpm
 * @param {number} [o.base=1] swaras per count at first speed
 * @param {number[]} [o.speeds=[1]] speed multipliers in playing order
 * @param {number} o.start audio-clock time of the first event
 * @param {number} [o.leadIn=SCHEDULER.leadIn]
 */
export function buildEvents({
  lines,
  beats,
  bpm,
  base = 1,
  speeds = [1],
  start,
  leadIn = SCHEDULER.leadIn,
}) {
  const bd = countSeconds(bpm);
  const TL = beats.length;
  const ev = [];
  let t = start;
  for (let i = 0; i < leadIn; i++) ev.push({ t: t + i * bd, lead: leadIn - i });
  t += leadIn * bd;
  const s0 = t;
  speeds.forEach((m, si) => {
    const td = bd / (base * m);
    const flat = [];
    for (let r = 0; r < m; r++)
      lines.forEach((ln, li) => ln.forEach((x, p) => flat.push({ x, li, p })));
    flat.forEach((f, j) => {
      let d = 1;
      while (flat[j + d] && flat[j + d].x.k) d++;
      ev.push({ t: t + j * td, li: f.li, p: f.p, x: f.x, d: d * td, m, si });
    });
    t += flat.length * td;
  });
  const nb = Math.round((t - s0) / bd);
  for (let b = 0; b < nb; b++)
    ev.push({ t: s0 + b * bd, b: b % TL, av: Math.floor(b / TL), na: Math.ceil(nb / TL) });
  ev.sort((a, b) => a.t - b.t);
  return { events: ev, end: t };
}
