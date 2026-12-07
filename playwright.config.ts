import { defineConfig, devices } from '@playwright/test';

const CI = !!process.env['CI'];
const API_PORT = '3101';
const WEB_PORT = 4300;

export default defineConfig({
  testDir: './e2e',
  fullyParallel: false,
  forbidOnly: CI,
  retries: CI ? 1 : 0,
  reporter: CI ? [['github'], ['html', { open: 'never' }]] : 'list',
  use: {
    baseURL: `http://localhost:${WEB_PORT}`,
    trace: 'retain-on-failure',
  },
  projects: [
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'], viewport: { width: 1600, height: 1000 } },
    },
  ],
  // Isolated API + app instances so e2e never touches a running dev session.
  webServer: [
    {
      command: 'node server/index.js',
      env: { API_PORT, MOCK_DELAY_MS: '100' },
      url: `http://localhost:${API_PORT}/api/accounts`,
      reuseExistingServer: !CI,
    },
    {
      command: `npx ng serve --port ${WEB_PORT}`,
      env: { API_PORT },
      url: `http://localhost:${WEB_PORT}`,
      reuseExistingServer: !CI,
      timeout: 180_000,
    },
  ],
});
