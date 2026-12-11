import { defineConfig, devices } from '@playwright/test'
import 'dotenv/config'

const seedDatabaseUrl = process.env.E2E_SEED_DATABASE_URL
if (!seedDatabaseUrl) {
  throw new Error(
    'Ustaw E2E_SEED_DATABASE_URL – adres osobnej, pustej bazy (po migracjach, bez seeda). Nigdy nie wskazuj bazy deweloperskiej.',
  )
}

const port = 3100
const baseURL = `http://localhost:${port}`

process.env.E2E_SEED_BASE_URL = baseURL

export default defineConfig({
  testDir: './tests/e2e',
  testMatch: 'seed-cache.spec.ts',
  globalSetup: './tests/e2e/helpers/clearDataCache.ts',
  outputDir: 'test-results/seed-cache',
  fullyParallel: false,
  workers: 1,
  forbidOnly: Boolean(process.env.CI),
  retries: 0,
  reporter: process.env.CI
    ? [['github'], ['html', { open: 'never', outputFolder: 'playwright-report-seed' }]]
    : 'list',
  timeout: 300_000,
  use: {
    baseURL,
    locale: 'pl-PL',
  },
  projects: [{ name: 'desktop-chrome', use: { ...devices['Desktop Chrome'] } }],
  webServer: {
    command: `pnpm start -p ${port}`,
    url: `${baseURL}/api/health`,
    reuseExistingServer: false,
    timeout: 180_000,
    env: { ...process.env, DATABASE_URL: seedDatabaseUrl } as Record<string, string>,
  },
})
