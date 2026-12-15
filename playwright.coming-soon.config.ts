import { defineConfig } from '@playwright/test'

import { comingSoonPort } from './tests/e2e/coming-soon/setup/caddyStack'
import { chromiumProjects, webkitProjects } from './tests/e2e/helpers/projects'

export default defineConfig({
  testDir: './tests/e2e/coming-soon',
  globalSetup: './tests/e2e/coming-soon/setup/globalSetup.ts',
  outputDir: 'test-results/coming-soon',
  snapshotPathTemplate:
    '{testDir}/__screenshots__/{testFileName}/{arg}-{projectName}-{platform}{ext}',
  fullyParallel: true,
  forbidOnly: Boolean(process.env.CI),
  ignoreSnapshots: process.platform !== 'win32',
  retries: process.env.CI ? 1 : 0,
  workers: process.env.CI ? 1 : undefined,
  reporter: process.env.CI
    ? [['github'], ['html', { open: 'never', outputFolder: 'playwright-report-coming-soon' }]]
    : 'list',
  timeout: 60_000,
  use: {
    baseURL: `https://localhost:${comingSoonPort}`,
    ignoreHTTPSErrors: true,
    locale: 'pl-PL',
    trace: 'on-first-retry',
  },
  projects: [...chromiumProjects.filter(({ name }) => name !== 'tablet'), ...webkitProjects],
})
