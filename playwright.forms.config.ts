import { defineConfig, devices } from '@playwright/test'
import 'dotenv/config'

import { formsE2eBaseUrl, formsE2eEnv } from './tests/e2e/forms/setup/formsDatabase'
import { prepareFormsDatabase } from './tests/e2e/forms/setup/prepareFormsDatabase'
import { rejectedConsentState } from './tests/e2e/helpers/consentState'
import { chromiumDesktopProject, webkitProjects } from './tests/e2e/helpers/projects'

prepareFormsDatabase()

const webServerEnv = formsE2eEnv()

export default defineConfig({
  testDir: './tests/e2e/forms',
  outputDir: 'test-results/forms',
  fullyParallel: true,
  forbidOnly: Boolean(process.env.CI),
  retries: process.env.CI ? 1 : 0,
  workers: process.env.CI ? 1 : undefined,
  reporter: process.env.CI
    ? [['github'], ['html', { open: 'never', outputFolder: 'playwright-report-forms' }]]
    : 'list',
  timeout: 90_000,
  use: {
    baseURL: formsE2eBaseUrl,
    locale: 'pl-PL',
    storageState: rejectedConsentState,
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
    url: `${formsE2eBaseUrl}/api/health`,
    reuseExistingServer: false,
    timeout: 180_000,
    env: webServerEnv,
  },
})
