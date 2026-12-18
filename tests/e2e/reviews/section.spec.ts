import { expect, test } from '@playwright/test'

import { reviewsSeed } from '../../../src/payload/seed/data/reviews'
import { expectNoAxeViolations } from '../helpers/axe'
import { waitForHydration } from '../helpers/hydration'

import type { Locator, Page } from '@playwright/test'

const visibleSeed = reviewsSeed.filter((review) => review.visible)

const normalize = (value: string) =>
  value.replace(/<[^>]+>/g, '').replace(/&nbsp;|&#160;|&#xa0;|\u00a0/gi, ' ')

const reviewsRegion = (page: Page) => page.locator('section#opinie')

const isInsideTrack = (card: Locator) =>
  card.evaluate((element) => {
    const track = element.closest('[role="region"]')?.getBoundingClientRect()
    const box = element.getBoundingClientRect()
    return Boolean(track && box.left >= track.left - 2 && box.right <= track.right + 2)
  })

async function countVisibleCards(page: Page): Promise<number> {
  const cards = await reviewsRegion(page).getByRole('article').all()
  const inside = await Promise.all(cards.map(isInsideTrack))
  return inside.filter(Boolean).length
}

test('wszystkie widoczne opinie są w HTML z serwera, ukryta nie, bez danych Review', async ({
  request,
}) => {
  const html = await (await request.get('/')).text()
  const text = normalize(html)
  for (const review of visibleSeed) {
    expect(text).toContain(review.author)
    expect(text).toContain(review.text)
  }
  expect(html).not.toContain('Przemko')
  expect(html).not.toMatch(/AggregateRating|"@type":\s*"Review"|"review":/)
})

test('sekcja stoi między „O mnie” a „Rezerwacja online” i ma białe tło', async ({ page }) => {
  await page.goto('/')
  const eyebrows = (await page.locator('main .eyebrow').allTextContents()).map(normalize)
  const index = eyebrows.indexOf('Opinie')
  expect(eyebrows.slice(index - 1, index + 2)).toEqual(['O mnie', 'Opinie', 'Rezerwacja online'])
  await expect(reviewsRegion(page)).toHaveCSS('background-color', 'rgb(255, 255, 255)')
})

test('domyślnie nie ma jej na O mnie i Kontakt', async ({ request }) => {
  for (const path of ['/o-mnie', '/kontakt']) {
    expect(await (await request.get(path)).text()).not.toContain('id="opinie"')
  }
})

test('karuzela: 3, 2 i 1 karta, strzałki, klawiatura, dostępność', async ({ page }, testInfo) => {
  await page.goto('/')
  await waitForHydration(page)
  const section = reviewsRegion(page)
  await section.scrollIntoViewIfNeeded()
  const width = page.viewportSize()?.width ?? 0
  const perView = width >= 1021 ? 3 : width >= 641 ? 2 : 1
  expect(await countVisibleCards(page)).toBe(perView)

  const previous = section.getByRole('button', { name: 'Poprzednie opinie' })
  const next = section.getByRole('button', { name: 'Następne opinie' })
  const cards = section.getByRole('article')
  await expect(previous).toBeDisabled()
  await next.click()
  await expect(previous).toBeEnabled()
  await expect.poll(() => isInsideTrack(cards.nth(1))).toBe(true)
  await expect.poll(() => isInsideTrack(cards.nth(0))).toBe(false)

  const track = section.getByRole('region', { name: /Lista opinii/ })
  await track.focus()
  await page.keyboard.press('ArrowLeft')
  await expect(previous).toBeDisabled()
  for (let step = 0; step < visibleSeed.length - perView; step++) {
    await expect(next).toBeEnabled()
    await page.keyboard.press('ArrowRight')
    await expect.poll(() => isInsideTrack(cards.nth(step + perView))).toBe(true)
  }
  await expect(next).toBeDisabled()

  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth - window.innerWidth,
  )
  expect(overflow).toBeLessThanOrEqual(0)
  await expectNoAxeViolations(page)
  await section.screenshot({ path: testInfo.outputPath('opinie.png') })
})
