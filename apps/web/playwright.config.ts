import { defineConfig } from '@playwright/test';

export default defineConfig({
  testDir: './e2e',
  timeout: 120_000,
  retries: 0,
  webServer: {
    command: 'node e2e/dev-proxy.mjs',
    url: 'http://127.0.0.1:4200/actuator/health',
    reuseExistingServer: true,
    timeout: 15_000,
  },
  use: {
    baseURL: 'http://localhost:4200',
    browserName: 'chromium',
    viewport: { width: 1440, height: 900 },
    screenshot: 'only-on-failure',
    trace: 'retain-on-failure',
  },
  reporter: [
    ['list'],
    ['html', { outputFolder: '../../evidences/playwright-report', open: 'never' }],
  ],
});
