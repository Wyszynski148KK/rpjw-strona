import { expect, test } from '@playwright/test'

import { isBuildServer, isStagingSite } from './helpers/environment'

const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000').replace(/\/$/, '')

const indexedRoutes = [
  '/',
  '/specjalizacje',
  '/specjalizacje/spory-z-bankami',
  '/oferta',
  '/o-mnie',
  '/kontakt',
  '/blog',
]

test.describe('SEO', () => {
  test('/dev/ui jest wyłączone z indeksowania', async ({ page }) => {
    test.skip(isBuildServer, '/dev/ui istnieje tylko w trybie deweloperskim')
    await page.goto('/dev/ui')

    await expect(page.locator('meta[name="robots"]')).toHaveAttribute(
      'content',
      'noindex, nofollow',
    )
  })

  for (const route of indexedRoutes) {
    test(`${route} ma tytuł, opis, canonical bez końcowego slasha i jest indeksowana`, async ({
      page,
    }) => {
      test.skip(isStagingSite, 'Staging nie jest indeksowany')
      await page.goto(route)
      await expect(page).toHaveTitle(/\S/)
      await expect(page.locator('meta[name="description"]')).toHaveAttribute('content', /\S{10,}/)
      await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
        'href',
        route === '/' ? new RegExp(`^${siteUrl}/?$`) : `${siteUrl}${route}`,
      )
      await expect(page.locator('meta[name="robots"][content*="noindex"]')).toHaveCount(0)
      await expect(page.locator('meta[property="og:locale"]')).toHaveAttribute('content', 'pl_PL')
    })
  }

  test('/strona-glowna przekierowuje na stronę główną na stałe', async ({ request }) => {
    const response = await request.get('/strona-glowna', { maxRedirects: 0 })
    expect([301, 308]).toContain(response.status())
    expect(response.headers().location).toMatch(/^(https?:\/\/[^/]+)?\/$/)
  })

  test('strona 404 ma noindex', async ({ page }) => {
    await page.goto('/tej-strony-nie-ma')
    await expect(page.locator('meta[name="robots"]').first()).toHaveAttribute('content', /noindex/)
    await expect(page.locator('meta[name="robots"]:not([content*="noindex"])')).toHaveCount(0)
  })

  test('sitemap zawiera opublikowane strony i specjalizacje, bez tras technicznych', async ({
    request,
  }) => {
    const response = await request.get('/sitemap.xml')
    expect(response.status()).toBe(200)
    const xml = await response.text()
    for (const route of [
      '/oferta',
      '/specjalizacje',
      '/specjalizacje/spory-z-bankami',
      '/regulamin',
      '/blog',
    ]) {
      expect(xml).toContain(`<loc>${siteUrl}${route}</loc>`)
    }
    expect(xml).not.toMatch(/\/(dev|admin|api|next|strona-glowna|szukaj)[/<?]/)
  })

  test('/dziekujemy ma noindex i nie trafia do sitemapy', async ({ page, request }) => {
    const response = await page.goto('/dziekujemy')
    expect(response?.status()).toBe(200)
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', /noindex/)
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
      'href',
      `${siteUrl}/dziekujemy`,
    )
    const sitemap = await (await request.get('/sitemap.xml')).text()
    expect(sitemap).not.toContain('/dziekujemy')
  })

  test('/mapa-strony ma noindex, linki do treści z CMS i nie trafia do sitemapy', async ({
    page,
    request,
  }) => {
    await page.goto('/mapa-strony')
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', /noindex/)
    for (const href of ['/oferta', '/specjalizacje/spory-z-bankami', '/regulamin', '/rodo']) {
      await expect(page.locator(`main a[href="${href}"]`)).toHaveCount(1)
    }
    const sitemap = await (await request.get('/sitemap.xml')).text()
    expect(sitemap).not.toContain('/mapa-strony')
  })

  test('/szukaj i wyniki wyszukiwania na blogu mają noindex', async ({ page }) => {
    await page.goto('/szukaj?q=spadek')
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', /noindex/)
    await page.goto('/blog?q=spadek')
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', /noindex/)
  })

  test('adres z końcowym ukośnikiem przekierowuje na adres bez ukośnika', async ({ request }) => {
    const response = await request.get('/oferta/', { maxRedirects: 0 })
    expect([301, 308]).toContain(response.status())
    expect(new URL(response.headers().location ?? '', siteUrl).pathname).toBe('/oferta')
  })

  test('nieznany stary adres nie przekierowuje, tylko zwraca 404', async ({ request }) => {
    const response = await request.get('/nieistniejacy-stary-wpis/', { maxRedirects: 5 })
    expect(response.status()).toBe(404)
  })

  test('/dev/ui nie istnieje w zbudowanej aplikacji', async ({ request }) => {
    test.skip(!isBuildServer, 'Dotyczy tylko zbudowanej aplikacji')
    const response = await request.get('/dev/ui')
    expect(response.status()).toBe(404)
  })
})

test.describe('SEO – robots', () => {
  test('robots.txt pozwala indeksować stronę i wskazuje sitemapę', async ({ request }) => {
    test.skip(isStagingSite, 'Dotyczy środowisk innych niż staging')
    const response = await request.get('/robots.txt')
    expect(response.status()).toBe(200)
    const body = await response.text()

    expect(body).toMatch(/^Allow: \/$/m)
    expect(body).toMatch(/^Allow: \/api\/media\/$/m)
    expect(body).toMatch(/^Disallow: \/admin$/m)
    expect(body).not.toMatch(/^Disallow: \/$/m)
    expect(body).toContain(`Sitemap: ${siteUrl}/sitemap.xml`)
  })

  test('poza stagingiem nie ma wstążki „Wersja testowa”', async ({ page }) => {
    test.skip(isStagingSite, 'Dotyczy środowisk innych niż staging')
    await page.goto('/')
    await expect(page.getByText('Wersja testowa')).toHaveCount(0)
  })

  test('staging: robots.txt blokuje całą stronę', async ({ request }) => {
    test.skip(!isStagingSite, 'Dotyczy tylko stagingu')
    const body = await (await request.get('/robots.txt')).text()

    expect(body).toMatch(/^Disallow: \/$/m)
    expect(body).not.toMatch(/^Allow:/m)
    expect(body).not.toContain('Sitemap:')
  })

  test('staging: strony mają noindex, nofollow i wstążkę „Wersja testowa”', async ({ page }) => {
    test.skip(!isStagingSite, 'Dotyczy tylko stagingu')
    for (const route of indexedRoutes) {
      await page.goto(route)
      await expect(page.locator('meta[name="robots"]')).toHaveAttribute(
        'content',
        'noindex, nofollow',
      )
    }
    await expect(page.getByRole('note')).toHaveText('Wersja testowa')
  })
})
