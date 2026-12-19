import { defineConfig, devices } from '@playwright/test';

const PORT = 4323;
export default defineConfig({
  testDir: 'tests/e2e',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  reporter: [['list'], ['html', { open: 'never', outputFolder: 'playwright-report' }]],
  use: { baseURL: `http://localhost:${PORT}/Portfolio/`, trace: 'retain-on-failure' },
  // Always tests the production build served under the real base path.
  webServer: { command: `npm run build && npx astro preview --port ${PORT}`, url: `http://localhost:${PORT}/Portfolio/`, reuseExistingServer: !process.env.CI, timeout: 240_000 },
  projects: [
    { name: 'chromium', use: { ...devices['Desktop Chrome'] } },
    { name: 'firefox', use: { ...devices['Desktop Firefox'] } },
    { name: 'webkit', use: { ...devices['Desktop Safari'] } },
    { name: 'mobile-chromium (Pixel 7 emulation)', use: { ...devices['Pixel 7'] } },
    { name: 'mobile-webkit (iPhone 14 emulation)', use: { ...devices['iPhone 14'] } },
  ],
});
