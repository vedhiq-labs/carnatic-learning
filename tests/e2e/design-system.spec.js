// Design system behaviour in real browsers (DESIGN.md sections 6 to 9 and 13).
import { expect, test } from '@playwright/test';
import { audit } from './support/audit.js';

const PAGES = { home: './', styleguide: './styleguide/' };
const hasWebAudio = (page) =>
  page.evaluate(() => 'AudioContext' in window || 'webkitAudioContext' in window);
// Playwright's WebKit build for Windows has no Web Audio; Safari on iOS and macOS does.
const needsAudio = async (page) =>
  test.skip(!(await hasWebAudio(page)), 'this browser build has no Web Audio');
const startButton = (page) =>
  page.locator('[data-start]:visible, [data-player-start]:visible').first();

test.describe('accessibility audit', () => {
  for (const [name, path] of Object.entries(PAGES)) {
    for (const theme of ['light', 'dark']) {
      test(`${name}, ${theme}: contrast, 44px targets and no overflow`, async ({ page }) => {
        await page.emulateMedia({ colorScheme: theme, reducedMotion: 'reduce' });
        await page.goto(path);
        await expect(page.locator('[data-player]').first()).toHaveAttribute('data-ready', 'true');
        await page.evaluate(() => document.fonts.ready);
        const result = await page.evaluate(audit);
        expect(result.contrast).toEqual([]);
        expect(result.targets).toEqual([]);
        expect(result.overflow).toEqual([]);
      });
    }
  }
});

test.describe('keyboard', () => {
  test('the first Tab reaches the skip link, which moves focus to main', async ({
    page,
    isMobile,
    browserName,
  }) => {
    test.skip(isMobile, 'touch devices have no Tab key');
    test.skip(browserName === 'webkit', 'Safari tabs to links only with Option+Tab');
    await page.goto('./');
    await page.keyboard.press('Tab');
    const skip = page.getByRole('link', { name: 'Skip to content' });
    await expect(skip).toBeFocused();
    await expect(skip).toBeInViewport();
    await page.keyboard.press('Enter');
    await expect(page.locator('#main')).toBeFocused();
  });

  test('focus is visible on controls', async ({ page, isMobile }) => {
    test.skip(isMobile, 'touch devices have no Tab key');
    await page.goto('./');
    await page.locator('#tempo').focus();
    await page.keyboard.press('Shift+Tab');
    const outline = await page.evaluate(() => {
      const s = getComputedStyle(document.activeElement);
      return { style: s.outlineStyle, width: parseFloat(s.outlineWidth) };
    });
    expect(outline.style).toBe('solid');
    expect(outline.width).toBeGreaterThanOrEqual(3);
  });

  test('tabs follow the WAI-ARIA pattern', async ({ page, isMobile }) => {
    test.skip(isMobile, 'keyboard pattern');
    await page.goto(PAGES.styleguide);
    const first = page.getByRole('tab', { name: 'Learners' });
    await first.focus();
    await page.keyboard.press('ArrowRight');
    await expect(page.getByRole('tab', { name: 'Parents' })).toBeFocused();
    await expect(page.getByRole('tab', { name: 'Parents' })).toHaveAttribute(
      'aria-selected',
      'true',
    );
    await expect(page.getByRole('tabpanel')).toContainText('Practice at home');
    await page.keyboard.press('End');
    await expect(page.getByRole('tab', { name: 'Teachers' })).toHaveAttribute(
      'aria-selected',
      'true',
    );
    await page.keyboard.press('Home');
    await expect(first).toHaveAttribute('aria-selected', 'true');
  });

  test('dialog traps focus, closes with Escape and returns focus', async ({ page }) => {
    await page.goto('./');
    const opener = page.getByRole('button', { name: 'How to keep Adi tala' });
    await opener.click();
    const dialog = page.getByRole('dialog', { name: 'How to keep Adi tala' });
    await expect(dialog).toBeVisible();
    expect(await page.evaluate(() => !!document.activeElement.closest('dialog'))).toBe(true);
    await page.keyboard.press('Escape');
    await expect(dialog).toBeHidden();
    await expect(opener).toBeFocused();
  });
});

