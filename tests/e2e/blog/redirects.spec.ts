import { expect, test } from '@playwright/test'

import { draftOldPostSlug, publishedOldPostSlug } from './setup/blogFixtures'

import type { APIRequestContext } from '@playwright/test'

async function expectRedirect(request: APIRequestContext, from: string, to: string, status = 301) {
  const response = await request.get(from, { maxRedirects: 0 })
  expect(response.status(), from).toBe(status)
  expect(new URL(response.headers().location ?? '', 'http://x').pathname, from).toBe(to)
}

test.describe('Przekierowania ze starej strony', () => {
  test('stary adres opublikowanego wpisu → nowy adres w jednym skoku 301', async ({ request }) => {
    await expectRedirect(request, `/${publishedOldPostSlug}/`, `/blog/${publishedOldPostSlug}`)
    await expectRedirect(request, `/${publishedOldPostSlug}`, `/blog/${publishedOldPostSlug}`)
  })

  test('stare podstrony i archiwa → nowe sekcje', async ({ request }) => {
    await expectRedirect(request, '/kancelaria/', '/o-mnie')
    await expectRedirect(request, '/oferta/klienci-biznesowi/', '/oferta')
    await expectRedirect(request, '/zakres-uslug/', '/specjalizacje')
    await expectRedirect(request, '/category/porady/', '/blog')
    await expectRedirect(request, '/tag/covid-19/', '/blog')
    await expectRedirect(request, '/author/admin/', '/o-mnie')
  })

  test('końcowy ukośnik bez przekierowania z panelu → adres bez ukośnika', async ({ request }) => {
    await expectRedirect(request, '/blog/', '/blog', 308)
    await expectRedirect(request, '/kontakt/', '/kontakt', 308)
  })

  test('stary adres wpisu w szkicu nie przekierowuje', async ({ request }) => {
    const response = await request.get(`/${draftOldPostSlug}`, { maxRedirects: 0 })
    expect(response.status()).toBe(404)
  })

  test('sitemap zawiera opublikowane wpisy i kategorie, bez szkiców', async ({ request }) => {
    const body = await (await request.get('/sitemap.xml')).text()
    expect(body).toContain(`/blog/${publishedOldPostSlug}</loc>`)
    expect(body).toContain('/blog/kategoria/windykacja</loc>')
    expect(body).toContain('/blog</loc>')
    expect(body).not.toContain(`/blog/${draftOldPostSlug}</loc>`)
  })
})
