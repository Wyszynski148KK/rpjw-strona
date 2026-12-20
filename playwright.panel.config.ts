import { defineConfig } from '@playwright/test'
import 'dotenv/config'

import { rejectedConsentState } from './tests/e2e/helpers/consentState'
import { chromiumProjects, desktopProjects, webkitProjects } from './tests/e2e/helpers/projects'
import { getPanelBaseUrl, panelE2eEnv } from './tests/e2e/panel/setup/panelDatabase'
import { preparePanelDatabase } from './tests/e2e/panel/setup/preparePanelDatabase'

preparePanelDatabase()

const baseURL = getPanelBaseUrl()
const webServerEnv = panelE2eEnv()
const devicesSpec = 'views.spec.ts'

export default defineConfig({
  testDir: './tests/e2e/panel',
  outputDir: 'test-results/panel',
  fullyParallel: false,
  workers: 1,
  forbidOnly: Boolean(process.env.CI),
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI
    ? [['github'], ['html', { open: 'never', outputFolder: 'playwright-report-panel' }]]
    : 'list',
  timeout: 90_000,
  use: {
    baseURL,
    locale: 'pl-PL',
    storageState: rejectedConsentState,
    contextOptions: { reducedMotion: 'reduce' },
    trace: 'on-first-retry',
  },
  projects: [...chromiumProjects, ...webkitProjects].map((project) =>
    desktopProjects.includes(project.name ?? '') ? project : { ...project, testMatch: devicesSpec },
  ),
  webServer: {
    command: `pnpm start -p ${webServerEnv.PORT}`,
    url: `${baseURL}/api/health`,
    reuseExistingServer: false,
    timeout: 180_000,
    env: webServerEnv,
  },
})
