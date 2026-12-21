// Regression baseline: Web Audio synthesis parameters (originals' click, note, pluck).
// A recording fake AudioContext captures every node and automation call.
import { describe, expect, it } from 'vitest';
import {
  CLICK,
  createAudio,
  DRONE,
  MASTER_GAIN,
  NOTE,
  STOP_GAP,
  VOLUME,
  volumeGain,
} from '../../assets/js/core/audio.js';

// Compare automation calls with floating-point tolerance on times.
function expectCalls(actual, expected) {
  expect(actual).toHaveLength(expected.length);
  actual.forEach(([kind, v, t], i) => {
    expect(kind).toBe(expected[i][0]);
    expect(v).toBeCloseTo(expected[i][1], 10);
    expect(t).toBeCloseTo(expected[i][2], 10);
  });
}

function param(value = 0) {
  const calls = [];
  return {
    value,
    calls,
    setValueAtTime: (v, t) => calls.push(['set', v, t]),
    exponentialRampToValueAtTime: (v, t) => calls.push(['exp', v, t]),
  };
}

class FakeContext {
  constructor() {
    this.currentTime = 5;
    this.destination = { name: 'destination' };
    this.nodes = [];
    this.resumed = 0;
  }
  node(kind, extra) {
    const n = { kind, connections: [], connect: (to) => n.connections.push(to), ...extra };
    this.nodes.push(n);
    return n;
  }
  createGain() {
    return this.node('gain', { gain: param(1) });
  }
  createOscillator() {
    const n = this.node('osc', { type: 'sine', frequency: param(440), detune: param(0) });
    n.start = (t) => (n.startT = t);
    n.stop = (t) => (n.stopT = t);
    return n;
  }
  createBiquadFilter() {
    return this.node('filter', { type: 'lowpass', frequency: param(350) });
  }
  resume() {
    this.resumed++;
    return Promise.resolve();
  }
}

const make = () => {
  const audio = createAudio(FakeContext);
  return { audio, ctx: audio.ctx, oscs: () => audio.ctx.nodes.filter((n) => n.kind === 'osc') };
};

describe('mix', () => {
  it('master gain is 0.9 and buses follow (v/100)² × scale', () => {
    const { audio } = make();
    expect(MASTER_GAIN).toBe(0.9);
    expect(audio.master.gain.value).toBe(0.9);
    expect(VOLUME.scale).toEqual({ click: 1, notes: 1.6, drone: 2.2 });
    expect(VOLUME.defaults).toEqual({ click: 80, notes: 80, drone: 60 });
    expect(audio.bus.click.gain.value).toBeCloseTo(0.64, 10);
    expect(audio.bus.notes.gain.value).toBeCloseTo(1.024, 10);
    expect(audio.bus.drone.gain.value).toBeCloseTo(0.792, 10);
    expect(volumeGain('notes', 50)).toBeCloseTo(0.4, 10);
    audio.setVolume('click', 100);
    expect(audio.bus.click.gain.value).toBe(1);
  });

  it('stopping mutes the master for 50 ms, then restores it', () => {
    const { audio } = make();
    audio.silence();
    expect(STOP_GAP).toBe(0.05);
    expect(audio.master.gain.calls).toEqual([
      ['set', 0, 5],
      ['set', 0.9, 5.05],
    ]);
  });

  it('resume() resumes the context (called from a user gesture)', async () => {
    const { audio, ctx } = make();
    await audio.resume();
    expect(ctx.resumed).toBe(1);
  });
});

