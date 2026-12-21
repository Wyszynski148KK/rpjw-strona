import { expect, test } from '@playwright/test'

import { trackBrowserErrors } from '../helpers/browserErrors'
import { expectNoHorizontalScroll } from '../helpers/horizontalScroll'
import { waitForHydration } from '../helpers/hydration'
import { bookingPath, pageRoutes } from '../helpers/routes'
import { mockCalcom } from './helpers/calcomMock'

const postPath = '/blog/jak-wykreslic-sie-z-rejestru-dluznikow'

for (const path of [...pageRoutes, postPath]) {
  test(`${path} działa bez błędów przeglądarki i przewijania w poziomie`, async ({ page }) => {
    const errors = trackBrowserErrors(page)
    if (path === bookingPath) await mockCalcom(page)
    const response = await page.goto(path, { waitUntil: 'load' })
    expect(response?.status()).toBe(200)
    await waitForHydration(page)
    await expect(page.locator('h1')).toBeVisible()
    await expect(page.getByRole('contentinfo')).toBeVisible()
    await expectNoHorizontalScroll(page)
    expect(errors).toEqual([])
  })
}

test('portret w hero wczytuje się z najwyższym priorytetem', async ({ page }) => {
  await page.goto('/')
  const portrait = page.getByRole('img', { name: 'Portret testowy' })
  await expect(portrait).toHaveAttribute('fetchpriority', 'high')
  await expect(portrait).not.toHaveAttribute('loading', 'lazy')
  await expect(
    page.locator('head link[rel="preload"][as="image"][fetchpriority="high"]'),
  ).toHaveCount(1)
})

test('mapa Google wczytuje się w ramce dozwolonej przez CSP', async ({ page }) => {
  const errors = trackBrowserErrors(page)
  await page.route(/^https:\/\/www\.google\.com\/maps/, (route) =>
    route.fulfill({ contentType: 'text/html', body: '<p>Mapa testowa</p>' }),
  )
  await page.goto('/kontakt')
  await waitForHydration(page)
  await page.getByRole('button', { name: 'Pokaż mapę' }).click()
  await expect(
    page.frameLocator('iframe[title="Mapa dojazdu do kancelarii"]').getByText('Mapa testowa'),
  ).toBeVisible()
  expect(errors).toEqual([])
})
