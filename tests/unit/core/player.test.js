import { afterEach, expect, it, vi } from 'vitest';
import { initPlayer } from '../../../assets/js/components/player.js';
import { getAudio } from '../../../assets/js/core/audio.js';
import { saHz } from '../../../assets/js/core/sruti.js';

vi.mock('../../../assets/js/core/audio.js', () => ({ getAudio: vi.fn() }));

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
  vi.clearAllMocks();
});

// Drive the real player, parser and scheduler independently of browser frame rates.
async function setup() {
  vi.useFakeTimers();
  let time = 0;
  let frame;
  vi.stubGlobal('requestAnimationFrame', (fn) => {
    frame = fn;
    return 1;
  });
  vi.stubGlobal('cancelAnimationFrame', () => {
    frame = null;
  });
  vi.stubGlobal('document', { querySelectorAll: () => [], addEventListener: vi.fn() });
  vi.stubGlobal('localStorage', undefined);
  vi.stubGlobal('fetch', async () => ({
    ok: true,
    json: async () => ({ lines: [{ swaras: 'S , R' }], raga: { semitones: [0, 2] } }),
  }));
  const audio = {
    now: () => time,
    resume: vi.fn(),
    silence: vi.fn(),
    click: vi.fn(),
    note: vi.fn(),
    droneCycle: vi.fn((t) => t + 4),
  };
  getAudio.mockReturnValue(audio);
  const controls = {};
  for (const key of ['tempo', 'speed', 'sruti', 'sruti-fine', 'action', 'status', 'count']) {
    controls[key] = Object.assign(new EventTarget(), { value: key === 'speed' ? '2' : '' });
  }
  const sounds = ['click', 'notes', 'drone', 'loop'].map((sound) =>
    Object.assign(new EventTarget(), { dataset: { sound }, setAttribute: vi.fn() }),
  );
  const root = Object.assign(new EventTarget(), {
    dataset: {},
    classList: { toggle: vi.fn() },
    hasAttribute: () => false,
    querySelector: (s) => controls[s.slice(6, -1)] ?? null,
    querySelectorAll: (s) =>
      s === '[data-sound]' ? sounds : [root.querySelector(s)].filter(Boolean),
  });
  const events = [];
  root.addEventListener('player:event', (e) => events.push(e.detail));
  const player = await initPlayer(root);
  function tick(t, ms = 25) {
    time = t;
    vi.advanceTimersByTime(ms);
    frame?.();
  }
  function toggle(key) {
    sounds.find((b) => b.dataset.sound === key).dispatchEvent(new Event('click'));
  }
  return { player, audio, events, tick, controls, toggle };
}

it('schedules ahead on 25 ms ticks but draws only when the audio clock reaches each event', async () => {
  const { player, audio, events, tick, controls } = await setup();
  expect(getAudio).not.toHaveBeenCalled();
  await player.start();
  await player.start();
  expect(audio.resume).toHaveBeenCalledTimes(1);
  tick(0.01, 24);
  expect(events).toEqual([]);
  tick(0.01, 1);
  expect(events).toEqual([{ t: 0.15, lead: 2 }]);
  expect(controls.action.textContent).toBe('Ready');
  tick(0.15);
  expect(controls.action.textContent).toBe('Get ready');
  tick(1.15);
  expect(controls.action.textContent).toBe('Go');
  tick(2);
  expect(events).toHaveLength(2);
  tick(2.01);
  expect(events.slice(1)).toEqual([
    { t: 1.15, lead: 1 },
    { t: 2.15, li: 0, p: 0, x: { i: 0 }, d: 2, m: 1, si: 0 },
    { t: 2.15, b: 0, av: 0, na: 1 },
  ]);
  expect(controls.count.textContent).toBe('Starting');
  tick(2.15);
  expect(controls.count.textContent).toBe('Count 1 of 8');
  tick(5.24);
  expect(audio.click.mock.calls).toEqual([
    [0.15, 'lead'],
    [1.15, 'lead'],
    [2.15, 'clap'],
    [3.15, 'f0'],
    [4.15, 'f1'],
  ]);
  expect(audio.note.mock.calls).toEqual([
    [2.15, 0, 2, saHz()],
    [4.15, 2, 1, saHz()],
  ]);
  expect(player.playing).toBe(true);
  tick(5.26);
  expect(player.playing).toBe(false);
  player.stop();
  expect(audio.silence).toHaveBeenCalledTimes(1);
  expect(controls.count.textContent).toBe('Press Start');
  expect(vi.getTimerCount()).toBe(0);
});

it('repeats at the previous end without a lead-in and cancels pending work on stop', async () => {
  const { player, toggle, tick, events, audio } = await setup();
  toggle('loop');
  await player.start();
  tick(5.09);
  tick(5.11);
  tick(5.14);
  expect(events.slice(-2)).toMatchObject([
    { t: 5.15, p: 0 },
    { t: 5.15, b: 0 },
  ]);
  expect(audio.click).toHaveBeenCalledTimes(6);
  player.stop();
  tick(20, 1000);
  expect(audio.click).toHaveBeenCalledTimes(6);
  expect(vi.getTimerCount()).toBe(0);
});

it('applies mute, drone and pitch live while preserving the event stream', async () => {
  const { player, toggle, tick, events, audio, controls } = await setup();
  await player.start();
  toggle('notes');
  toggle('click');
  tick(2.2);
  expect(events).toHaveLength(4);
  expect(audio.note).not.toHaveBeenCalled();
  expect(audio.click).not.toHaveBeenCalled();
  expect(audio.droneCycle).not.toHaveBeenCalled();
  controls.sruti.value = '2';
  controls.sruti.dispatchEvent(new Event('change'));
  controls['sruti-fine'].value = '10';
  controls['sruti-fine'].dispatchEvent(new Event('input'));
  toggle('drone');
  toggle('notes');
  toggle('click');
  tick(2.23);
  expect(audio.droneCycle).toHaveBeenCalledWith(2.25, saHz('2', 10));
  tick(4.1);
  expect(audio.note.mock.calls).toEqual([[4.15, 2, 1, saHz('2', 10)]]);
  expect(audio.click.mock.calls).toEqual([
    [3.15, 'f0'],
    [4.15, 'f1'],
  ]);
  player.stop();
});

it('defers tempo until restart and stops immediately on speed change', async () => {
  const { player, controls, tick, events, audio } = await setup();
  await player.start();
  controls.tempo.value = '120';
  controls.tempo.dispatchEvent(new Event('input'));
  controls.tempo.dispatchEvent(new Event('change'));
  tick(2.2);
  expect(events[2]).toMatchObject({ t: 2.15, d: 2 });
  controls.speed.checked = true;
  controls.speed.dispatchEvent(new Event('change'));
  expect(player.playing).toBe(false);
  expect(audio.silence).toHaveBeenCalledOnce();
  tick(3);
  await player.start();
  tick(4.2);
  expect(events.slice(4, 7)).toMatchObject([
    { t: 3.15, lead: 2 },
    { t: 3.65, lead: 1 },
    { t: 4.15, m: 2, d: 0.5 },
  ]);
  player.stop();
});

it('remains stopped on audio rejection and allows another start', async () => {
  const { player, audio, controls } = await setup();
  audio.resume.mockRejectedValueOnce(new Error('blocked'));
  await player.start();
  expect(player.playing).toBe(false);
  expect(controls.status.textContent).toBe('Sound is not available in this browser.');
  expect(vi.getTimerCount()).toBe(0);
  await player.start();
  expect(player.playing).toBe(true);
  player.stop();
});
