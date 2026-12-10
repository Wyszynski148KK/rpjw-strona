import { expect, test } from '@playwright/test'

import { isPendingRoute, skipOutsideDeviceProjects, toInternalPath } from '../helpers/routes'

import type { Page } from '@playwright/test'

const navigationSelector = 'header a[href], #menu-mobilne a[href], footer a[href], main a[href]'

async function collectPaths(page: Page): Promise<string[]> {
  const hrefs = await page
    .locator(navigationSelector)
    .evaluateAll((links) => links.map((link) => link.getAttribute('href') ?? ''))
  return hrefs.map(toInternalPath).filter((path): path is string => path !== null)
}

test.beforeEach(({}, testInfo) => skipOutsideDeviceProjects(testInfo))

test('linki wewnętrzne z menu, stopki i treści nie prowadzą do błędów', async ({ page }) => {
  test.setTimeout(240_000)
  const visited = new Set<string>()
  const pending = new Set<string>()
  const broken: string[] = []
  const queue = ['/']

  while (queue.length > 0) {
    const path = queue.shift() as string
    if (visited.has(path)) continue
    visited.add(path)
    if (isPendingRoute(path)) {
      pending.add(path)
      continue
    }
    const response = await page.goto(path)
    if (response?.status() !== 200) {
      broken.push(`${path} → ${response?.status()}`)
      continue
    }
    for (const next of await collectPaths(page)) {
      if (!visited.has(next)) queue.push(next)
    }
  }

  test.info().annotations.push({
    type: 'trasy w kolejnych etapach',
    description: [...pending].join(', ') || 'brak',
  })
  expect(broken).toEqual([])
  expect(visited.size - pending.size).toBeGreaterThan(15)
})
