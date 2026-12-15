import { expect, test } from '@playwright/test';

test.describe('homepage', () => {
  test('loads under the GitHub Pages sub-path without errors or outside requests', async ({
    page,
    baseURL,
  }) => {
    const origin = new URL(baseURL).origin;
    const problems = [];
    page.on('console', (m) => m.type() === 'error' && problems.push(`console: ${m.text()}`));
    page.on('pageerror', (e) => problems.push(`pageerror: ${e.message}`));
    page.on('requestfailed', (r) => problems.push(`failed: ${r.url()}`));
    page.on('response', (r) => r.status() >= 400 && problems.push(`${r.status()}: ${r.url()}`));
    page.on('request', (r) => {
      const url = r.url();
      if (!url.startsWith(origin) && !url.startsWith('data:')) problems.push(`external: ${url}`);
    });

    await page.goto('./');

    await expect(page).toHaveTitle(/Carnatic Learning/);
    await expect(page.getByRole('heading', { level: 1, name: 'Ready to practise?' })).toBeVisible();
    await expect(page.locator('[data-player]')).toHaveAttribute('data-ready', 'true');
    await expect(page.locator('.notation-line')).toHaveCount(2);
    expect(problems).toEqual([]);
  });

  test('stylesheets and fonts load from relative paths', async ({ page }) => {
    await page.goto('./');
    const band = await page
      .locator('.player-band')
      .evaluate((el) => getComputedStyle(el).backgroundColor);
    expect(band).toBe('rgb(255, 194, 26)');
    await page.evaluate(() => document.fonts.ready);
    const fonts = await page.evaluate(() =>
      [...document.fonts].filter((f) => f.status === 'loaded').map((f) => f.family),
    );
    expect(fonts.join()).toMatch(/Baloo 2/);
    expect(fonts.join()).toMatch(/Atkinson Hyperlegible Next/);
  });

  test('has no horizontal overflow at this viewport', async ({ page }) => {
    await page.goto('./');
    const { scroll, client } = await page.evaluate(() => ({
      scroll: document.documentElement.scrollWidth,
      client: document.documentElement.clientWidth,
    }));
    expect(scroll).toBeLessThanOrEqual(client);
  });

  test('readable in both portrait and landscape', async ({ page, isMobile }) => {
    test.skip(!isMobile, 'orientation applies to phone and tablet projects');
    await page.goto('./');
    const size = page.viewportSize();
    for (const vp of [size, { width: size.height, height: size.width }]) {
      await page.setViewportSize(vp);
      const h1 = page.getByRole('heading', { level: 1 });
      await expect(h1).toBeInViewport();
      const fontSize = await h1.evaluate((el) => parseFloat(getComputedStyle(el).fontSize));
      expect(fontSize).toBeGreaterThanOrEqual(28);
      const swara = await page
        .locator('.notation-swaras')
        .first()
        .evaluate((el) => parseFloat(getComputedStyle(el).fontSize));
      expect(swara).toBeGreaterThanOrEqual(24);
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth > document.documentElement.clientWidth,
      );
      expect(overflow).toBe(false);
    }
  });

  test('follows the system dark mode', async ({ page }) => {
    await page.emulateMedia({ colorScheme: 'dark' });
    await page.goto('./');
    const bg = await page.evaluate(() => getComputedStyle(document.body).backgroundColor);
    expect(bg).toBe('rgb(23, 18, 58)');
  });
});
