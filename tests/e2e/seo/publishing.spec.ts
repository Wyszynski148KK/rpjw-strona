import { expect, test } from '@playwright/test'

import { createPost, deletePost, loginToPanel, updatePost } from './setup/panelApi'
import { isDesktopProject } from '../helpers/projects'
import { sitemapUrls } from '../helpers/sitemap'

import type { APIRequestContext } from '@playwright/test'

const textOf = async (request: APIRequestContext, path: string) => (await request.get(path)).text()

const redirectMapRefreshMs = 40_000

let panel: APIRequestContext

test.beforeEach(async ({}, testInfo) => {
  test.skip(!isDesktopProject(testInfo), 'Publikację sprawdzamy raz na silnik przeglądarki')
  panel = await loginToPanel()
})

test('wpis trafia do sitemapy i llms.txt po publikacji, a znika po usunięciu', async ({
  request,
  baseURL,
}, testInfo) => {
  const slug = `seo-publikacja-${testInfo.project.name}`
  const url = `${baseURL}/blog/${slug}`
  const title = `Publikacja wpisu ${testInfo.project.name}`
  const content = `Treść widoczna po publikacji ${slug}.`
  const id = await createPost(panel, { title, slug, content, _status: 'draft' })

  expect(await sitemapUrls(request)).not.toContain(url)
  expect(await textOf(request, '/llms.txt')).not.toContain(url)
  expect(await textOf(request, '/llms-full.txt')).not.toContain(content)

  await updatePost(panel, id, { _status: 'published' })
  expect(await sitemapUrls(request)).toContain(url)
  expect(await textOf(request, '/llms.txt')).toContain(`[${title}](${url})`)
  expect(await textOf(request, '/llms-full.txt')).toContain(content)

  await deletePost(panel, id)
  expect(await sitemapUrls(request)).not.toContain(url)
  expect(await textOf(request, '/llms.txt')).not.toContain(url)
})

test('wpis z noindex nie trafia do sitemapy i ma noindex na stronie', async ({
  request,
  page,
  baseURL,
}, testInfo) => {
  const slug = `seo-noindex-${testInfo.project.name}`
  const id = await createPost(panel, {
    title: `Wpis bez indeksowania ${testInfo.project.name}`,
    slug,
    content: 'Treść wpisu bez indeksowania.',
    _status: 'published',
    meta: { noindex: true },
  })
  expect(await sitemapUrls(request)).not.toContain(`${baseURL}/blog/${slug}`)
  await page.goto(`/blog/${slug}`)
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', /noindex/)
  await deletePost(panel, id)
})

test('treść do weryfikacji jest na stronie, ale nie w llms.txt i llms-full.txt', async ({
  request,
}, testInfo) => {
  const slug = `seo-weryfikacja-${testInfo.project.name}`
  const content = `Treść czekająca na weryfikację ${slug}.`
  const id = await createPost(panel, {
    title: `Wpis do weryfikacji ${testInfo.project.name}`,
    slug,
    content,
    _status: 'published',
    needsReview: true,
  })
  expect((await request.get(`/blog/${slug}`)).status()).toBe(200)
  expect(await textOf(request, '/llms.txt')).not.toContain(slug)
  expect(await textOf(request, '/llms-full.txt')).not.toContain(content)
  await deletePost(panel, id)
})

test('dwie zmiany sluga dają jeden skok 301 ze wszystkich starych adresów', async ({
  request,
  baseURL,
}, testInfo) => {
  const slugs = ['pierwszy', 'drugi', 'trzeci'].map(
    (name) => `seo-adres-${name}-${testInfo.project.name}`,
  )
  const id = await createPost(panel, {
    title: `Zmiana adresu ${testInfo.project.name}`,
    slug: slugs[0],
    content: 'Treść wpisu ze zmienianym adresem.',
    _status: 'published',
  })
  await updatePost(panel, id, { slug: slugs[1], _status: 'published' })
  await updatePost(panel, id, { slug: slugs[2], _status: 'published' })

  for (const oldSlug of slugs.slice(0, 2)) {
    for (const path of [`/blog/${oldSlug}`, `/blog/${oldSlug}/`]) {
      await expect
        .poll(async () => (await request.get(path, { maxRedirects: 0 })).status(), {
          message: path,
          timeout: redirectMapRefreshMs,
        })
        .toBe(301)
      const { location } = (await request.get(path, { maxRedirects: 0 })).headers()
      expect(new URL(location, baseURL).pathname, path).toBe(`/blog/${slugs[2]}`)
    }
  }
  expect((await request.get(`/blog/${slugs[2]}`, { maxRedirects: 0 })).status()).toBe(200)
  const urls = await sitemapUrls(request)
  expect(urls).toContain(`${baseURL}/blog/${slugs[2]}`)
  expect(urls).not.toContain(`${baseURL}/blog/${slugs[0]}`)
  await deletePost(panel, id)
})

test('stary adres ze strony jerzywyszynski.pl prowadzi jednym skokiem 301 do wpisu', async ({
  request,
  baseURL,
}) => {
  const slug = 'jak-wykreslic-sie-z-rejestru-dluznikow'
  const response = await request.get(`/${slug}/`, { maxRedirects: 0 })
  expect(response.status()).toBe(301)
  const target = new URL(response.headers().location, baseURL).pathname
  expect(target).toBe(`/blog/${slug}`)
  expect((await request.get(target, { maxRedirects: 0 })).status()).toBe(200)
})
