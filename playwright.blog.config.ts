import { defineConfig, devices } from '@playwright/test'
import 'dotenv/config'

import { blogE2eBaseUrl, blogE2eEnv } from './tests/e2e/blog/setup/blogDatabase'
import { prepareBlogDatabase } from './tests/e2e/blog/setup/prepareBlogDatabase'
import { rejectedConsentState } from './tests/e2e/helpers/consentState'
import { chromiumDesktopProject, webkitProjects } from './tests/e2e/helpers/projects'

prepareBlogDatabase()

const webServerEnv = blogE2eEnv()

export default defineConfig({
  testDir: './tests/e2e/blog',
  outputDir: 'test-results/blog',
  fullyParallel: true,
  forbidOnly: Boolean(process.env.CI),
  retries: process.env.CI ? 1 : 0,
  workers: process.env.CI ? 1 : undefined,
  reporter: process.env.CI
    ? [['github'], ['html', { open: 'never', outputFolder: 'playwright-report-blog' }]]
    : 'list',
  timeout: 60_000,
  use: {
    baseURL: blogE2eBaseUrl,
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
    url: `${blogE2eBaseUrl}/api/health`,
    reuseExistingServer: false,
    timeout: 180_000,
    env: webServerEnv,
  },
})
