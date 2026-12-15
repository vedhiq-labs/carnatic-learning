// Web Audio synthesis, ported unchanged from the original practice apps.
// Sound starts only after a user gesture (browser autoplay rules): call resume()
// from a click or key handler. Regression tests: tests/unit/audio.test.js.
// Note: behaviour with the iPhone silent switch, in the background or on the lock
// screen has NOT been verified on real devices (AGENTS.md section 4).

export const MASTER_GAIN = 0.9;
export const STOP_GAP = 0.05; // master is muted for this long when stopping

export const VOLUME = Object.freeze({
  scale: Object.freeze({ click: 1, notes: 1.6, drone: 2.2 }),
  defaults: Object.freeze({ click: 80, notes: 80, drone: 60 }),
});

/** Bus gain for a 0 to 100 volume setting: (v / 100)² × scale. */
export function volumeGain(bus, value) {
  return (value / 100) ** 2 * VOLUME.scale[bus];
}

export const CLICK = Object.freeze({
  stopAfter: 0.15,
  clap: {
    type: 'triangle',
    from: 1400,
    to: 700,
    glide: 0.05,
    attack: 0.002,
    peak: 0.7,
    decay: 0.09,
  },
  wave: { type: 'sine', freq: 520, attack: 0.002, peak: 0.45, decay: 0.08 },
  lead: { type: 'sine', freq: 880, attack: 0.002, peak: 0.3, decay: 0.06 },
  finger: { type: 'sine', freq: 1050, attack: 0.002, peak: 0.25, decay: 0.04 },
});

// Harmonium-like swara voice: two detuned saws through a low-pass filter.
export const NOTE = Object.freeze({
  type: 'sawtooth',
  detune: [0, 4],
  lowpass: 2200,
  peak: 0.09,
  attack: 0.02,
  release: 0.06,
  tail: 0.08,
});

// Thambura drone: Pa, Sa, Sa, lower Sa plucked every 2.4 s.
export const DRONE = Object.freeze({
  pattern: [-5, 0, 0, -12],
  transpose: 12,
  spacing: 0.55,
  cycle: 2.4,
  lowpass: 1600,
  partials: [
    [1, 'sawtooth'],
    [2.003, 'triangle'],
  ],
  attack: 0.01,
  peak: 0.06,
  decay: 3,
  stopAfter: 3.2,
});

function envelope(g, t, attack, peak, decay) {
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(peak, t + attack);
  g.gain.exponentialRampToValueAtTime(0.0001, t + attack + decay);
}

/**
 * Create the shared audio graph. `Ctor` defaults to the browser's AudioContext;
 * tests pass a recording fake.
 */
export function createAudio(Ctor = globalThis.AudioContext || globalThis.webkitAudioContext) {
  const ctx = new Ctor();
  const master = ctx.createGain();
  master.gain.value = MASTER_GAIN;
  master.connect(ctx.destination);
  const bus = {};
  for (const key of Object.keys(VOLUME.scale)) {
    bus[key] = ctx.createGain();
    bus[key].gain.value = volumeGain(key, VOLUME.defaults[key]);
    bus[key].connect(master);
  }

  return {
    ctx,
    master,
    bus,
    now: () => ctx.currentTime,
    resume: () => ctx.resume(),

    setVolume(key, value) {
      bus[key].gain.value = volumeGain(key, value);
    },

    /** Tala click: a = 'clap' | 'wave' | 'lead' | 'f0'…'f4'. */
    click(t, a) {
      const p = CLICK[a] ?? CLICK.finger;
      const o = ctx.createOscillator();
      const g = ctx.createGain();
      o.connect(g);
      g.connect(bus.click);
      o.type = p.type;
      if (p.from) {
        o.frequency.setValueAtTime(p.from, t);
        o.frequency.exponentialRampToValueAtTime(p.to, t + p.glide);
      } else {
        o.frequency.value = p.freq;
      }
      envelope(g, t, p.attack, p.peak, p.decay);
      o.start(t);
      o.stop(t + CLICK.stopAfter);
    },

    /** Swara at `semi` semitones above Sa (Hz), lasting d seconds. */
    note(t, semi, d, sa) {
      const f = sa * 2 ** (semi / 12);
      const g = ctx.createGain();
      const lp = ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.value = NOTE.lowpass;
      lp.connect(g);
      g.connect(bus.notes);
      for (const c of NOTE.detune) {
        const o = ctx.createOscillator();
        o.type = NOTE.type;
        o.frequency.value = f;
        o.detune.value = c;
        o.connect(lp);
        o.start(t);
        o.stop(t + d + NOTE.tail);
      }
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(NOTE.peak, t + NOTE.attack);
      g.gain.setValueAtTime(NOTE.peak, t + Math.max(0.03, d - 0.03));
      g.gain.exponentialRampToValueAtTime(0.0001, t + d + NOTE.release);
    },

    /** One thambura string at `semi` semitones above Sa, an octave down. */
    pluck(t, semi, sa) {
      const f = (sa * 2 ** (semi / 12)) / 2;
      const g = ctx.createGain();
      const lp = ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.value = DRONE.lowpass;
      lp.connect(g);
      g.connect(bus.drone);
      for (const [mult, type] of DRONE.partials) {
        const o = ctx.createOscillator();
        o.type = type;
        o.frequency.value = f * mult;
        o.connect(lp);
        o.start(t);
        o.stop(t + DRONE.stopAfter);
      }
      envelope(g, t, DRONE.attack, DRONE.peak, DRONE.decay);
    },

    /** Schedule one drone cycle starting at t; returns the next cycle's start. */
    droneCycle(t, sa) {
      DRONE.pattern.forEach((s, i) => this.pluck(t + i * DRONE.spacing, s + DRONE.transpose, sa));
      return t + DRONE.cycle;
    },

    /** Cut everything already scheduled, then restore the master level. */
    silence() {
      const now = ctx.currentTime;
      master.gain.setValueAtTime(0, now);
      master.gain.setValueAtTime(MASTER_GAIN, now + STOP_GAP);
    },
  };
}

let shared = null;
/** One AudioContext per page, created on first use (inside a user gesture). */
export function getAudio() {
  if (!shared) shared = createAudio();
  return shared;
}
