import { defineConfig, devices } from '@playwright/test';

/**
 * Playwright configuration for MBP site E2E tests.
 * Starts the Astro dev server before running tests.
 */
export default defineConfig({
  testDir: './tests/e2e',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  workers: process.env.CI ? 1 : undefined,
  reporter: 'list',

  use: {
    baseURL: 'http://localhost:4321',
    trace: 'on-first-retry',
  },

  projects: [
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'] },
    },
    {
      name: 'mobile-chrome',
      use: { ...devices['Pixel 5'] },
    },
  ],

  /* Start Astro dev server before tests.
   * Astro 7's `astro dev` auto-detects AI-agent shells (via `am-i-vibing`) and
   * silently re-execs itself as a background daemon, so the process Playwright
   * spawns exits immediately and it reports "exited early" even though the
   * server is actually up. ASTRO_DEV_BACKGROUND disables that auto-detection,
   * keeping the server in the foreground so Playwright can supervise it. */
  webServer: {
    command: 'npm run dev',
    url: 'http://localhost:4321',
    reuseExistingServer: !process.env.CI,
    timeout: 60_000,
    env: {
      ASTRO_DEV_BACKGROUND: '1',
    },
  },
});
