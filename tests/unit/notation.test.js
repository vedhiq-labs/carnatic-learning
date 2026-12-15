// Notation tokens and the demonstration exercise (CR-010).
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { parseLine, parseToken, semitoneOf } from '../../assets/js/core/notation.js';
import { ROOT } from './helpers.js';

const demo = JSON.parse(
  readFileSync(join(ROOT, 'assets/data/demo/mayamalavagowla-scale.json'), 'utf8'),
);

describe('notation tokens (originals tok())', () => {
  it('parses swaras, upper octave and karvai', () => {
    expect(parseToken('S')).toEqual({ i: 0 });
    expect(parseToken('N')).toEqual({ i: 6 });
    expect(parseToken("S'")).toEqual({ i: 7 });
    expect(parseToken("R'")).toEqual({ i: 8 });
    expect(parseToken(',')).toEqual({ k: 1 });
    expect(parseLine(' S  R , G ')).toEqual([{ i: 0 }, { i: 1 }, { k: 1 }, { i: 2 }]);
  });

  it('rejects unknown letters', () => {
    expect(() => parseToken('X')).toThrow();
  });

  it('maps tokens to semitones through the raga', () => {
    const semis = demo.raga.semitones;
    expect(semitoneOf({ i: 0 }, semis)).toBe(0);
    expect(semitoneOf({ i: 2 }, semis)).toBe(4);
    expect(semitoneOf({ i: 7 }, semis)).toBe(12);
    expect(semitoneOf({ i: 13 }, semis)).toBe(23);
  });
});

describe('demonstration exercise: Mayamalavagowla arohanam and avarohanam', () => {
  it('is the 15th melakarta scale: S R1 G3 M1 P D1 N3', () => {
    expect(demo.raga.semitones).toEqual([0, 1, 4, 5, 7, 8, 11]);
    expect(demo.raga.sthanas).toEqual(['', '1', '3', '1', '', '1', '3']);
  });

  it('ascends and descends over one Adi tala cycle each', () => {
    const [aro, ava] = demo.lines.map((l) => parseLine(l.swaras));
    expect(aro.map((t) => semitoneOf(t, demo.raga.semitones))).toEqual([0, 1, 4, 5, 7, 8, 11, 12]);
    expect(ava.map((t) => semitoneOf(t, demo.raga.semitones))).toEqual([12, 11, 8, 7, 5, 4, 1, 0]);
    expect(demo.tala).toBe('adi');
    expect(demo.base).toBe(1);
  });
});
