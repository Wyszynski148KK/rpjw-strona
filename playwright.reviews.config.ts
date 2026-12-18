import { defineConfig } from '@playwright/test'
import 'dotenv/config'

import { rejectedConsentState } from './tests/e2e/helpers/consentState'
import { chromiumProjects, webkitProjects } from './tests/e2e/helpers/projects'
import { prepareReviewsDatabase } from './tests/e2e/reviews/setup/prepareReviewsDatabase'
import { getReviewsBaseUrl, reviewsE2eEnv } from './tests/e2e/reviews/setup/reviewsDatabase'

prepareReviewsDatabase()

const baseURL = getReviewsBaseUrl()
const webServerEnv = reviewsE2eEnv()

export default defineConfig({
  testDir: './tests/e2e/reviews',
  outputDir: 'test-results/reviews',
  fullyParallel: false,
  workers: 1,
  forbidOnly: Boolean(process.env.CI),
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI
    ? [['github'], ['html', { open: 'never', outputFolder: 'playwright-report-reviews' }]]
    : 'list',
  timeout: 90_000,
  use: {
    baseURL,
    locale: 'pl-PL',
    storageState: rejectedConsentState,
    contextOptions: { reducedMotion: 'reduce' },
    trace: 'on-first-retry',
  },
  projects: [...chromiumProjects, ...webkitProjects],
  webServer: {
    command: `pnpm start -p ${webServerEnv.PORT}`,
    url: `${baseURL}/api/health`,
    reuseExistingServer: false,
    timeout: 180_000,
    env: webServerEnv,
  },
})
