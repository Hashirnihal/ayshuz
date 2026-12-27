import { defineConfig } from '@playwright/test';

const deployedUrl = process.env.PLAYWRIGHT_BASE_URL;

export default defineConfig({
  testDir: './tests',
  use: { baseURL: deployedUrl || 'http://127.0.0.1:4173', browserName: 'chromium' },
  webServer: deployedUrl ? undefined : {
    command: 'npm run dev -- --port 4173 --strictPort',
    url: 'http://127.0.0.1:4173',
    reuseExistingServer: !process.env.CI,
  },
});
