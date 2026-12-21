// Practice player: tala strip, hand, notation and audio controls working together.
// Playback follows the original practice apps exactly: a 25 ms scheduler that
// schedules 150 ms ahead on the audio clock, a two-count lead-in, the same synthesis,
// and the same behaviour for control changes (tempo applies from the next start;
// sruti and sound switches apply at once; changing speed stops playback).
//
// Markup contract (DESIGN.md section 7, example in styleguide/index.html):
//   [data-player]            root; data-exercise="url", data-tala="adi",
//                            data-store="module-name", data-loop (repeat by default), data-space
//   [data-hand]              hand figure + [data-action] [data-count] [data-avartanam]
//   [data-tala-strip]        tala strip is rendered here
//   [data-notation]          notation is rendered here
//   [data-start]             start/stop button(s) inside the player
//   [data-player-start=id]   start/stop button(s) elsewhere on the page
//   [data-tempo] range, [data-tempo-step="±n"] buttons, [data-tempo-out]
//   [data-sruti] select, [data-sruti-fine] range, [data-sruti-fine-out]
//   [data-speed] radios (value "1", "2" or "1,2")
//   [data-sound="click|notes|drone|loop"] toggle buttons (aria-pressed)
//   [data-preset-for=id] radios: data-preset-tempo, data-preset-speed, data-preset-tone
//   [data-status] polite live region

import { getAudio } from '../core/audio.js';
import { parseLine, semitoneOf } from '../core/notation.js';
import { buildEvents, SCHEDULER, TEMPO } from '../core/scheduler.js';
import { DEFAULT_SRUTI, FINE_TUNING, saHz, SRUTI, srutiLabel } from '../core/sruti.js';
import { createStore } from '../core/storage.js';
import { actionLabel, beatsOf, TALAS } from '../core/tala.js';
import { createHandSvg, drawHand } from './hand.js';
import { clearNotation, renderNotation, showSwara } from './notation-view.js';
import { renderTalaStrip, showCount } from './tala-strip.js';

const DEFAULTS = Object.freeze({
  bpm: TEMPO.default,
  sruti: DEFAULT_SRUTI,
  fine: FINE_TUNING.default,
  speeds: [1],
  click: true,
  notes: true,
  drone: false,
  loop: false,
  profile: null,
});

const DRONE_RESUME = 0.05; // as in the originals
const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));

