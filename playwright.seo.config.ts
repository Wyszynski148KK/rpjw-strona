import { defineConfig, devices } from '@playwright/test'
import 'dotenv/config'

import { rejectedConsentState } from './tests/e2e/helpers/consentState'
import { chromiumDesktopProject, webkitProjects } from './tests/e2e/helpers/projects'
import { prepareSeoDatabase } from './tests/e2e/seo/setup/prepareSeoDatabase'
import { getSeoBaseUrl, seoE2eEnv } from './tests/e2e/seo/setup/seoDatabase'

prepareSeoDatabase()

const baseURL = getSeoBaseUrl()
const webServerEnv = seoE2eEnv()

export default defineConfig({
  testDir: './tests/e2e',
  testMatch: ['seo.spec.ts', 'seo/**/*.spec.ts'],
  outputDir: 'test-results/seo',
  fullyParallel: false,
  workers: 1,
  forbidOnly: Boolean(process.env.CI),
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI
    ? [['github'], ['html', { open: 'never', outputFolder: 'playwright-report-seo' }]]
    : 'list',
  timeout: 90_000,
  use: {
    baseURL,
    locale: 'pl-PL',
    storageState: rejectedConsentState,
    contextOptions: { reducedMotion: 'reduce' },
    trace: 'on-first-retry',
  },
  projects: [
    { name: chromiumDesktopProject, use: { ...devices['Desktop Chrome'] } },
    ...webkitProjects,
  ],
  webServer: {
    command: `pnpm start -p ${webServerEnv.PORT}`,
    url: `${baseURL}/api/health`,
    reuseExistingServer: false,
    timeout: 180_000,
    env: webServerEnv,
  },
})
