// Storage isolation: every key is vedhiq.carnatic.<module>.<key>.
import { describe, expect, it } from 'vitest';
import { createStore, NAMESPACE, storageKey } from '../../assets/js/core/storage.js';

class MemoryStorage {
  constructor() {
    this.map = new Map();
  }
  getItem(k) {
    return this.map.has(k) ? this.map.get(k) : null;
  }
  setItem(k, v) {
    this.map.set(k, String(v));
  }
  removeItem(k) {
    this.map.delete(k);
  }
}

describe('storage keys', () => {
  it('are namespaced by module', () => {
    expect(NAMESPACE).toBe('vedhiq.carnatic');
    expect(storageKey('home', 'player')).toBe('vedhiq.carnatic.home.player');
    expect(storageKey('site', 'theme')).toBe('vedhiq.carnatic.site.theme');
  });

  it('reject names that could escape the namespace', () => {
    for (const bad of ['', 'Home', 'a.b', '../x', 'a b'])
      expect(() => storageKey(bad, 'k')).toThrow();
    expect(() => storageKey('home', 'a.b')).toThrow();
  });
});

describe('createStore', () => {
  it('keeps modules isolated from each other', () => {
    const mem = new MemoryStorage();
    const a = createStore('varnam', mem);
    const b = createStore('tala', mem);
    a.set('player', { bpm: 72 });
    b.set('player', { bpm: 40 });
    expect(a.get('player')).toEqual({ bpm: 72 });
    expect(b.get('player')).toEqual({ bpm: 40 });
    expect([...mem.map.keys()].sort()).toEqual([
      'vedhiq.carnatic.tala.player',
      'vedhiq.carnatic.varnam.player',
    ]);
    b.remove('player');
    expect(b.get('player', 'none')).toBe('none');
    expect(a.get('player')).toEqual({ bpm: 72 });
  });

  it('never reads the original apps\u2019 un-namespaced keys', () => {
    const mem = new MemoryStorage();
    mem.setItem('talaPrac', '{"bpm":99}');
    expect(createStore('home', mem).get('player', null)).toBeNull();
  });

  it('survives corrupt data and blocked storage', () => {
    const mem = new MemoryStorage();
    mem.setItem('vedhiq.carnatic.home.player', '{oops');
    expect(createStore('home', mem).get('player', 'fallback')).toBe('fallback');
    const blocked = {
      getItem() {
        throw new Error('blocked');
      },
      setItem() {
        throw new Error('blocked');
      },
      removeItem() {
        throw new Error('blocked');
      },
    };
    const s = createStore('home', blocked);
    expect(() => s.set('x', 1)).not.toThrow();
    expect(s.get('x', 2)).toBe(2);
  });
});
