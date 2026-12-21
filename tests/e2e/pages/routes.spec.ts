import { expect, test } from '@playwright/test'

import { expectNoAxeViolations } from '../helpers/axe'
import { pageRoutes, skipOutsideDeviceProjects } from '../helpers/routes'

test.beforeEach(({}, testInfo) => skipOutsideDeviceProjects(testInfo))

for (const route of pageRoutes) {
  test.describe(`Strona ${route}`, () => {
    test('odpowiada 200, ma jeden H1, poprawną hierarchię nagłówków i opisy obrazów', async ({
      page,
    }) => {
      const response = await page.goto(route, { waitUntil: 'networkidle' })
      expect(response?.status()).toBe(200)
      await expect(page).toHaveTitle(/\S/)
      await expect(page.locator('h1')).toHaveCount(1)

      const levels = await page
        .locator('main h1, main h2, main h3, main h4')
        .evaluateAll((headings) => headings.map((heading) => Number(heading.tagName.slice(1))))
      levels.reduce((previous, level) => {
        expect(level - previous, `skok z H${previous} na H${level}`).toBeLessThanOrEqual(1)
        return level
      }, 1)

      const imagesWithoutAlt = await page.locator('main img:not([alt])').count()
      expect(imagesWithoutAlt).toBe(0)
    })

    test('nie ma błędów dostępności (WCAG 2.1 AA)', async ({ page }) => {
      await page.goto(route, { waitUntil: 'networkidle' })
      await page.addStyleTag({ content: '*{animation:none!important;transition:none!important}' })
      await expectNoAxeViolations(page)
    })
  })
}

test('nieistniejąca strona zwraca 404 z jednym H1', async ({ page }) => {
  const response = await page.goto('/tej-strony-nie-ma')
  expect(response?.status()).toBe(404)
  await expect(
    page.getByRole('heading', { level: 1, name: 'Tej strony nie ma w aktach' }),
  ).toBeVisible()
  await expect(page.getByRole('search')).toBeVisible()
  await expect(page.locator('main a[href="/specjalizacje"]')).toBeVisible()
  await expect(page.locator('main a[href="/umow-spotkanie"]')).toBeVisible()
  await expectNoAxeViolations(page)
})

const systemPageTitles = [
  { path: '/dziekujemy', status: 200, title: /^Dziękuję za wiadomość/ },
  { path: '/mapa-strony', status: 200, title: /^Mapa strony/ },
  { path: '/szukaj', status: 200, title: /^Wyniki wyszukiwania/ },
  { path: '/szukaj?q=bank', status: 200, title: /^Wyniki wyszukiwania/ },
  { path: '/tej-strony-nie-ma', status: 404, title: /^404 – Nie znaleziono strony/ },
  { path: '/blog/tego-wpisu-nie-ma', status: 404, title: /^404 – Nie znaleziono strony/ },
  { path: '/nie/ma/takiej/trasy', status: 404, title: /^404 – Nie znaleziono strony/ },
]

for (const { path, status, title } of systemPageTitles) {
  test(`strona systemowa ${path} ma własny tytuł`, async ({ page }) => {
    const response = await page.goto(path)
    expect(response?.status()).toBe(status)
    await expect(page).toHaveTitle(title)
  })
}
