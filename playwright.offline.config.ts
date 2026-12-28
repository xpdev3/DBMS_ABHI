import { defineConfig } from '@playwright/test';

export default defineConfig({
  testDir: './tests/offline',
  fullyParallel: false,
  workers: 1,
  use: {
    baseURL: 'http://127.0.0.1:4322',
    headless: true,
    launchOptions: { executablePath: process.env.CHROMIUM_EXECUTABLE_PATH },
  },
  webServer: {
    command: 'npm run build && python3 -m http.server 4322 --bind 0.0.0.0 --directory dist',
    url: 'http://127.0.0.1:4322',
    reuseExistingServer: false,
    timeout: 300_000,
  },
  projects: [{ name: 'chromium', use: { browserName: 'chromium' } }],
});
