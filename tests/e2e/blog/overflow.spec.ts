import { expect, test } from '@playwright/test'

import { isDesktopProject } from '../helpers/projects'
import {
  publishedOldPostSlug,
  wideContentFixturePost,
  wideContentLongUrl,
} from './setup/blogFixtures'

import type { APIRequestContext, Page } from '@playwright/test'

const viewports = [
  { name: '1440 px', width: 1440, height: 900, isMobile: false },
  { name: '768 px', width: 768, height: 1024, isMobile: false },
  { name: '375 px', width: 375, height: 812, isMobile: true },
] as const

type PostsResponse = { docs: { slug?: string | null }[] }

async function publishedPostSlugs(request: APIRequestContext): Promise<string[]> {
  const response = await request.get('/api/posts', {
    params: {
      limit: '500',
      depth: '0',
      'select[slug]': 'true',
      'where[_status][equals]': 'published',
    },
  })
  expect(response.ok()).toBe(true)
  const body = (await response.json()) as PostsResponse
  return body.docs.map((post) => post.slug).filter((slug): slug is string => Boolean(slug))
}

async function horizontalOverflow(page: Page) {
  return page.evaluate(() => ({
    scrollWidth: document.documentElement.scrollWidth,
    innerWidth: window.innerWidth,
  }))
}

test.describe('Wpis bez poziomego przewijania strony', () => {
  let slugs: string[] = []

  test.beforeAll(async ({ request }, testInfo) => {
    test.skip(!isDesktopProject(testInfo), 'szerokości okna ustawiane w teście')
    slugs = await publishedPostSlugs(request)
    expect(slugs).toContain(wideContentFixturePost.slug)
    expect(slugs).toContain(publishedOldPostSlug)
  })

  for (const viewport of viewports) {
    test(`żaden opublikowany wpis nie jest szerszy niż okno (${viewport.name})`, async ({
      browser,
    }) => {
      test.setTimeout(slugs.length * 15_000 + 30_000)
      const context = await browser.newContext({
        viewport: { width: viewport.width, height: viewport.height },
        isMobile: viewport.isMobile,
        hasTouch: viewport.isMobile,
      })
      const page = await context.newPage()
      const overflowing: string[] = []
      for (const slug of slugs) {
        await page.goto(`/blog/${slug}`, { waitUntil: 'load' })
        const { scrollWidth, innerWidth } = await horizontalOverflow(page)
        if (scrollWidth > innerWidth) overflowing.push(`${slug}: ${scrollWidth} > ${innerWidth}`)
      }
      await context.close()
      expect(overflowing).toEqual([])
    })
  }

  test('długi link i tabela mieszczą się w kolumnie treści', async ({ browser }) => {
    const context = await browser.newContext({
      viewport: { width: 375, height: 812 },
      isMobile: true,
      hasTouch: true,
    })
    const page = await context.newPage()
    await page.goto(`/blog/${wideContentFixturePost.slug}`)
    const link = page.getByRole('link', { name: wideContentLongUrl })
    await expect(link).toBeVisible()
    const region = page.getByRole('region', { name: /Tabela/ })
    await expect(region).toHaveAttribute('tabindex', '0')
    const sizes = await region.evaluate((element) => ({
      clientWidth: element.clientWidth,
      scrollWidth: element.scrollWidth,
      tableWidth: element.querySelector('table')?.getBoundingClientRect().width ?? 0,
    }))
    expect(sizes.tableWidth).toBeGreaterThan(sizes.clientWidth)
    expect(sizes.scrollWidth).toBeGreaterThan(sizes.clientWidth)
    const linkBox = await link.boundingBox()
    expect(linkBox && linkBox.x + linkBox.width).toBeLessThanOrEqual(375)
    await context.close()
  })
})
