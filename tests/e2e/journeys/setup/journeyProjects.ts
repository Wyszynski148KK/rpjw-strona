import { devices } from '@playwright/test'

import type { Project } from '@playwright/test'

const desktopViewport = { width: 1440, height: 900 }
const accessibilitySpec = 'accessibility.spec.ts'
const keyboardSpec = 'keyboard.spec.ts'
const headersSpec = 'headers.spec.ts'

export const journeyProjects: Project[] = [
  {
    name: 'pixel-7',
    use: { ...devices['Pixel 7'] },
    testIgnore: [keyboardSpec, headersSpec],
  },
  {
    name: 'iphone-14',
    use: { ...devices['iPhone 14'] },
    testIgnore: [keyboardSpec, headersSpec, accessibilitySpec],
  },
  {
    name: 'ipad',
    use: { ...devices['iPad (gen 7)'] },
    testIgnore: [keyboardSpec, headersSpec],
  },
  {
    name: 'chrome-1440',
    use: { ...devices['Desktop Chrome'], viewport: desktopViewport },
  },
  {
    name: 'chrome-1920',
    use: { ...devices['Desktop Chrome'], viewport: { width: 1920, height: 1080 } },
    testIgnore: [keyboardSpec, headersSpec, accessibilitySpec],
  },
  {
    name: 'safari-1440',
    use: { ...devices['Desktop Safari'], viewport: desktopViewport },
    testIgnore: [keyboardSpec, headersSpec, accessibilitySpec],
  },
  {
    name: 'firefox-1440',
    use: { ...devices['Desktop Firefox'], viewport: desktopViewport },
    testIgnore: [headersSpec, accessibilitySpec],
  },
]