export async function initPlayer(root) {
  const $ = (s) => root.querySelector(s);
  const $$ = (s) => [...root.querySelectorAll(s)];
  const store = createStore(root.dataset.store || 'home');
  const st = { ...DEFAULTS, loop: root.hasAttribute('data-loop'), ...store.get('player', {}) };
  const save = () => store.set('player', st);

  // ---- Content ----
  const tala = TALAS[root.dataset.tala || 'adi'];
  const beats = beatsOf(tala.angas);
  let exercise = null;
  let lines = [];
  const notationEl = $('[data-notation]');
  const talaEl = $('[data-tala-strip]');
  if (talaEl) renderTalaStrip(talaEl, tala);
  try {
    const res = await fetch(root.dataset.exercise);
    if (!res.ok) throw new Error(String(res.status));
    exercise = await res.json();
    lines = exercise.lines.map((l) => parseLine(l.swaras));
    if (notationEl) renderNotation(notationEl, exercise, tala);
  } catch {
    if (notationEl) notationEl.textContent = 'The exercise could not be loaded.';
  }

  // ---- Elements ----
  const handBox = $('[data-hand]');
  const handSvg = handBox ? createHandSvg() : null;
  if (handSvg) handBox.prepend(handSvg);
  const actionEls = $$('[data-action]');
  const countEls = $$('[data-count]');
  const avEls = $$('[data-avartanam]');
  const status = $('[data-status]');
  const startBtns = () => [
    ...$$('[data-start]'),
    ...document.querySelectorAll(`[data-player-start="${root.id}"]`),
  ];
  const tempo = $('[data-tempo]');
  const tempoOut = $$('[data-tempo-out]');
  const sruti = $('[data-sruti]');
  const fine = $('[data-sruti-fine]');
  const fineOut = $$('[data-sruti-fine-out]');

  const say = (text) => {
    if (status) status.textContent = text;
  };
  const setText = (els, text) => {
    for (const el of els) el.textContent = text;
  };

  // ---- Controls: reflect stored settings ----
  if (tempo) {
    Object.assign(tempo, { min: TEMPO.min, max: TEMPO.max, step: TEMPO.step });
    tempo.value = st.bpm;
  }
  const showTempo = () => setText(tempoOut, `${st.bpm} bpm`);
  showTempo();
  if (sruti) {
    sruti.innerHTML = SRUTI.map(
      (s) => `<option value="${s.kattai}">${srutiLabel(s)}</option>`,
    ).join('');
    sruti.value = st.sruti;
  }
  const showFine = () => setText(fineOut, `${st.fine > 0 ? '+' : ''}${st.fine} cents`);
  if (fine) {
    Object.assign(fine, { min: FINE_TUNING.min, max: FINE_TUNING.max, step: FINE_TUNING.step });
    fine.value = st.fine;
    showFine();
  }
  for (const r of $$('[data-speed]')) r.checked = r.value === st.speeds.join(',');
  for (const b of $$('[data-sound]')) b.setAttribute('aria-pressed', String(!!st[b.dataset.sound]));
  const applyTone = (radio) => {
    if (radio?.dataset.presetTone) root.dataset.tone = radio.dataset.presetTone;
    else delete root.dataset.tone;
  };
  for (const r of document.querySelectorAll(`[data-preset-for="${root.id}"]`)) {
    r.checked = r.value === st.profile;
    if (r.checked) applyTone(r);
  }

  // ---- Playback state ----
  let audio = null;
  let events = [];
  let ei = 0;
  let endT = 0;
  let droneT = 0;
  let timer = 0;
  let raf = 0;
  let playing = false;
  let lastB = null;
  let lastT = null;
  let wakeLock = null;

  const sa = () => saHz(st.sruti, st.fine);
  const semis = () => exercise.raga.semitones;
  const build = (start, leadIn) =>
    buildEvents({
      lines,
      beats,
      bpm: st.bpm,
      base: exercise.base ?? 1,
      speeds: st.speeds,
      start,
      leadIn,
    });

  function emit(e) {
    root.dispatchEvent(new CustomEvent('player:event', { detail: e }));
  }

  function tick() {
    const now = audio.now();
    const ahead = now + SCHEDULER.lookahead;
    while (ei < events.length && events[ei].t < ahead) {
      const e = events[ei++];
      if (e.lead) {
        if (st.click) audio.click(e.t, 'lead');
      } else if (e.b !== undefined) {
        if (st.click) audio.click(e.t, beats[e.b].a);
      } else if (!e.x.k && st.notes) {
        audio.note(e.t, semitoneOf(e.x, semis()), e.d, sa());
      }
      emit(e);
    }
    if (st.drone) while (droneT < ahead) droneT = audio.droneCycle(droneT, sa());
    if (ei >= events.length && now > endT - SCHEDULER.endTolerance) {
      if (st.loop) {
        ({ events, end: endT } = build(endT, 0));
        ei = 0;
        lastB = lastT = null;
      } else if (now > endT + SCHEDULER.stopAfterEnd) {
        stop();
      }
    }
  }

  function draw() {
    if (!playing) return;
    const now = audio.now();
    let b = null;
    let tk = null;
    let ld = null;
    for (let i = Math.min(ei, events.length) - 1; i >= 0; i--) {
      const e = events[i];
      if (e.t > now) continue;
      if (e.lead && !ld && !b && !tk) ld = e;
      if (e.b !== undefined && !b) b = e;
      if (e.x && !tk) tk = e;
      if (b && tk) break;
    }
    if (ld && !b) {
      setText(actionEls, ld.lead === 2 ? 'Get ready' : 'Go');
      setText(countEls, 'Starting');
    }
    if (b && b !== lastB) {
      lastB = b;
      const beat = beats[b.b];
      if (talaEl) showCount(talaEl, b.b);
      if (handSvg) drawHand(handSvg, beat.a);
      setText(actionEls, actionLabel(beat.a));
      setText(countEls, beat.a === 'wave' ? 'Turn palm up' : `Count ${b.b + 1} of ${beats.length}`);
      setText(avEls, `Avartanam ${b.av + 1} of ${b.na}`);
    }
    if (tk && tk !== lastT) {
      lastT = tk;
      if (notationEl) showSwara(notationEl, tk.li, tk.p);
    }
    raf = requestAnimationFrame(draw);
  }

  function setButtons(on) {
    root.classList.toggle('is-playing', on);
    for (const b of startBtns()) {
      b.setAttribute('aria-pressed', String(on));
      const label = b.querySelector('[data-label]');
      if (label) label.textContent = on ? 'Stop' : 'Start';
    }
  }

  function reset() {
    if (talaEl) showCount(talaEl, -1);
    if (notationEl) clearNotation(notationEl);
    if (handSvg) drawHand(handSvg, 'clap');
    setText(actionEls, 'Ready');
    setText(countEls, 'Press Start');
    setText(avEls, '');
  }

  async function wake() {
    try {
      if ('wakeLock' in navigator && !wakeLock) {
        wakeLock = await navigator.wakeLock.request('screen');
        wakeLock.addEventListener('release', () => {
          wakeLock = null;
        });
      }
    } catch {
      wakeLock = null;
    }
  }

  function unwake() {
    try {
      wakeLock?.release();
    } catch {
      /* ignore */
    }
    wakeLock = null;
  }

  async function start() {
    if (playing || !exercise) return;
    try {
      audio = getAudio();
      await audio.resume();
    } catch {
      say('Sound is not available in this browser.');
      return;
    }
    playing = true;
    setButtons(true);
    wake();
    const t0 = audio.now() + SCHEDULER.startDelay;
    droneT = t0;
    ({ events, end: endT } = build(t0, SCHEDULER.leadIn));
    ei = 0;
    lastB = lastT = null;
    timer = setInterval(tick, SCHEDULER.tickMs);
    raf = requestAnimationFrame(draw);
    say(`Playing at ${st.bpm} bpm`);
  }

  function stop() {
    if (!playing) return;
    playing = false;
    unwake();
    clearInterval(timer);
    cancelAnimationFrame(raf);
    audio?.silence();
    setButtons(false);
    reset();
    say('Stopped');
  }

  const toggle = () => (playing ? stop() : start());
  for (const b of startBtns()) b.addEventListener('click', toggle);

  // ---- Control changes ----
  tempo?.addEventListener('input', () => {
    st.bpm = Number(tempo.value);
    showTempo();
    save();
  });
  tempo?.addEventListener('change', () => {
    if (playing) say(`New tempo ${st.bpm} bpm applies from the next start`);
  });
  for (const b of $$('[data-tempo-step]'))
    b.addEventListener('click', () => {
      st.bpm = clamp(st.bpm + Number(b.dataset.tempoStep), TEMPO.min, TEMPO.max);
      if (tempo) tempo.value = st.bpm;
      showTempo();
      save();
      say(`Tempo ${st.bpm} bpm${playing ? ', from the next start' : ''}`);
    });
  sruti?.addEventListener('change', () => {
    st.sruti = sruti.value;
    save();
  });
  fine?.addEventListener('input', () => {
    st.fine = Number(fine.value);
    showFine();
    save();
  });
  for (const r of $$('[data-speed]'))
    r.addEventListener('change', () => {
      if (!r.checked) return;
      stop();
      st.speeds = r.value.split(',').map(Number);
      save();
    });
  for (const b of $$('[data-sound]'))
    b.addEventListener('click', () => {
      const key = b.dataset.sound;
      st[key] = !st[key];
      b.setAttribute('aria-pressed', String(st[key]));
      if (key === 'drone' && audio) droneT = Math.max(droneT, audio.now() + DRONE_RESUME);
      save();
    });
  for (const r of document.querySelectorAll(`[data-preset-for="${root.id}"]`))
    r.addEventListener('change', () => {
      if (!r.checked) return;
      stop();
      st.profile = r.value;
      applyTone(r);
      st.bpm = clamp(Number(r.dataset.presetTempo) || st.bpm, TEMPO.min, TEMPO.max);
      st.speeds = (r.dataset.presetSpeed || '1').split(',').map(Number);
      if (tempo) tempo.value = st.bpm;
      showTempo();
      for (const s of $$('[data-speed]')) s.checked = s.value === st.speeds.join(',');
      save();
      say(`Settings for ${r.dataset.label || r.value}: ${st.bpm} bpm`);
    });

  if (root.hasAttribute('data-space'))
    document.addEventListener('keydown', (e) => {
      if (e.code !== 'Space' || e.repeat) return;
      if (e.target.closest('input, select, textarea, button, a, [role="tab"], dialog')) return;
      e.preventDefault();
      toggle();
    });

  document.addEventListener('visibilitychange', () => {
    if (playing && document.visibilityState === 'visible') wake();
  });

  reset();
  root.dataset.ready = 'true';
  return {
    start,
    stop,
    get playing() {
      return playing;
    },
  };
}
