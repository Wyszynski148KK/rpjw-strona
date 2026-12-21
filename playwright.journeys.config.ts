import { defineConfig } from '@playwright/test'
import 'dotenv/config'

import { rejectedConsentState } from './tests/e2e/helpers/consentState'
import { journeyProjects } from './tests/e2e/journeys/setup/journeyProjects'
import { journeysE2eBaseUrl, journeysE2eEnv } from './tests/e2e/journeys/setup/journeysDatabase'
import { prepareJourneysDatabase } from './tests/e2e/journeys/setup/prepareJourneysDatabase'

prepareJourneysDatabase()

const webServerEnv = journeysE2eEnv()

export default defineConfig({
  testDir: './tests/e2e/journeys',
  outputDir: 'test-results/journeys',
  fullyParallel: true,
  forbidOnly: Boolean(process.env.CI),
  retries: process.env.CI ? 1 : 0,
  workers: process.env.CI ? 2 : undefined,
  reporter: process.env.CI
    ? [['github'], ['html', { open: 'never', outputFolder: 'playwright-report-journeys' }]]
    : 'list',
  timeout: 90_000,
  use: {
    baseURL: journeysE2eBaseUrl,
    locale: 'pl-PL',
    storageState: rejectedConsentState,
    contextOptions: { reducedMotion: 'reduce' },
    trace: 'on-first-retry',
  },
  projects: journeyProjects,
  webServer: {
    command: `pnpm start -p ${webServerEnv.PORT}`,
    url: `${journeysE2eBaseUrl}/api/health`,
    reuseExistingServer: false,
    timeout: 180_000,
    env: webServerEnv,
  },
})
