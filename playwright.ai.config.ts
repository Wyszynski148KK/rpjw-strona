import { defineConfig } from '@playwright/test'
import 'dotenv/config'

import { getAiBaseUrl, aiE2eEnv } from './tests/e2e/ai/setup/aiDatabase'
import { prepareAiDatabase } from './tests/e2e/ai/setup/prepareAiDatabase'
import { rejectedConsentState } from './tests/e2e/helpers/consentState'
import { chromiumProjects, desktopProjects, webkitProjects } from './tests/e2e/helpers/projects'

prepareAiDatabase()

const baseURL = getAiBaseUrl()
const webServerEnv = aiE2eEnv()
const desktopOnlyProjects = [...chromiumProjects, ...webkitProjects].filter(({ name }) =>
  desktopProjects.includes(name ?? ''),
)

export default defineConfig({
  testDir: './tests/e2e/ai',
  outputDir: 'test-results/ai',
  fullyParallel: false,
  workers: 1,
  forbidOnly: Boolean(process.env.CI),
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI
    ? [['github'], ['html', { open: 'never', outputFolder: 'playwright-report-ai' }]]
    : 'list',
  timeout: 90_000,
  use: {
    baseURL,
    locale: 'pl-PL',
    storageState: rejectedConsentState,
    contextOptions: { reducedMotion: 'reduce' },
    trace: 'on-first-retry',
  },
  projects: desktopOnlyProjects,
  webServer: {
    command: `pnpm start -p ${webServerEnv.PORT}`,
    url: `${baseURL}/api/health`,
    reuseExistingServer: false,
    timeout: 180_000,
    env: webServerEnv,
  },
})
