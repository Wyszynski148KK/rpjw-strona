import { expect, test } from '@playwright/test'

import { expectNoAxeViolations } from '../helpers/axe'
import { fixturePosts, newestFixturePost } from './setup/blogFixtures'
import { postTitleSelector } from './setup/selectors'

test.describe('Lista wpisów', () => {
  test('pokazuje wyróżniony najnowszy wpis, siatkę i paginację', async ({ page }) => {
    await page.goto('/blog')
    await expect(page.getByRole('heading', { level: 1, name: 'Blog' })).toBeVisible()
    const featured = page.getByRole('heading', { level: 2, name: newestFixturePost.title })
    await expect(featured).toBeVisible()
    await expect(page.getByRole('link', { name: 'Czytaj artykuł' })).toHaveAttribute(
      'href',
      `/blog/${newestFixturePost.slug}`,
    )
    await expect(page.locator(postTitleSelector)).toHaveCount(7)
    const pagination = page.getByRole('navigation', { name: 'Paginacja' })
    await expect(pagination.getByRole('link', { name: 'Strona 2' })).toHaveAttribute(
      'href',
      '/blog?strona=2',
    )
  })

  test('druga strona listy nie powtarza wpisów z pierwszej i ma własny canonical', async ({
    page,
  }) => {
    await page.goto('/blog')
    const firstPageTitles = await page.locator(postTitleSelector).allTextContents()
    await page.goto('/blog?strona=2')
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', /\/blog\?strona=2$/)
    const secondPageTitles = await page.locator(postTitleSelector).allTextContents()
    expect(secondPageTitles.length).toBeGreaterThan(0)
    expect(secondPageTitles.filter((title) => firstPageTitles.includes(title))).toEqual([])
  })

  test('strona poza zakresem i błędny numer zwracają 404', async ({ page }) => {
    expect((await page.goto('/blog?strona=99'))?.status()).toBe(404)
    expect((await page.goto('/blog?strona=abc'))?.status()).toBe(404)
  })

  test('filtr kategorii prowadzi do strony kategorii z jej wpisami', async ({ page }) => {
    await page.goto('/blog')
    const filter = page.getByRole('navigation', { name: 'Filtr kategorii' })
    await filter.getByRole('link', { name: 'Windykacja' }).click()
    await expect(page).toHaveURL(/\/blog\/kategoria\/windykacja$/)
    await expect(page.getByRole('heading', { level: 1, name: 'Blog: Windykacja' })).toBeVisible()
    await expect(
      page
        .getByRole('navigation', { name: 'Filtr kategorii' })
        .getByRole('link', { name: 'Windykacja' }),
    ).toHaveAttribute('aria-current', 'page')
    const windykacjaTitles = fixturePosts
      .filter((post) => post.categorySlug === 'windykacja')
      .map((post) => post.title)
    const titles = (await page.locator(postTitleSelector).allTextContents()).map((title) =>
      title.replace(/\u00A0/g, ' '),
    )
    expect(titles.length).toBeGreaterThan(0)
    expect(titles.every((title) => !title.includes('umowa kredytu'))).toBe(true)
    expect(titles.some((title) => windykacjaTitles.includes(title))).toBe(true)
  })

  test('nieznana kategoria zwraca 404', async ({ page }) => {
    expect((await page.goto('/blog/kategoria/nie-ma-takiej'))?.status()).toBe(404)
  })

  test('lista i kategoria są dostępne (axe)', async ({ page }) => {
    await page.goto('/blog')
    await expectNoAxeViolations(page)
    await page.goto('/blog/kategoria/kredyty-i-banki')
    await expectNoAxeViolations(page)
  })
})
