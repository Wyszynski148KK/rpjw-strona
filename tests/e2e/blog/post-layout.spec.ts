import { expect, test } from '@playwright/test'

import { isDesktopProject } from '../helpers/projects'
import {
  authorFixturePost,
  authorFixturePostPath,
  inheritanceOldPostSlug,
  postWithoutImagePath,
  specializationWithPostsPath,
} from './setup/blogFixtures'

import type { Page } from '@playwright/test'

const relatedPostsHeading = 'Powiązane wpisy z bloga'

async function postCardClasses(page: Page, scope?: string): Promise<string[]> {
  const root = scope ? page.locator(scope) : page.locator('main')
  return root
    .locator('[data-post-card]')
    .evaluateAll((cards) => cards.map((card) => card.getAttribute('class') ?? ''))
}

async function horizontalOverflow(page: Page) {
  return page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)
}

test.describe('Kafle powiązanych wpisów', () => {
  test('specjalizacja i wpis używają tego samego kafla co lista bloga', async ({ page }) => {
    await page.goto('/blog')
    const [listingClass] = await postCardClasses(page)
    expect(listingClass).toBeTruthy()

    await page.goto(specializationWithPostsPath)
    const specializationGroup = page
      .getByRole('heading', { level: 2, name: relatedPostsHeading })
      .locator('xpath=..')
    const specializationCards = specializationGroup.locator('[data-post-card]')
    await expect(specializationCards).toHaveCount(3)
    for (const className of await specializationCards.evaluateAll((cards) =>
      cards.map((card) => card.getAttribute('class')),
    )) {
      expect(className).toBe(listingClass)
    }
    await expect(specializationCards.first()).toContainText('Dowiedz się więcej')

    await page.goto(postWithoutImagePath)
    const postCards = await postCardClasses(page, 'section[aria-labelledby="powiazane-wpisy"]')
    expect(postCards.length).toBeGreaterThan(0)
    expect(postCards.length).toBeLessThanOrEqual(3)
    expect(new Set(postCards)).toEqual(new Set([listingClass]))
  })

  test('kafle w jednym rzędzie mają równą wysokość, a link jest na dole', async ({ page }) => {
    test.skip(!isDesktopProject(test.info()), 'trzy kolumny tylko na komputerze')
    await page.goto(specializationWithPostsPath)
    const cards = page.locator('[data-post-card]')
    await expect(cards).toHaveCount(3)
    const boxes = await cards.evaluateAll((items) =>
      items.map((item) => {
        const card = item.getBoundingClientRect()
        const more = item.lastElementChild?.lastElementChild?.getBoundingClientRect()
        return {
          top: card.top,
          height: card.height,
          moreBottomGap: card.bottom - (more?.bottom ?? 0),
        }
      }),
    )
    const heights = boxes.map((box) => Math.round(box.height))
    expect(Math.max(...heights) - Math.min(...heights)).toBeLessThanOrEqual(1)
    const gaps = boxes.map((box) => Math.round(box.moreBottomGap))
    expect(Math.max(...gaps) - Math.min(...gaps)).toBeLessThanOrEqual(1)
  })

  for (const path of [
    specializationWithPostsPath,
    postWithoutImagePath,
    `/blog/${inheritanceOldPostSlug}`,
  ]) {
    test(`brak poziomego przewijania: ${path}`, async ({ page }) => {
      await page.goto(path)
      expect(await horizontalOverflow(page)).toBeLessThanOrEqual(0)
    })
  }
})

test.describe('Układ wpisu', () => {
  test('lead nie powtarza pierwszego akapitu starego wpisu', async ({ page }) => {
    await page.goto(`/blog/${inheritanceOldPostSlug}`)
    await expect(page.locator('.prose .lead')).toHaveCount(0)
    await expect(
      page.locator('.prose').getByText(/chciałbym napisać o\s+temacie odrzucenia spadku/),
    ).toHaveCount(1)
  })

  test('odstępy: treść odsunięta od hero, CTA od powiązanych wpisów', async ({ page }) => {
    await page.goto(postWithoutImagePath)
    const header = await page.locator('article > header').boundingBox()
    const toc = await page.getByRole('complementary', { name: 'Spis treści' }).boundingBox()
    const prose = await page.locator('.prose').boundingBox()
    const firstColumnTop = Math.min(toc?.y ?? Infinity, prose?.y ?? Infinity)
    expect(firstColumnTop - ((header?.y ?? 0) + (header?.height ?? 0))).toBeGreaterThanOrEqual(55)

    const cta = await page
      .getByRole('heading', { name: 'Umów spotkanie w tej sprawie' })
      .locator('xpath=..')
      .boundingBox()
    const related = await page.locator('section[aria-labelledby="powiazane-wpisy"]').boundingBox()
    expect((related?.y ?? 0) - ((cta?.y ?? 0) + (cta?.height ?? 0))).toBeGreaterThanOrEqual(71)
    expect((cta?.x ?? 0) + (cta?.width ?? 0)).toBeLessThanOrEqual(
      (prose?.x ?? 0) + (prose?.width ?? 0) + 1,
    )
  })

  test('lead wpisu testowego nie powtarza pierwszego akapitu', async ({ page }) => {
    const response = await page.goto(authorFixturePostPath)
    expect(response?.status(), `Wpis ${authorFixturePostPath} powinien zwracać 200`).toBe(200)
    await expect(page.locator('.prose .lead')).toHaveCount(0)
    await expect(page.locator('.prose').getByText(authorFixturePost.opening)).toHaveCount(1)
  })

  test('ramka autora ma małe zdjęcie i szerokość kolumny treści', async ({ page }) => {
    const response = await page.goto(authorFixturePostPath)
    expect(response?.status(), `Wpis ${authorFixturePostPath} powinien zwracać 200`).toBe(200)
    const author = page.getByRole('complementary', { name: 'O autorze' })
    await expect(
      author,
      'Ramka autora (<aside aria-label="O autorze">) powinna być widoczna – wpis testowy ma autora',
    ).toBeVisible()
    expect(await author.evaluate((element) => element.tagName)).toBe('ASIDE')
    const box = await author.boundingBox()
    const prose = await page.locator('.prose').boundingBox()
    const photo = await author.locator('[aria-hidden="true"]').first().boundingBox()
    expect(Math.round(photo?.width ?? 0)).toBeLessThanOrEqual(130)
    expect(Math.round(((photo?.height ?? 0) / (photo?.width ?? 1)) * 100) / 100).toBeCloseTo(
      1.25,
      1,
    )
    expect(Math.abs((box?.width ?? 0) - (prose?.width ?? 0))).toBeLessThanOrEqual(1)
  })

  test('obrazek wpisu jest serwowany z folderu mediów (200)', async ({ page, request }) => {
    const filePath = `/api/media/file/${authorFixturePost.imageFile}`
    const file = await request.get(filePath)
    expect(file.status(), filePath).toBe(200)
    expect(file.headers()['content-type']).toMatch(/^image\//)

    const response = await page.goto(authorFixturePostPath)
    expect(response?.status(), `Wpis ${authorFixturePostPath} powinien zwracać 200`).toBe(200)
    const image = page
      .locator('main img[src*="api%2Fmedia%2Ffile"], main img[src*="/api/media/file/"]')
      .first()
    await image.scrollIntoViewIfNeeded()
    await expect
      .poll(() => image.evaluate((element: HTMLImageElement) => element.naturalWidth))
      .toBeGreaterThan(0)
    const optimized = await request.get(
      await image.evaluate((element: HTMLImageElement) => element.currentSrc),
    )
    expect(optimized.status()).toBe(200)
  })
})
