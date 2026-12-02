import { defineConfig, devices } from '@playwright/test';

// URL do front (pode ser trocada sem alterar os testes): BASE_URL=http://localhost:3000 npx playwright test
export default defineConfig({
  testDir: './tests/web',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: 0,
  expect: { timeout: 15000 },
  reporter: [['list'], ['html', { open: 'never' }]],
  use: {
    baseURL: process.env.BASE_URL ?? 'https://front.serverest.dev',
    testIdAttribute: 'data-testid',
    trace: 'retain-on-failure',
    screenshot: 'on',
    video: 'on',
    launchOptions: { slowMo: Number(process.env.SLOWMO ?? 0) },
  },
  projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'] } }],
});