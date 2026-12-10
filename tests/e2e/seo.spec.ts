import { expect, test } from '@playwright/test'

const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000').replace(/\/$/, '')

const indexedRoutes = [
  '/',
  '/specjalizacje',
  '/specjalizacje/spory-z-bankami',
  '/oferta',
  '/o-mnie',
  '/kontakt',
]

test.describe('SEO', () => {
  test('/dev/ui jest wyłączone z indeksowania', async ({ page }) => {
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
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', /noindex/)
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
    ]) {
      expect(xml).toContain(`<loc>${siteUrl}${route}</loc>`)
    }
    expect(xml).not.toMatch(/\/(dev|admin|api|next|strona-glowna)[/<]/)
  })
})
