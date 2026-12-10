import { expect, test } from '@playwright/test'

import { expectNoAxeViolations } from '../helpers/axe'
import { skipOutsideDeviceProjects } from '../helpers/routes'

import type { Page, Request } from '@playwright/test'

const googleHostPattern = /(^|\.)(google\.[a-z.]+|googleapis\.com|gstatic\.com|ggpht\.com)$/

const mapStub = '<!doctype html><html lang="pl"><title>Mapa</title><body>Mapa</body></html>'

function isGoogleRequest(request: Request): boolean {
  return googleHostPattern.test(new URL(request.url()).hostname)
}

function trackGoogleRequests(page: Page): string[] {
  const urls: string[] = []
  page.on('request', (request) => {
    if (isGoogleRequest(request)) urls.push(request.url())
  })
  return urls
}

async function stubGoogleMaps(page: Page) {
  await page.route(/^https:\/\/www\.google\.com\/maps/, (route) =>
    route.fulfill({ status: 200, contentType: 'text/html', body: mapStub }),
  )
}

async function scrollToMap(page: Page) {
  await page.getByRole('link', { name: 'Wyznacz trasę' }).scrollIntoViewIfNeeded()
  await page.waitForLoadState('networkidle')
}

test.beforeEach(async ({ page }, testInfo) => {
  skipOutsideDeviceProjects(testInfo)
  await stubGoogleMaps(page)
})

test.describe('Mapa w sekcji kontakt', () => {
  test('bez zgody nie wysyła żadnych żądań do Google przy wejściu na stronę', async ({ page }) => {
    const googleRequests = trackGoogleRequests(page)
    await page.goto('/kontakt', { waitUntil: 'networkidle' })
    await scrollToMap(page)

    expect(googleRequests).toEqual([])
    await expect(page.locator('iframe')).toHaveCount(0)
    await expect(page.getByText('Mapę dostarcza Google.', { exact: false })).toBeVisible()
    await expect(page.getByRole('link', { name: 'Wyznacz trasę' })).toHaveAttribute(
      'href',
      /^https:\/\/www\.google\.com\/maps\/dir\//,
    )
    await expectNoAxeViolations(page)
  })

  test('po kliknięciu „Pokaż mapę” ładuje mapę Google', async ({ page }) => {
    const googleRequests = trackGoogleRequests(page)
    await page.goto('/kontakt', { waitUntil: 'networkidle' })
    await scrollToMap(page)

    await page.getByRole('button', { name: 'Pokaż mapę' }).click()
    const frame = page.getByTitle('Mapa dojazdu do kancelarii')
    await expect(frame).toBeVisible()
    await expect(frame).toHaveAttribute('src', /^https:\/\/www\.google\.com\/maps\/embed\?pb=/)
    await expect(frame).toHaveAttribute('referrerpolicy', 'strict-origin-when-cross-origin')
    await expect(frame).toHaveAttribute('allowfullscreen', '')
    await expect.poll(() => googleRequests.length).toBeGreaterThan(0)
    await expect(page.getByRole('link', { name: 'Wyznacz trasę' })).toBeVisible()
    await expectNoAxeViolations(page)
  })

  test('ze zgodą na treści zewnętrzne mapa ładuje się od razu', async ({ page }) => {
    await page.addInitScript(() => {
      window.localStorage.setItem(
        'rpjw-consent',
        JSON.stringify({ version: 1, categories: { externalMedia: true } }),
      )
    })
    await page.goto('/kontakt')
    await scrollToMap(page)

    await expect(page.getByTitle('Mapa dojazdu do kancelarii')).toBeVisible()
    await expect(page.getByRole('button', { name: 'Pokaż mapę' })).toHaveCount(0)
  })
})
