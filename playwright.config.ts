import { defineConfig } from '@playwright/test';
export default defineConfig({
  testDir: 'tests/e2e', timeout: 30_000, fullyParallel: true, workers: 3, reporter: 'list',
  use: { baseURL: 'http://localhost:4321', viewport: { width: 1280, height: 800 } },
  webServer: { command: 'npx astro preview --ignore-lock --port 4321', url: 'http://localhost:4321', reuseExistingServer: true },
});
