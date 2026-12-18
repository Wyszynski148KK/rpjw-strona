import { defineConfig, devices } from '@playwright/test'
import 'dotenv/config'

import { consentE2eBaseUrl, consentE2eEnv } from './tests/e2e/consent/setup/consentDatabase'
import { prepareConsentDatabase } from './tests/e2e/consent/setup/prepareConsentDatabase'
import { chromiumDesktopProject, webkitProjects } from './tests/e2e/helpers/projects'

prepareConsentDatabase()

const webServerEnv = consentE2eEnv()

export default defineConfig({
  testDir: './tests/e2e/consent',
  outputDir: 'test-results/consent',
  fullyParallel: true,
  forbidOnly: Boolean(process.env.CI),
  retries: process.env.CI ? 1 : 0,
  workers: process.env.CI ? 1 : undefined,
  reporter: process.env.CI
    ? [['github'], ['html', { open: 'never', outputFolder: 'playwright-report-consent' }]]
    : 'list',
  timeout: 90_000,
  use: {
    baseURL: consentE2eBaseUrl,
    locale: 'pl-PL',
    contextOptions: { reducedMotion: 'reduce' },
    trace: 'on-first-retry',
  },
  projects: [
    { name: 'mobile', use: { ...devices['Pixel 7'] } },
    { name: chromiumDesktopProject, use: { ...devices['Desktop Chrome'] } },
    ...webkitProjects,
  ],
  webServer: {
    command: `pnpm start -p ${webServerEnv.PORT}`,
    url: `${consentE2eBaseUrl}/api/health`,
    reuseExistingServer: false,
    timeout: 180_000,
    env: webServerEnv,
  },
})