test.describe('theme', () => {
  test('toggle switches theme, is saved under the site namespace and survives reload', async ({
    page,
  }) => {
    await page.emulateMedia({ colorScheme: 'light' });
    await page.goto('./');
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
    const toggle = page.locator('[data-theme-toggle]:visible').first();
    await toggle.click();
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
    await expect(toggle).toHaveAttribute('aria-pressed', 'true');
    expect(await page.evaluate(() => localStorage.getItem('vedhiq.carnatic.site.theme'))).toBe(
      '"dark"',
    );
    await page.reload();
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
    const bg = await page.evaluate(() => getComputedStyle(document.body).backgroundColor);
    expect(bg).toBe('rgb(23, 18, 58)');
  });

  test('reduced motion collapses every duration', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('./');
    const d = await page.evaluate(() =>
      getComputedStyle(document.documentElement).getPropertyValue('--duration-base').trim(),
    );
    expect(d).toBe('0ms');
  });
});

test.describe('practice player', () => {
  test('starts from a user gesture, highlights counts and swaras, and stops cleanly', async ({
    page,
  }) => {
    await page.goto('./');
    const player = page.locator('#player');
    await expect(player).toHaveAttribute('data-ready', 'true');
    await needsAudio(page);
    const start = startButton(page);
    await start.click();
    await expect(start).toHaveAttribute('aria-pressed', 'true');
    await expect(player.locator('[data-status]')).toHaveText(/Playing/);
    await expect(player.locator('.tala-cell.is-on')).toHaveCount(1, { timeout: 5000 });
    await expect(player.locator('.sw.is-on')).toHaveCount(1, { timeout: 5000 });
    await start.click();
    await expect(start).toHaveAttribute('aria-pressed', 'false');
    await expect(player.locator('.tala-cell.is-on, .sw.is-on')).toHaveCount(0);
    await expect(player.locator('[data-action]')).toHaveText('Ready');
  });

  test('keeps exact musical timing: counts every 60/bpm seconds after a 2-count lead-in', async ({
    page,
  }) => {
    await page.goto('./');
    const player = page.locator('#player');
    await expect(player).toHaveAttribute('data-ready', 'true');
    await needsAudio(page);
    // 120 bpm via the Faster button (30 steps of 2 from 60).
    await page.evaluate(() => {
      const t = document.querySelector('#tempo');
      t.value = '120';
      t.dispatchEvent(new Event('input', { bubbles: true }));
    });
    await page.evaluate(() => {
      window.__events = [];
      document
        .querySelector('#player')
        .addEventListener('player:event', (e) => window.__events.push(e.detail));
    });
    const start = startButton(page);
    await start.click();
    await page.waitForFunction(() => window.__events.filter((e) => e.b !== undefined).length >= 6);
    await start.click();
    const ev = await page.evaluate(() => window.__events);
    const lead = ev.filter((e) => e.lead);
    const counts = ev.filter((e) => e.b !== undefined);
    const swaras = ev.filter((e) => e.x);
    expect(lead.map((e) => e.lead)).toEqual([2, 1]);
    expect(lead[1].t - lead[0].t).toBeCloseTo(0.5, 9);
    expect(counts[0].t - lead[0].t).toBeCloseTo(1, 9);
    for (let i = 1; i < counts.length; i++)
      expect(counts[i].t - counts[i - 1].t).toBeCloseTo(0.5, 9);
    expect(counts.slice(0, 6).map((e) => e.b)).toEqual([0, 1, 2, 3, 4, 5]);
    expect(swaras[0].t).toBeCloseTo(counts[0].t, 9);
    expect(swaras[0].d).toBeCloseTo(0.5, 9);
  });

  test('profiles set tempo, speed and tone; settings stay in the home namespace', async ({
    page,
  }) => {
    await page.goto('./');
    await expect(page.locator('#player')).toHaveAttribute('data-ready', 'true');
    await page.getByRole('radio', { name: 'A child, with a parent' }).check();
    await expect(page.locator('#player')).toHaveAttribute('data-tone', 'playful');
    await expect(page.locator('[data-tempo-out]')).toHaveText('50 bpm');
    await page.getByRole('radio', { name: 'Musician' }).check();
    await expect(page.locator('#player')).not.toHaveAttribute('data-tone', 'playful');
    await expect(page.locator('[data-tempo-out]')).toHaveText('80 bpm');
    await expect(page.locator('[data-speed][value="1,2"]')).toBeChecked();
    const keys = await page.evaluate(() => Object.keys(localStorage));
    expect(keys.every((k) => k.startsWith('vedhiq.carnatic.'))).toBe(true);
    const saved = await page.evaluate(() =>
      JSON.parse(localStorage.getItem('vedhiq.carnatic.home.player')),
    );
    expect(saved).toMatchObject({ bpm: 80, speeds: [1, 2], profile: 'musician' });
    await page.reload();
    await expect(page.locator('[data-tempo-out]')).toHaveText('80 bpm');
  });

  test('tempo buttons step by 2 within 30 to 120 bpm', async ({ page }) => {
    await page.goto('./');
    await expect(page.locator('#player')).toHaveAttribute('data-ready', 'true');
    const slower = page.getByRole('button', { name: 'Slower' });
    for (let i = 0; i < 20; i++) await slower.click();
    await expect(page.locator('[data-tempo-out]')).toHaveText('30 bpm');
    await page.getByRole('button', { name: 'Faster' }).click();
    await expect(page.locator('[data-tempo-out]')).toHaveText('32 bpm');
    await expect(page.locator('#tempo')).toHaveValue('32');
  });

  test('sruti select offers the twelve kattai settings, 1.5 by default', async ({ page }) => {
    await page.goto('./');
    await expect(page.locator('#player')).toHaveAttribute('data-ready', 'true');
    const options = page.locator('#sruti option');
    await expect(options).toHaveCount(12);
    await expect(page.locator('#sruti')).toHaveValue('1.5');
    await expect(options.nth(1)).toHaveText('1.5 kattai (C♯)');
  });

  test('Space starts and stops practice', async ({ page, isMobile }) => {
    test.skip(isMobile, 'keyboard shortcut');
    await page.goto('./');
    await expect(page.locator('#player')).toHaveAttribute('data-ready', 'true');
    await needsAudio(page);
    await page.locator('h1').click();
    await page.keyboard.press('Space');
    await expect(page.locator('#player [data-start]')).toHaveAttribute('aria-pressed', 'true');
    await page.keyboard.press('Space');
    await expect(page.locator('#player [data-start]')).toHaveAttribute('aria-pressed', 'false');
  });
});

