// Regression baseline: tala counts and hand actions (originals' beatsOf()).
import { describe, expect, it } from 'vitest';
import {
  actionLabel,
  ANGA_NAMES,
  beatsOf,
  FINGERS,
  SPEEDS,
  TALAS,
} from '../../assets/js/core/tala.js';

describe('Adi tala', () => {
  const beats = beatsOf(TALAS.adi.angas);

  it('is laghu of 4 then two dhrutams: 8 counts', () => {
    expect(TALAS.adi.angas).toEqual([
      ['L', 4],
      ['D', 2],
      ['D', 2],
    ]);
    expect(beats).toHaveLength(8);
  });

  it('counts clap, little, ring, middle, clap, wave, clap, wave', () => {
    expect(beats.map((b) => b.a)).toEqual([
      'clap',
      'f0',
      'f1',
      'f2',
      'clap',
      'wave',
      'clap',
      'wave',
    ]);
    expect(beats.map((b) => b.s)).toEqual([
      'Clap',
      'Little',
      'Ring',
      'Middle',
      'Clap',
      'Wave',
      'Clap',
      'Wave',
    ]);
    expect(beats.map((b) => b.ai)).toEqual([0, 0, 0, 0, 1, 1, 2, 2]);
  });
});

describe('beatsOf (any tala)', () => {
  it('counts fingers from the little finger to the thumb, then repeats', () => {
    const b = beatsOf([['L', 9]]); // sankeerna laghu
    expect(b.map((x) => x.a)).toEqual(['clap', 'f0', 'f1', 'f2', 'f3', 'f4', 'f0', 'f1', 'f2']);
  });

  it('gives an anudhrutam a single clap', () => {
    const b = beatsOf([
      ['L', 7],
      ['A', 1],
      ['D', 2],
    ]);
    expect(b).toHaveLength(10);
    expect(b[7]).toEqual({ a: 'clap', s: 'Clap', ai: 1 });
    expect(b.slice(8).map((x) => x.a)).toEqual(['clap', 'wave']);
  });

  it('thisra laghu: clap and two fingers', () => {
    expect(beatsOf([['L', 3]]).map((x) => x.a)).toEqual(['clap', 'f0', 'f1']);
  });
});

describe('labels', () => {
  it('names each action as the originals do', () => {
    expect(FINGERS).toEqual([
      'Little finger',
      'Ring finger',
      'Middle finger',
      'Index finger',
      'Thumb',
    ]);
    expect(['clap', 'wave', 'f0', 'f2', 'f4'].map(actionLabel)).toEqual([
      'Clap',
      'Wave',
      'Little finger',
      'Middle finger',
      'Thumb',
    ]);
    expect(ANGA_NAMES).toEqual({ L: 'Laghu', D: 'Dhrutam', A: 'Anudhrutam' });
  });

  it('names speeds 1st to 4th for multipliers 1, 2, 4, 8', () => {
    expect(SPEEDS).toEqual({ 1: '1st', 2: '2nd', 4: '3rd', 8: '4th' });
  });
});
