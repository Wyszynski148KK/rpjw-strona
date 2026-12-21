import type { Page, TestInfo } from '@playwright/test'

const minimumFillTimeMs = 3300

export function uniqueEmail(testInfo: TestInfo): string {
  return `e2e-${testInfo.project.name}-${Date.now()}-${testInfo.workerIndex}@example.test`
}

export async function waitMinimumFillTime(page: Page) {
  await page.waitForTimeout(minimumFillTimeMs)
}
