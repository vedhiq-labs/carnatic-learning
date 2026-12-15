// Theme toggle: any element with [data-theme-toggle]. Saves the choice site-wide.

import { createStore } from '../core/storage.js';

const store = createStore('site');

function sync() {
  const dark = document.documentElement.dataset.theme === 'dark';
  for (const b of document.querySelectorAll('[data-theme-toggle]')) {
    b.setAttribute('aria-pressed', String(dark));
    b.setAttribute('aria-label', dark ? 'Switch to light theme' : 'Switch to dark theme');
    const text = b.querySelector('[data-theme-text]');
    if (text) text.textContent = dark ? 'Light theme' : 'Dark theme';
  }
}

export function initThemeToggle() {
  sync();
  for (const b of document.querySelectorAll('[data-theme-toggle]')) {
    b.addEventListener('click', () => {
      const next = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
      document.documentElement.dataset.theme = next;
      store.set('theme', next);
      sync();
    });
  }
}
