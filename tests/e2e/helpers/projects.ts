import { devices } from '@playwright/test'

import type { Project, TestInfo } from '@playwright/test'

export const chromiumDesktopProject = 'desktop-chrome'
export const webkitDesktopProject = 'webkit-desktop'
export const webkitIphoneProject = 'webkit-iphone-14'

export const chromiumProjects: Project[] = [
  { name: 'mobile', use: { ...devices['Pixel 7'] } },
  { name: 'tablet', use: { ...devices['iPad (gen 7)'] } },
  { name: chromiumDesktopProject, use: { ...devices['Desktop Chrome'] } },
]

export const webkitProjects: Project[] = [
  { name: webkitDesktopProject, use: { ...devices['Desktop Safari'] } },
  { name: webkitIphoneProject, use: { ...devices['iPhone 14'] } },
]

export const deviceProjects = [...chromiumProjects, ...webkitProjects].map(({ name }) => name ?? '')

export const desktopProjects = [chromiumDesktopProject, webkitDesktopProject]

export const isDesktopProject = (testInfo: TestInfo) =>
  desktopProjects.includes(testInfo.project.name)
