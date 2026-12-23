import { defineConfig, devices } from '@playwright/test';

const PRO = /pro\.spec\.ts$/;
const MODELS = /models\.spec\.ts$/;

export default defineConfig({
  testDir: './e2e',
  outputDir: './test-results',
  fullyParallel: true,
  reporter: 'list',
  use: { baseURL: 'http://localhost:4321' },
  webServer: [
    {
      command: 'npm run preview -- --port 4321',
      url: 'http://localhost:4321',
      reuseExistingServer: true,
    },
    {
      // The site as it will look with Pro on sale (npm run build:pro).
      command: 'npm run preview:pro',
      url: 'http://localhost:4322',
      reuseExistingServer: true,
    },
    {
      // The site with the models section on (npm run build:models).
      command: 'npm run preview:models',
      url: 'http://localhost:4323',
      reuseExistingServer: true,
    },
  ],
  projects: [
    { name: 'desktop', testIgnore: [PRO, MODELS], use: { ...devices['Desktop Chrome'] } },
    { name: 'mobile', testIgnore: [PRO, MODELS], use: { ...devices['Pixel 7'] } },
    { name: 'pro-desktop', testMatch: PRO, use: { ...devices['Desktop Chrome'], baseURL: 'http://localhost:4322' } },
    { name: 'pro-mobile', testMatch: PRO, use: { ...devices['Pixel 7'], baseURL: 'http://localhost:4322' } },
    { name: 'models-desktop', testMatch: MODELS, use: { ...devices['Desktop Chrome'], baseURL: 'http://localhost:4323' } },
    { name: 'models-mobile', testMatch: MODELS, use: { ...devices['Pixel 7'], baseURL: 'http://localhost:4323' } },
  ],
});
