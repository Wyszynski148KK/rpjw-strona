import AxeBuilder from '@axe-core/playwright'
import { expect } from '@playwright/test'

import type { Page } from '@playwright/test'

export async function expectNoAxeViolations(page: Page, excluded: string[] = []) {
  await page.waitForLoadState('load')
  await expect(page).toHaveTitle(/\S/)
  const builder = new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
  for (const selector of excluded) builder.exclude(selector)
  const results = await builder.analyze()
  expect(results.violations).toEqual([])
}
