import { expect, test } from '@playwright/test'

import { isBuildServer, isStagingSite } from './helpers/environment'
import { sitemapUrls } from './helpers/sitemap'
import { checkJsonLd } from '../../src/lib/seo/audit/checkJsonLd'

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
    test.skip(isStagingSite, 'Na stagingu nie ma sitemapy')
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
    for (const url of await sitemapUrls(request)) {
      expect(url).not.toMatch(/\/(dev|admin|api|next|strona-glowna|szukaj)(\/|$)|\?/)
    }
  })

  test('/dziekujemy ma noindex i nie trafia do sitemapy', async ({ page, request }) => {
    const response = await page.goto('/dziekujemy')
    expect(response?.status()).toBe(200)
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', /noindex/)
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
      'href',
      `${siteUrl}/dziekujemy`,
    )
    expect(await sitemapUrls(request)).not.toContain(`${siteUrl}/dziekujemy`)
  })

  test('/mapa-strony jest indeksowana, ma linki do treści z CMS i trafia do sitemapy', async ({
    page,
    request,
  }) => {
    await page.goto('/mapa-strony')
    if (!isStagingSite) {
      await expect(page.locator('meta[name="robots"][content*="noindex"]')).toHaveCount(0)
      expect(await sitemapUrls(request)).toContain(`${siteUrl}/mapa-strony`)
    }
    for (const href of ['/oferta', '/specjalizacje/spory-z-bankami', '/regulamin', '/rodo']) {
      await expect(page.locator(`main a[href="${href}"]`)).toHaveCount(1)
    }
  })

  test('/szukaj i wyniki wyszukiwania na blogu mają noindex', async ({ page }) => {
    await page.goto('/szukaj?q=spadek')
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', /noindex/)
    await page.goto('/blog?q=spadek')
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', /noindex/)
  })

  test('adres z końcowym ukośnikiem przekierowuje na adres bez ukośnika', async ({ request }) => {
    const response = await request.get('/oferta/', { maxRedirects: 0 })
    expect(response.status()).toBe(301)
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

test.describe('SEO – dane strukturalne i grafiki', () => {
  for (const route of [...indexedRoutes, '/umow-spotkanie', '/regulamin']) {
    test(`${route} ma kompletne dane strukturalne`, async ({ request }) => {
      const html = await (await request.get(route)).text()
      const scripts = [
        ...html.matchAll(/<script[^>]*type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g),
      ].map(([, json]) => json)
      expect(checkJsonLd(route, scripts)).toEqual([])
    })
  }

  test('dane kancelarii w JSON-LD są takie same jak w stopce', async ({ page }) => {
    await page.goto('/')
    const scripts = await page.locator('script[type="application/ld+json"]').allTextContents()
    const graph = scripts.flatMap((json) => JSON.parse(json)['@graph'] ?? [])
    const office = graph.find((node) => [node['@type']].flat().includes('LegalService'))
    const footer = (await page.locator('footer').innerText()).replace(/\s+/g, ' ')
    for (const value of [
      office.telephone,
      office.email,
      office.address.streetAddress,
      office.address.postalCode,
    ]) {
      expect(footer).toContain(value)
    }
  })

  test('grafika Open Graph jest obrazem PNG 1200 × 630', async ({ page, request }) => {
    for (const route of ['/', '/specjalizacje/spory-z-bankami', '/kontakt']) {
      await page.goto(route)
      const url = await page.locator('meta[property="og:image"]').getAttribute('content')
      const response = await request.get(new URL(url ?? '').pathname)
      expect(response.status(), route).toBe(200)
      expect(response.headers()['content-type'], route).toBe('image/png')
      const body = await response.body()
      expect([body.readUInt32BE(16), body.readUInt32BE(20)], route).toEqual([1200, 630])
    }
  })
})

test.describe('SEO – sitemapa i llms.txt', () => {
  test('każdy adres z sitemapy zwraca 200, jest indeksowany i zgodny z canonical', async ({
    page,
    request,
  }) => {
    test.skip(isStagingSite, 'Na stagingu nie ma sitemapy')
    test.setTimeout(180_000)
    const xml = await (await request.get('/sitemap.xml')).text()
    const parserErrors = await page.evaluate(
      (source) =>
        new DOMParser().parseFromString(source, 'application/xml').querySelectorAll('parsererror')
          .length,
      xml,
    )
    expect(parserErrors).toBe(0)
    const urls = await sitemapUrls(request)
    expect(new Set(urls).size).toBe(urls.length)
    expect(urls.length).toBeGreaterThan(20)
    for (const url of urls) {
      const { pathname } = new URL(url)
      const response = await request.get(pathname, { maxRedirects: 0 })
      expect(response.status(), url).toBe(200)
      const html = await response.text()
      expect(html.match(/<link rel="canonical" href="([^"]+)"/)?.[1], url).toBe(url)
      expect(html, url).not.toMatch(/<meta name="robots" content="[^"]*noindex/)
    }
  })

  test('llms.txt i llms-full.txt są plikami tekstowymi z działającymi linkami', async ({
    request,
  }) => {
    test.skip(isStagingSite, 'Na stagingu pliki nie istnieją')
    test.setTimeout(120_000)
    for (const path of ['/llms.txt', '/llms-full.txt']) {
      const response = await request.get(path)
      expect(response.status(), path).toBe(200)
      expect(response.headers()['content-type'], path).toBe('text/plain; charset=utf-8')
      const body = await response.text()
      expect(body, path).toMatch(/^# \S/)
      expect(body, path).toContain('nie są poradą prawną')
      expect(body, path).not.toContain('DO UZUPEŁNIENIA')
    }
    const llms = await (await request.get('/llms.txt')).text()
    expect(llms).toMatch(/^> \S/m)
    expect(llms).toContain('## Specjalizacje')
    const links = [...llms.matchAll(/\]\((https?:[^)]+)\)/g)].map(([, url]) => url)
    expect(links.length).toBeGreaterThan(5)
    for (const url of links) {
      const { pathname } = new URL(url)
      expect((await request.get(pathname, { maxRedirects: 0 })).status(), url).toBe(200)
    }
  })

  test('staging: sitemapa, llms.txt i llms-full.txt zwracają 404', async ({ request }) => {
    test.skip(!isStagingSite, 'Dotyczy tylko stagingu')
    for (const path of ['/sitemap.xml', '/llms.txt', '/llms-full.txt']) {
      expect((await request.get(path)).status(), path).toBe(404)
    }
  })
})

