import { defineConfig } from '@playwright/test'
import 'dotenv/config'

import { rejectedConsentState } from './tests/e2e/helpers/consentState'
import { chromiumProjects, webkitProjects } from './tests/e2e/helpers/projects'

const baseURL = process.env.PLAYWRIGHT_BASE_URL || 'http://localhost:3000'
const webServerCommand = process.env.E2E_SERVER === 'build' ? 'pnpm start' : 'pnpm dev'
const externalTag = /@external/
const runExternalTests = process.env.E2E_EXTERNAL === '1'

export default defineConfig({
  testDir: './tests/e2e',
  testIgnore: [
    'seed-cache.spec.ts',
    'blog/**',
    'forms/**',
    'coming-soon/**',
    'consent/**',
    'reviews/**',
    'ai/**',
    'panel/**',
    'seo/**',
    'journeys/**',
  ],
  grep: runExternalTests ? externalTag : undefined,
  grepInvert: runExternalTests ? undefined : externalTag,
  snapshotPathTemplate:
    '{testDir}/__screenshots__/{testFileName}/{arg}-{projectName}-{platform}{ext}',
  fullyParallel: true,
  forbidOnly: Boolean(process.env.CI),
  ignoreSnapshots: process.platform !== 'win32',
  retries: process.env.CI ? 2 : 0,
  workers: process.env.CI ? 1 : undefined,
  reporter: process.env.CI ? [['github'], ['html', { open: 'never' }]] : 'list',
  timeout: 60_000,
  use: {
    baseURL,
    locale: 'pl-PL',
    storageState: rejectedConsentState,
    trace: 'on-first-retry',
  },
  projects: runExternalTests ? chromiumProjects : [...chromiumProjects, ...webkitProjects],
  webServer: {
    command: webServerCommand,
    url: baseURL,
    reuseExistingServer: !process.env.CI,
    timeout: 180_000,
  },
})
