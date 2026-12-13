import { expect, test } from '@playwright/test'

import { expectNoAxeViolations } from '../helpers/axe'
import { draftOldPostSlug, newestFixturePost, publishedOldPostSlug } from './setup/blogFixtures'

import type { Page } from '@playwright/test'

const desktopWidth = 1200

const postPath = `/blog/${newestFixturePost.slug}`

function tableOfContents(page: Page) {
  return page.getByRole('complementary', { name: 'Spis treści' })
}

test.describe('Wpis na blogu', () => {
  test('ma jeden H1, spis treści, zastrzeżenie i powiązane wpisy', async ({ page }) => {
    await page.goto(postPath)
    await expect(page.getByRole('heading', { level: 1 })).toHaveCount(1)
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(newestFixturePost.title)
    const toc = tableOfContents(page)
    await expect(toc.getByRole('link', { name: 'Od czego zacząć' })).toHaveAttribute(
      'href',
      '#od-czego-zaczac',
    )
    await expect(page.locator('h2#od-czego-zaczac')).toHaveText('Od czego zacząć')
    await expect(page.getByRole('note')).toContainText('nie stanowi porady prawnej')
    await expect(page.getByRole('heading', { level: 2, name: 'Powiązane wpisy' })).toBeVisible()
    await expect(page.getByRole('link', { name: 'Umów spotkanie' }).last()).toBeVisible()
  })

  test('link w spisie treści przewija do sekcji', async ({ page }) => {
    await page.goto(postPath)
    const toc = tableOfContents(page)
    await toc.getByRole('link', { name: 'Co dalej' }).click()
    await expect(page).toHaveURL(/#co-dalej$/)
    await expect(page.locator('h2#co-dalej')).toBeInViewport()
  })

  test('ma dane strukturalne BlogPosting i okruszki', async ({ page }) => {
    await page.goto(postPath)
    const jsonLd = await page.locator('script[type="application/ld+json"]').allTextContents()
    expect(jsonLd.some((value) => value.includes('"BlogPosting"'))).toBe(true)
    expect(jsonLd.some((value) => value.includes('"BreadcrumbList"'))).toBe(true)
    await expect(page.locator('meta[property="og:type"]')).toHaveAttribute('content', 'article')
  })

  test('treść, spis treści i zastrzeżenie są w HTML bez JavaScriptu', async ({ browser }) => {
    const context = await browser.newContext({ javaScriptEnabled: false })
    const page = await context.newPage()
    await page.goto(`/blog/${publishedOldPostSlug}`)
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(
      'Jak wykreślić się z „rejestru dłużników”?',
    )
    await expect(page.getByText('Krajowy Rejestr Długów S.A.').first()).toBeVisible()
    await expect(page.getByRole('note')).toContainText('nie stanowi porady prawnej')
    await context.close()
  })

  test('szkic nie jest dostępny publicznie', async ({ page }) => {
    expect((await page.goto(`/blog/${draftOldPostSlug}`))?.status()).toBe(404)
  })

  test('wpis jest dostępny (axe)', async ({ page }) => {
    await page.goto(postPath)
    await expectNoAxeViolations(page)
  })

  test('spis treści jest przyklejony na komputerze i podświetla bieżącą sekcję', async ({
    page,
  }) => {
    const viewport = page.viewportSize()
    test.skip(!viewport || viewport.width < desktopWidth, 'Kolumna spisu tylko od 1200 px')
    await page.goto(postPath)
    const toc = tableOfContents(page)
    await page.locator('h2#co-dalej').scrollIntoViewIfNeeded()
    await page.mouse.wheel(0, 200)
    await expect.poll(async () => Math.round((await toc.boundingBox())?.y ?? 0)).toBe(110)
    await expect(toc.locator('[aria-current="location"]')).toHaveCount(1)
  })

  test('wpis bez nagłówków nie ma spisu treści, a treść ma pełną szerokość kolumny', async ({
    page,
  }) => {
    await page.goto(`/blog/${publishedOldPostSlug}`)
    await expect(tableOfContents(page)).toHaveCount(0)
    const viewport = page.viewportSize()
    const lead = await page.locator('.prose .lead').boundingBox()
    expect(lead?.width ?? 0).toBeGreaterThanOrEqual(Math.min(700, (viewport?.width ?? 0) - 60))
  })

  test('udostępnianie: zwykłe linki z kanonicznym adresem, bez zewnętrznych skryptów', async ({
    page,
  }) => {
    await page.goto(postPath)
    const canonical = await page.locator('link[rel="canonical"]').getAttribute('href')
    const encoded = encodeURIComponent(canonical ?? '')
    const facebook = page.getByRole('link', { name: 'Facebook – udostępnij wpis' })
    await expect(facebook).toHaveAttribute(
      'href',
      `https://www.facebook.com/sharer/sharer.php?u=${encoded}`,
    )
    await expect(facebook).toHaveAttribute('target', '_blank')
    await expect(facebook).toHaveAttribute('rel', 'noopener noreferrer')
    await expect(page.getByRole('link', { name: 'LinkedIn – udostępnij wpis' })).toHaveAttribute(
      'href',
      `https://www.linkedin.com/sharing/share-offsite/?url=${encoded}`,
    )
    await expect(page.getByRole('link', { name: 'E-mail – wyślij link do wpisu' })).toHaveAttribute(
      'href',
      new RegExp(`^mailto:\\?subject=.+&body=.+${encoded}$`),
    )
    const scripts = await page
      .locator('script[src]')
      .evaluateAll((nodes) => nodes.map((node) => node.getAttribute('src') ?? ''))
    expect(scripts.filter((src) => /facebook|linkedin|addthis|sharethis/i.test(src))).toEqual([])
    await expect(page.locator('meta[name="twitter:card"]')).toHaveAttribute(
      'content',
      'summary_large_image',
    )
  })
})