test.describe('ikony strony', () => {
  const icons = [
    { path: '/favicon.ico', type: /image\/(x-icon|vnd\.microsoft\.icon)/ },
    { path: '/icon.svg', type: /image\/svg\+xml/ },
    { path: '/apple-icon.png', type: /image\/png/ },
    { path: '/brand/ikona-kancelaria-192.png', type: /image\/png/ },
    { path: '/brand/ikona-kancelaria-512.png', type: /image\/png/ },
  ]

  for (const { path, type } of icons) {
    test(`${path} jest dostępna`, async ({ request }) => {
      const response = await request.get(path)
      expect(response.status()).toBe(200)
      expect(response.headers()['content-type']).toMatch(type)
    })
  }

  test('strona główna wskazuje ikony i manifest', async ({ page, request }) => {
    await page.goto('/')
    await expect(page.locator('link[rel="icon"][href^="/favicon.ico"]')).toHaveCount(1)
    await expect(page.locator('link[rel="icon"][type="image/svg+xml"]')).toHaveCount(1)
    await expect(page.locator('link[rel="apple-touch-icon"]')).toHaveAttribute('sizes', '180x180')
    await expect(page.locator('link[rel="manifest"]')).toHaveAttribute(
      'href',
      '/manifest.webmanifest',
    )
    const manifest = await (await request.get('/manifest.webmanifest')).json()
    expect(manifest).toMatchObject({ lang: 'pl', theme_color: expect.stringMatching(/^#/) })
    expect(manifest.icons.length).toBeGreaterThanOrEqual(2)
  })
})
