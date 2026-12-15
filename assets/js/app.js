// Entry point for every page: <script type="module" src="…/assets/js/app.js"></script>.
// Finds components by their data attributes and starts them (DESIGN.md section 6).

import { initDialogs } from './components/dialog.js';
import { initPlayer } from './components/player.js';
import { initSrutiSelect } from './components/sruti-select.js';
import { initSwaraPicker } from './components/swara-picker.js';
import { initTabs } from './components/tabs.js';
import { initThemeToggle } from './components/theme-toggle.js';

initThemeToggle();
initTabs();
initDialogs();
for (const el of document.querySelectorAll('[data-sruti-select]')) initSrutiSelect(el);
for (const el of document.querySelectorAll('[data-swara-picker]')) initSwaraPicker(el);
for (const el of document.querySelectorAll('[data-player]')) initPlayer(el);
