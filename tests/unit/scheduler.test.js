// Regression baseline: playback event timing (originals' build() and tick()).
import { describe, expect, it } from 'vitest';
import { parseLine } from '../../assets/js/core/notation.js';
import { buildEvents, countSeconds, SCHEDULER, TEMPO } from '../../assets/js/core/scheduler.js';
import { beatsOf, TALAS } from '../../assets/js/core/tala.js';

const beats = beatsOf(TALAS.adi.angas);
const lines = ["S R G M P D N S'", "S' N D P M G R S"].map(parseLine);

const kinds = (ev) => ({
  lead: ev.filter((e) => e.lead),
  counts: ev.filter((e) => e.b !== undefined),
  swaras: ev.filter((e) => e.x),
});

describe('scheduler constants', () => {
  it('wakes every 25 ms and schedules 150 ms ahead, starting 150 ms after Start', () => {
    expect(SCHEDULER).toMatchObject({ tickMs: 25, lookahead: 0.15, startDelay: 0.15, leadIn: 2 });
    expect(SCHEDULER).toMatchObject({ endTolerance: 0.05, stopAfterEnd: 0.1 });
  });

  it('tempo runs from 30 to 120 bpm in steps of 2, default 60 (originals)', () => {
    expect(TEMPO).toEqual({ min: 30, max: 120, step: 2, default: 60 });
  });

  it('one count lasts 60 / bpm seconds', () => {
    expect(countSeconds(60)).toBe(1);
    expect(countSeconds(120)).toBe(0.5);
    expect(countSeconds(30)).toBe(2);
  });
});

describe('buildEvents', () => {
  it('first speed at 60 bpm: lead-in, then one swara per count over two avartanams', () => {
    const { events, end } = buildEvents({ lines, beats, bpm: 60, start: 10 });
    const { lead, counts, swaras } = kinds(events);
    expect(lead.map((e) => [e.t, e.lead])).toEqual([
      [10, 2],
      [11, 1],
    ]);
    expect(swaras).toHaveLength(16);
    expect(swaras.map((e) => e.t)).toEqual(Array.from({ length: 16 }, (_, j) => 12 + j));
    expect(swaras.every((e) => e.d === 1 && e.m === 1 && e.si === 0)).toBe(true);
    expect(counts.map((e) => e.t)).toEqual(Array.from({ length: 16 }, (_, b) => 12 + b));
    expect(counts.map((e) => e.b)).toEqual([0, 1, 2, 3, 4, 5, 6, 7, 0, 1, 2, 3, 4, 5, 6, 7]);
    expect(counts.map((e) => e.av)).toEqual([0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 1, 1, 1, 1, 1, 1]);
    expect(counts.every((e) => e.na === 2)).toBe(true);
    expect(end).toBe(28);
  });

  it('second speed plays the exercise twice in the same number of counts', () => {
    const { events, end } = buildEvents({ lines, beats, bpm: 60, speeds: [2], start: 0 });
    const { counts, swaras } = kinds(events);
    expect(swaras).toHaveLength(32);
    expect(swaras.map((e) => e.t)).toEqual(Array.from({ length: 32 }, (_, j) => 2 + j * 0.5));
    expect(swaras.every((e) => e.d === 0.5)).toBe(true);
    expect(counts).toHaveLength(16);
    expect(end).toBe(18);
  });

  it('first then second speed run back to back', () => {
    const { events, end } = buildEvents({ lines, beats, bpm: 60, speeds: [1, 2], start: 0 });
    const { counts, swaras } = kinds(events);
    expect(swaras).toHaveLength(48);
    expect(swaras[15]).toMatchObject({ t: 17, m: 1, si: 0 });
    expect(swaras[16]).toMatchObject({ t: 18, m: 2, si: 1, d: 0.5 });
    expect(counts).toHaveLength(32);
    expect(counts[31].na).toBe(4);
    expect(end).toBe(34);
  });

  it('scales with tempo: 120 bpm halves every interval', () => {
    const { events } = buildEvents({ lines, beats, bpm: 120, start: 0 });
    const { lead, counts } = kinds(events);
    expect(lead.map((e) => e.t)).toEqual([0, 0.5]);
    expect(counts.slice(0, 3).map((e) => e.t)).toEqual([1, 1.5, 2]);
  });

  it('holds a swara through following karvai commas', () => {
    const { events } = buildEvents({
      lines: [parseLine('S , , R')],
      beats: beatsOf([['L', 4]]),
      bpm: 60,
      start: 0,
      leadIn: 0,
    });
    const sw = kinds(events).swaras;
    expect(sw.map((e) => [e.x.k ? ',' : e.x.i, e.d])).toEqual([
      [0, 3],
      [',', 2],
      [',', 1],
      [1, 1],
    ]);
  });

  it('respects base: two swaras per count halves swara length, not count length', () => {
    const { events } = buildEvents({ lines, beats, bpm: 60, base: 2, start: 0, leadIn: 0 });
    const { counts, swaras } = kinds(events);
    expect(swaras[1].t).toBe(0.5);
    expect(counts).toHaveLength(8);
  });

  it('a loop rebuild with no lead-in starts counting immediately', () => {
    const { events } = buildEvents({ lines, beats, bpm: 60, start: 28, leadIn: 0 });
    expect(events[0]).toMatchObject({ t: 28 });
    expect(kinds(events).lead).toHaveLength(0);
  });

  it('orders events by time', () => {
    const { events } = buildEvents({ lines, beats, bpm: 72, speeds: [1, 2], start: 3 });
    for (let i = 1; i < events.length; i++)
      expect(events[i].t).toBeGreaterThanOrEqual(events[i - 1].t);
  });
});
