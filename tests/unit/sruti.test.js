// Regression baseline: sruti table and frequencies must match the original practice
// apps exactly (AGENTS.md section 2). Values copied from the originals' SR table and
// saHz(); when original-artifacts/ is present locally, the table is also compared
// directly against both original files.
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import {
  DEFAULT_SRUTI,
  FINE_TUNING,
  SA_C4_HZ,
  saHz,
  SRUTI,
  srutiLabel,
  swaraHz,
} from '../../assets/js/core/sruti.js';
import { ROOT } from './helpers.js';

const ORIGINAL_SR = [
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
];

describe('sruti table', () => {
  it('has the twelve kattai settings of the originals, in order', () => {
    expect(SRUTI.map((s) => [s.kattai, s.note, s.offset])).toEqual(ORIGINAL_SR);
  });

  it('defaults to 1.5 kattai, as the originals do', () => {
    expect(DEFAULT_SRUTI).toBe('1.5');
  });

  it('fine tuning runs from −50 to +50 cents in steps of 5 (Varnam Practice)', () => {
    expect(FINE_TUNING).toMatchObject({ min: -50, max: 50, step: 5, default: 0 });
  });

  it('labels kattai with the note name', () => {
    expect(srutiLabel(SRUTI[1])).toBe('1.5 kattai (C♯)');
  });

  const originals = ['Kids Swara Sthala Practice.html', 'Varnam Practice.html'].map((f) =>
    join(ROOT, 'original-artifacts', f),
  );
  it.skipIf(!originals.every(existsSync))('matches the SR table in the original files', () => {
    for (const file of originals) {
      const m = readFileSync(file, 'utf8').match(/const SR=(\[\[.*?\]\])/);
      expect(m, file).not.toBeNull();
      expect(JSON.parse(m[1].replaceAll("'", '"'))).toEqual(ORIGINAL_SR);
    }
  });
});

describe('Sa frequency: 261.63 × 2^((offset + fine/100) / 12)', () => {
  it('uses C4 = 261.63 Hz as the base', () => {
    expect(SA_C4_HZ).toBe(261.63);
    expect(saHz('1')).toBe(261.63);
  });

  it.each(ORIGINAL_SR)('%s kattai (%s) is offset %i semitones', (kattai, _note, offset) => {
    // Same expression as the originals, evaluated the same way.
    expect(saHz(kattai)).toBe(261.63 * 2 ** (offset / 12));
  });

  it('matches the originals\u2019 pitches (C4 = 261.63 Hz, so A is 440.0075 Hz)', () => {
    expect(saHz('1.5')).toBeCloseTo(277.1873, 4);
    expect(saHz('5')).toBeCloseTo(392.0021, 4);
    expect(saHz('6')).toBeCloseTo(440.0075, 4);
    expect(saHz('7')).toBeCloseTo(493.8917, 4);
  });

  it('applies fine tuning in cents exactly as Varnam Practice does', () => {
    for (const fine of [-50, -5, 0, 5, 25, 50])
      expect(saHz('2.5', fine)).toBe(261.63 * 2 ** ((3 + fine / 100) / 12));
    expect(saHz('1', 100)).toBeCloseTo(saHz('1.5'), 10);
  });

  it('rejects an unknown sruti instead of guessing', () => {
    expect(() => saHz('8')).toThrow(/Unknown sruti/);
  });

  it('places swaras by semitone above Sa', () => {
    const sa = saHz('1');
    expect(swaraHz(sa, 0)).toBe(sa);
    expect(swaraHz(sa, 7)).toBeCloseTo(392.0021, 4); // Pa
    expect(swaraHz(sa, 12)).toBe(523.26); // upper Sa
  });
});
