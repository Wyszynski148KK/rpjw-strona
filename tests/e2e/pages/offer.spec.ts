import { readFileSync } from 'node:fs'
import path from 'node:path'

import { expect, test } from '@playwright/test'

import { expectNoAxeViolations } from '../helpers/axe'
import { skipOutsideDeviceProjects } from '../helpers/routes'

const offerTexts: string[] = JSON.parse(
  readFileSync(path.resolve('tests/e2e/fixtures/offerTexts.json'), 'utf8'),
)

const normalize = (text: string) => text.replace(/ /g, ' ').replace(/\s+/g, ' ')

test.beforeEach(({}, testInfo) => skipOutsideDeviceProjects(testInfo))

test.describe('Oferta', () => {
  test('zawiera kluczowe teksty z prototypu klienta', async ({ page }) => {
    await page.goto('/oferta')
    const content = normalize((await page.locator('main').textContent()) ?? '')
    const missing = offerTexts.filter((text) => !content.includes(normalize(text)))
    expect(missing).toEqual([])
    await expect(page.getByRole('heading', { level: 1 })).toHaveCount(1)
  })

  test('kotwice prowadzą do sekcji, a dane strukturalne opisują ceny', async ({ page }) => {
    await page.goto('/oferta')
    for (const anchor of ['porada', 'ryczalt', 'abonament', 'wspolpraca', 'faq']) {
      await expect(page.locator(`#${anchor}`)).toHaveCount(1)
    }
    const jsonLd = await page.locator('script[type="application/ld+json"]').allTextContents()
    const service = jsonLd
      .map((text) => JSON.parse(text))
      .find((data) => data['@type'] === 'Service')
    expect(service.offers).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ name: 'Porada prawna', price: '355.00', priceCurrency: 'PLN' }),
        expect.objectContaining({ name: 'Porada prawna premium', price: '615.00' }),
      ]),
    )
    const title = await page.title()
    expect(title.length).toBeLessThanOrEqual(60)
  })

  test('jest dostępna (axe) i działa rozwijanie szczegółów porady', async ({ page }) => {
    await page.goto('/oferta')
    const summary = page.getByText('Co obejmuje').first()
    await summary.scrollIntoViewIfNeeded()
    await summary.click()
    const answer = page.getByText('Sprawdzam terminy i przedawnienie', { exact: false }).first()
    await expect(answer).toBeVisible()
    await expect
      .poll(() => answer.evaluate((element) => getComputedStyle(element.closest('div')!).opacity))
      .toBe('1')
    await expectNoAxeViolations(page)
  })

  for (const width of [320, 375, 390, 1440]) {
    test(`etykieta karty premium nie zasłania tytułu (${width} px)`, async ({ page }) => {
      await page.setViewportSize({ width, height: 900 })
      await page.goto('/oferta')
      const card = page.locator('article', {
        has: page.getByRole('heading', { name: 'Porada prawna premium' }),
      })
      const badge = card.getByText(/Konsultacja wliczona/)
      const title = card.getByRole('heading', { name: 'Porada prawna premium' })
      await title.scrollIntoViewIfNeeded()
      const badgeBox = (await badge.boundingBox())!
      const titleBox = (await title.boundingBox())!
      expect(badgeBox.y + badgeBox.height).toBeLessThanOrEqual(titleBox.y)
    })
  }

  test('karty „Warto wiedzieć” wypełniają szerokość i mają równą wysokość', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 })
    await page.goto('/oferta')
    const section = page.locator('section', {
      has: page.getByRole('heading', { name: 'Premia za wynik, raty i koszty sądowe' }),
    })
    const grid = section
      .locator('h3')
      .first()
      .locator('xpath=ancestor::*[contains(@class, "grid")][1]')
    const gridBox = (await grid.boundingBox())!
    const cards = grid.locator(':scope > *')
    await expect(cards).toHaveCount(3)
    const boxes = await cards.evaluateAll((elements) =>
      elements.map((element) => element.getBoundingClientRect().toJSON() as DOMRect),
    )
    expect(new Set(boxes.map((box) => Math.round(box.top))).size).toBe(1)
    expect(new Set(boxes.map((box) => Math.round(box.height))).size).toBe(1)
    expect(Math.round(boxes[2].right)).toBe(Math.round(gridBox.x + gridBox.width))
  })

  test('rozwijane sekcje karty porady używają wspólnego akordeonu z animacją', async ({ page }) => {
    await page.goto('/oferta')
    const planDetails = page.locator('details', { hasText: 'Co obejmuje' }).first()
    const faqDetails = page
      .locator('#faq ~ * details, details', {
        hasText: 'Czy dostanę fakturę VAT?',
      })
      .first()
    expect(await planDetails.getAttribute('class')).toBe(await faqDetails.getAttribute('class'))
    const summary = planDetails.locator('summary')
    await summary.scrollIntoViewIfNeeded()
    const closedHeight = (await planDetails.boundingBox())!.height
    await summary.click()
    await page.waitForTimeout(80)
    const midHeight = (await planDetails.boundingBox())!.height
    await page.waitForTimeout(700)
    const openHeight = (await planDetails.boundingBox())!.height
    expect(openHeight).toBeGreaterThan(closedHeight)
    expect(midHeight).toBeLessThan(openHeight)
  })
})
