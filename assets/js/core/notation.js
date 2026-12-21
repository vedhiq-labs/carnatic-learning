// Notation tokens, ported from the original practice apps.
// A line is written as space-separated swaras: S R G M P D N, an apostrophe for the
// upper octave (S'), and a comma for a karvai (held count).
// Token: { i } swara index 0 to 13 (7+ is the upper octave) or { k: 1 } karvai.

export const SWARA_LETTERS = Object.freeze(['S', 'R', 'G', 'M', 'P', 'D', 'N']);

export function parseToken(s) {
  if (s === ',') return { k: 1 };
  const i = SWARA_LETTERS.indexOf(s[0]);
  if (i < 0) throw new Error(`Unknown swara: ${s}`);
  return { i: i + (s.endsWith("'") ? 7 : 0) };
}

export function parseLine(line) {
  return line.trim().split(/\s+/).map(parseToken);
}

/** Semitones above Sa for a token, given the raga's seven swara positions. */
export function semitoneOf(token, ragaSemitones) {
  return ragaSemitones[token.i % 7] + (token.i >= 7 ? 12 : 0);
}
