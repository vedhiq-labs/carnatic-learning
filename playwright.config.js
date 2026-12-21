import { defineConfig, devices } from '@playwright/test';

const PORT = 4173;

export default defineConfig({
  testDir: 'tests/e2e',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  // Locally, two workers. On the Windows development PC every loopback
  // connection (to this server and to unrelated ones) can stall for exactly
  // 10 s while several browsers launch at once; an independent probe measured
  // this on 2026-12-15, so it is outside the site. One or two workers avoid it.
  // CI keeps Playwright's default.
  workers: process.env.CI ? undefined : 2,
  reporter: process.env.CI ? [['list'], ['html', { open: 'never' }]] : 'list',
  use: {
    baseURL: `http://127.0.0.1:${PORT}/carnatic-learning/`,
    trace: 'on-first-retry',
  },
  // Desktop, tablet, iPhone and Android. WebKit approximates Safari on iOS;
  // it does not replace testing on a real device (see docs/DEPLOYMENT.md).
  projects: [
    { name: 'desktop-chromium', use: { ...devices['Desktop Chrome'] } },
    { name: 'desktop-webkit', use: { ...devices['Desktop Safari'] } },
    { name: 'iphone', use: { ...devices['iPhone 13'] } },
    { name: 'android', use: { ...devices['Pixel 7'] } },
    { name: 'tablet', use: { ...devices['iPad (gen 7)'] } },
  ],
  webServer: {
    command: 'node scripts/build-site.mjs && node scripts/serve.mjs',
    url: `http://127.0.0.1:${PORT}/carnatic-learning/`,
    reuseExistingServer: !process.env.CI,
    env: { PORT: String(PORT) },
  },
});
