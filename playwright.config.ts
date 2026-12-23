import { defineConfig, devices } from '@playwright/test';

const BASE_URL = process.env.BASE_URL ?? 'https://www.jollyanime.com';
const CI = !!process.env.CI;

export default defineConfig({
  testDir: './tests',
  globalSetup: './src/global-setup.ts',
  fullyParallel: true,
  forbidOnly: CI,
  retries: CI ? 2 : 0,
  // Keep this low: the live store rate-limits (HTTP 429) bursts from one IP.
  workers: 1,
  timeout: 60_000,
  expect: { timeout: 10_000 },
  reporter: [
    ['list'],
    ['html', { open: CI ? 'never' : 'on-failure', outputFolder: 'playwright-report' }],
    ['json', { outputFile: 'test-results/results.json' }],
    ['junit', { outputFile: 'test-results/junit.xml' }],
  ],
  use: {
    baseURL: BASE_URL,
    testIdAttribute: 'data-testid',
    // Full Chromium in new headless mode rather than the stripped headless shell: Shopify's
    // bot protection challenges the headless shell far more often.
    channel: 'chromium',
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
    video: 'retain-on-failure',
  },
  projects: [
    { name: 'desktop-chrome', use: { ...devices['Desktop Chrome'] } },
    // Mobile runs the layout-sensitive subset; the full suite on both would double the
    // traffic and trip Shopify's bot protection.
    { name: 'mobile-chrome', use: { ...devices['Pixel 7'] }, grep: /@smoke|@mobile/ },
  ],
});
