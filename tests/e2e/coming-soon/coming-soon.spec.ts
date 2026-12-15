import { expect, test } from '@playwright/test'

import { expectNoAxeViolations } from '../helpers/axe'
import { chromiumDesktopProject } from '../helpers/projects'
import {
  appModePort,
  comingSoonPort,
  rawRequest,
  testDomain,
  upstreamBody,
} from './setup/caddyStack'

const pageTitle = 'Radca prawny Jerzy Wyszyński – strona w przygotowaniu'

test.describe('Caddy: przełącznik COMING_SOON (HTTP)', () => {
  test.beforeEach(({}, testInfo) => {
    test.skip(testInfo.project.name !== chromiumDesktopProject, 'nagłówki HTTP sprawdzamy raz')
  })

  test('COMING_SOON=true: każda ścieżka zwraca stronę z noindex i no-store', async () => {
    for (const path of ['/', '/kontakt', '/blog/dowolny-wpis', '/admin', '/api/health']) {
      const response = await rawRequest({ port: comingSoonPort, path })
      expect(response.status, path).toBe(200)
      expect(response.headers['x-robots-tag'], path).toBe('noindex')
      expect(response.headers['cache-control'], path).toBe('no-store')
      expect(response.headers['content-type'], path).toContain('text/html')
      expect(response.body, path).toContain(`<title>${pageTitle}</title>`)
    }
  })

  test('COMING_SOON=true: HEAD zwraca 200 z noindex (jak curl -I)', async () => {
    const response = await rawRequest({ port: comingSoonPort, method: 'HEAD' })
    expect(response.status).toBe(200)
    expect(response.headers['x-robots-tag']).toBe('noindex')
  })

  test('COMING_SOON=true: robots.txt pozwala na indeksowanie, favicon to obraz', async () => {
    const robots = await rawRequest({ port: comingSoonPort, path: '/robots.txt' })
    expect(robots.status).toBe(200)
    expect(robots.headers['content-type']).toContain('text/plain')
    expect(robots.body).toBe('User-agent: *\nAllow: /\n')

    const favicon = await rawRequest({ port: comingSoonPort, path: '/favicon.ico' })
    expect(favicon.status).toBe(200)
    expect(favicon.headers['content-type']).toBe('image/png')
  })

  test('COMING_SOON=false: domena kieruje do aplikacji bez noindex', async () => {
    const response = await rawRequest({ port: appModePort, path: '/kontakt' })
    expect(response.status).toBe(200)
    expect(response.body).toBe(upstreamBody)
    expect(response.headers['x-robots-tag']).toBeUndefined()
  })

  for (const port of [comingSoonPort, appModePort]) {
    const mode = port === comingSoonPort ? 'true' : 'false'

    test(`COMING_SOON=${mode}: www przekierowuje 301 na domenę główną`, async () => {
      const response = await rawRequest({ port, host: `www.${testDomain}`, path: '/kontakt?x=1' })
      expect(response.status).toBe(301)
      expect(response.headers.location).toBe(`https://${testDomain}/kontakt?x=1`)
    })

    test(`COMING_SOON=${mode}: staging bez zmian (basic auth, noindex)`, async () => {
      const response = await rawRequest({ port, host: `test.${testDomain}` })
      expect(response.status).toBe(401)
      expect(response.headers['www-authenticate']).toContain('Basic')
    })
  }
})

test.describe('Strona „w przygotowaniu” w przeglądarce', () => {
  test('pierwsze wejście: treść, linki, brak zasobów zewnętrznych, dostępność i zrzut', async ({
    page,
  }) => {
    const externalRequests: string[] = []
    page.on('request', (request) => {
      const url = new URL(request.url())
      if (url.protocol !== 'data:' && url.hostname !== testDomain)
        externalRequests.push(request.url())
    })

    const response = await page.goto('/dowolna-sciezka')
    expect(response?.status()).toBe(200)
    await expect(page).toHaveTitle(pageTitle)
    await expect(page.locator('html')).toHaveAttribute('lang', 'pl')
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(
      'Kancelaria Radcy Prawnego Jerzy Wyszyński',
    )
    await expect(page.getByText('Strona w przygotowaniu')).toBeVisible()
    await expect(page.getByRole('link', { name: /531/ })).toHaveAttribute(
      'href',
      'tel:+48531455995',
    )
    await expect(page.getByRole('link', { name: 'j.wyszynski@rpjw.pl' })).toHaveAttribute(
      'href',
      'mailto:j.wyszynski@rpjw.pl',
    )
    await expect(page.getByRole('link', { name: 'Wyznacz trasę' })).toHaveAttribute(
      'href',
      /^https:\/\/www\.google\.com\/maps\/dir\/\?api=1&destination=/,
    )
    await expect(page.getByRole('img', { name: /Jerzy Wyszyński/ })).toBeVisible()
    expect(
      await page.locator('img').evaluate((image: HTMLImageElement) => image.naturalWidth),
    ).toBe(1000)

    const hasHorizontalScroll = await page.evaluate(
      () => document.documentElement.scrollWidth > document.documentElement.clientWidth,
    )
    expect(hasHorizontalScroll).toBe(false)

    await expectNoAxeViolations(page)
    expect(externalRequests).toEqual([])

    await expect(page).toHaveScreenshot('w-przygotowaniu.png', { fullPage: true })
  })
})
