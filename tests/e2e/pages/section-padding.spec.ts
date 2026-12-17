import { expect, test } from '@playwright/test'

import { pageRoutes, skipOutsideDeviceProjects } from '../helpers/routes'

const minimumInset = 16

test.beforeEach(({}, testInfo) => skipOutsideDeviceProjects(testInfo))

for (const width of [320, 375, 390]) {
  test(`treść sekcji nie dotyka krawędzi ekranu (${width} px)`, async ({ page }) => {
    test.setTimeout(120_000)
    await page.setViewportSize({ width, height: 800 })
    const offenders: string[] = []
    for (const path of [...pageRoutes, '/nie-ma-takiej-strony']) {
      await page.goto(path)
      const found = await page.evaluate((inset) => {
        const result: string[] = []
        for (const element of document.querySelectorAll('main *, footer *')) {
          if (element.closest('[role="region"], iframe, [aria-hidden="true"], .srOnly')) continue
          const hasText = [...element.childNodes].some(
            (node) => node.nodeType === Node.TEXT_NODE && node.textContent?.trim(),
          )
          if (!hasText) continue
          const box = element.getBoundingClientRect()
          if (box.width === 0 || box.height === 0) continue
          if (box.left < inset || box.right > window.innerWidth - inset) {
            result.push(`${element.tagName} „${element.textContent?.trim().slice(0, 30)}”`)
          }
        }
        if (document.documentElement.scrollWidth > window.innerWidth)
          result.push('poziome przewijanie')
        return result
      }, minimumInset)
      offenders.push(...found.map((item) => `${path}: ${item}`))
    }
    expect(offenders).toEqual([])
  })
}