describe('tala clicks', () => {
  it('clap: triangle gliding 1400 → 700 Hz over 50 ms, peak 0.7, decay 90 ms', () => {
    const { audio, oscs } = make();
    audio.click(1, 'clap');
    const [o] = oscs();
    expect(o.type).toBe('triangle');
    expect(o.frequency.calls).toEqual([
      ['set', 1400, 1],
      ['exp', 700, 1.05],
    ]);
    const g = o.connections[0];
    expect(g.gain.calls).toEqual([
      ['set', 0.0001, 1],
      ['exp', 0.7, 1.002],
      ['exp', 0.0001, 1.092],
    ]);
    expect([o.startT, o.stopT]).toEqual([1, 1.15]);
    expect(g.connections[0]).toBe(audio.bus.click);
  });

  it.each([
    ['wave', 520, 0.45, 0.08],
    ['lead', 880, 0.3, 0.06],
    ['f0', 1050, 0.25, 0.04],
    ['f4', 1050, 0.25, 0.04],
  ])('%s: sine %i Hz, peak %f, decay %f', (a, freq, peak, decay) => {
    const { audio, oscs } = make();
    audio.click(2, a);
    const [o] = oscs();
    expect(o.type).toBe('sine');
    expect(o.frequency.value).toBe(freq);
    expect(o.connections[0].gain.calls).toEqual([
      ['set', 0.0001, 2],
      ['exp', peak, 2.002],
      ['exp', 0.0001, 2 + 0.002 + decay],
    ]);
  });

  it('keeps the original parameter table', () => {
    expect(CLICK.stopAfter).toBe(0.15);
    expect(CLICK.clap).toEqual({
      type: 'triangle',
      from: 1400,
      to: 700,
      glide: 0.05,
      attack: 0.002,
      peak: 0.7,
      decay: 0.09,
    });
  });
});

describe('swara voice', () => {
  it('two sawtooths detuned 0 and 4 cents through a 2200 Hz low-pass', () => {
    const { audio, ctx, oscs } = make();
    audio.note(3, 7, 1, 261.63);
    const os = oscs();
    expect(os.map((o) => [o.type, o.detune.value])).toEqual([
      ['sawtooth', 0],
      ['sawtooth', 4],
    ]);
    expect(os[0].frequency.value).toBe(261.63 * 2 ** (7 / 12));
    expect(os.map((o) => [o.startT, o.stopT])).toEqual([
      [3, 4.08],
      [3, 4.08],
    ]);
    const lp = ctx.nodes.find((n) => n.kind === 'filter');
    expect([lp.type, lp.frequency.value]).toEqual(['lowpass', 2200]);
    const g = lp.connections[0];
    expectCalls(g.gain.calls, [
      ['set', 0.0001, 3],
      ['exp', 0.09, 3.02],
      ['set', 0.09, 3.97],
      ['exp', 0.0001, 4.06],
    ]);
    expect(g.connections[0]).toBe(audio.bus.notes);
    expect(NOTE).toMatchObject({ peak: 0.09, attack: 0.02, release: 0.06, tail: 0.08 });
  });

  it('short notes hold for at least 30 ms', () => {
    const { audio, ctx } = make();
    audio.note(0, 0, 0.04, 261.63);
    const g = ctx.nodes.find((n) => n.kind === 'filter').connections[0];
    expect(g.gain.calls[2]).toEqual(['set', 0.09, 0.03]);
  });
});

describe('thambura drone', () => {
  it('plucks Pa, Sa, Sa, lower Sa 0.55 s apart, every 2.4 s, an octave down', () => {
    const { audio, oscs } = make();
    const next = audio.droneCycle(10, 200);
    expect(next).toBe(12.4);
    const os = oscs();
    expect(os).toHaveLength(8); // two partials per pluck
    const fund = os.filter((o) => o.type === 'sawtooth');
    expect(fund.map((o) => o.startT)).toEqual([10, 10.55, 11.1, 11.65]);
    const semis = [7, 12, 12, 0];
    expect(fund.map((o) => o.frequency.value)).toEqual(semis.map((s) => (200 * 2 ** (s / 12)) / 2));
    const upper = os.filter((o) => o.type === 'triangle');
    expect(upper[0].frequency.value).toBeCloseTo(((200 * 2 ** (7 / 12)) / 2) * 2.003, 10);
    for (const o of fund) expect(o.stopT - o.startT).toBeCloseTo(3.2, 9);
    expect(DRONE).toMatchObject({
      pattern: [-5, 0, 0, -12],
      transpose: 12,
      lowpass: 1600,
      peak: 0.06,
      decay: 3,
    });
  });
});
