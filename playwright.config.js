import { defineConfig, devices } from '@playwright/test';

const PORT = Number(process.env.PORT ?? 4173);
if (!Number.isInteger(PORT) || PORT < 1 || PORT > 65535) {
  throw new Error('PORT must be an integer from 1 to 65535');
}

export default defineConfig({
  testDir: 'tests/e2e',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  // Limit concurrent browser launches locally. See docs/SETUP.md for
  // diagnosing intermittent Windows timeouts with a single worker.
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
    // An existing server may be serving a different worktree.
    reuseExistingServer: false,
    env: { PORT: String(PORT) },
  },
});
