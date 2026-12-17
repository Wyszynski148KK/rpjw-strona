import { expect, test } from '@playwright/test'

import { bookingPath, skipOutsideDeviceProjects } from '../helpers/routes'

test.beforeEach(({}, testInfo) => skipOutsideDeviceProjects(testInfo))

const bookingLinkName = /^Umów spotkanie/

const navigationTimeout = 30_000

for (const route of ['/', '/specjalizacje/spory-z-bankami', '/oferta', '/specjalizacje']) {
  test(`przyciski „Umów spotkanie” na ${route} prowadzą do ${bookingPath}`, async ({ page }) => {
    await page.goto(route)
    const links = page.getByRole('link', { name: bookingLinkName })
    expect(await links.count()).toBeGreaterThan(0)
    for (const href of await links.evaluateAll((items) =>
      items.map((item) => item.getAttribute('href')),
    )) {
      expect(href).toMatch(/^\/umow-spotkanie(#[a-z-]+|\?temat=[^#]+)?$/)
    }
  })
}

test('CTA w hero otwiera stronę rezerwacji', async ({ page }) => {
  await page.goto('/')
  await page.locator('main').getByRole('link', { name: 'Umów spotkanie online' }).first().click()
  await expect(page).toHaveURL(new RegExp(`${bookingPath}$`), { timeout: navigationTimeout })
  await expect(page.locator('h1')).toHaveCount(1)
})

test('CTA na stronie specjalizacji otwiera stronę rezerwacji', async ({ page }) => {
  await page.goto('/specjalizacje/spory-z-bankami')
  await expect(page.getByRole('heading', { name: 'Umów spotkanie w tej sprawie' })).toBeVisible()
  await page.locator('article').getByRole('link', { name: 'Umów spotkanie' }).click()
  await expect(page).toHaveURL(new RegExp(`${bookingPath}\\?temat=Spory%20z%20bankami$`), {
    timeout: navigationTimeout,
  })
})