test.describe('without Web Audio', () => {
  test('Start explains that sound is unavailable and stays stopped', async ({ page }) => {
    await page.addInitScript(() => {
      delete window.AudioContext;
      delete window.webkitAudioContext;
    });
    await page.goto('./');
    await expect(page.locator('#player')).toHaveAttribute('data-ready', 'true');
    const start = startButton(page);
    await start.click();
    await expect(page.locator('#player [data-status]')).toHaveText(
      'Sound is not available in this browser.',
    );
    await expect(start).toHaveAttribute('aria-pressed', 'false');
  });
});

test.describe('styleguide', () => {
  test('shows calm and playful players and the swara picker', async ({ page }) => {
    await page.goto(PAGES.styleguide);
    await expect(page.locator('#sg-player-playful')).toHaveAttribute('data-ready', 'true');
    const calm = await page
      .locator('#sg-player .tala-cell')
      .first()
      .evaluate((el) => parseFloat(getComputedStyle(el).borderTopLeftRadius));
    const playful = await page
      .locator('#sg-player-playful .tala-cell')
      .first()
      .evaluate((el) => parseFloat(getComputedStyle(el).borderTopLeftRadius));
    expect(playful).toBeGreaterThan(calm);
    const picker = page.locator('[data-swara-picker] .swara-btn');
    await expect(picker).toHaveCount(8);
    await picker.nth(2).click();
    await expect(picker.nth(2)).toHaveAttribute('aria-pressed', 'true');
    await expect(page.locator('#sg-sruti option')).toHaveCount(12);
  });
});
