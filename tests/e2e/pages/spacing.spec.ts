import { expect, test } from '@playwright/test'

import { waitForHydration } from '../helpers/hydration'
import { isDesktopProject } from '../helpers/projects'

import type { Locator, Page } from '@playwright/test'

const viewports = [
  { name: '390', width: 390, height: 844 },
  { name: '820', width: 820, height: 1180 },
  { name: '1440', width: 1440, height: 900 },
]

const specializationPath = '/specjalizacje/spory-z-bankami'

async function openPage(page: Page, path: string) {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto(path, { waitUntil: 'load' })
  await waitForHydration(page)
  await page.evaluate(() => document.fonts.ready)
}

async function hideFixedOverlays(page: Page) {
  await page.evaluate(() => {
    for (const element of document.querySelectorAll<HTMLElement>('body *')) {
      if (getComputedStyle(element).position === 'fixed') element.style.visibility = 'hidden'
    }
  })
}

async function expectScreenshot(page: Page, locator: Locator, name: string) {
  await locator.scrollIntoViewIfNeeded()
  await hideFixedOverlays(page)
  await expect(locator).toHaveScreenshot(name, { animations: 'disabled' })
}

async function gapBelow(heading: Locator): Promise<number> {
  return heading.evaluate((element) => {
    const next = element.nextElementSibling
    if (!next) throw new Error('Nagłówek nie ma następnego elementu')
    return Math.round(next.getBoundingClientRect().top - element.getBoundingClientRect().bottom)
  })
}

function sectionOf(page: Page, headingName: string): Locator {
  return page
    .locator('main section')
    .filter({ has: page.getByRole('heading', { name: headingName, exact: true }) })
    .last()
}

function firstTile(page: Page, headingLevel: number): Locator {
  return page
    .getByRole('link')
    .filter({
      has: page.getByRole('heading', { level: headingLevel, name: 'Spory z bankami', exact: true }),
    })
    .first()
}

test.beforeEach(async ({}, testInfo) => {
  test.skip(
    !isDesktopProject(testInfo),
    'Szerokości 390, 820 i 1440 px ustawiamy w teście, raz na silnik przeglądarki',
  )
})

for (const viewport of viewports) {
  test.describe(`Odstępy pod nagłówkami – ${viewport.width} px`, () => {
    test.use({ viewport: { width: viewport.width, height: viewport.height } })

    test('karty specjalizacji na stronie głównej', async ({ page }) => {
      await openPage(page, '/')
      const tile = firstTile(page, 3)

      expect(await gapBelow(tile.getByRole('heading'))).toBe(10)
      await expectScreenshot(page, tile, `karta-specjalizacji-glowna-${viewport.name}.png`)
    })

    test('karty na liście specjalizacji', async ({ page }) => {
      await openPage(page, '/specjalizacje')
      const tile = firstTile(page, 2)

      expect(await gapBelow(tile.getByRole('heading'))).toBe(10)
      await expectScreenshot(page, tile, `karta-specjalizacji-lista-${viewport.name}.png`)
    })

    test('sekcja kontakt', async ({ page }) => {
      await openPage(page, '/')
      const heading = page.getByRole('heading', {
        level: 2,
        name: 'Porozmawiajmy o Twojej sprawie',
      })

      expect(await gapBelow(heading)).toBe(26)
      await expectScreenshot(page, heading.locator('xpath=..'), `kontakt-dane-${viewport.name}.png`)
    })

    test('sekcje podstrony specjalizacji', async ({ page }) => {
      await openPage(page, specializationPath)
      const expectedGaps = {
        'W czym pomagam': 18,
        'Jak wygląda sprawa': 18,
        'Jakie dokumenty przygotować': 18,
        'Najczęstsze pytania': 8,
        'Powiązane specjalizacje': 32,
      }

      for (const [name, gap] of Object.entries(expectedGaps)) {
        const heading = page.getByRole('heading', { level: 2, name, exact: true })
        expect(await gapBelow(heading), name).toBe(gap)
      }

      const documents = sectionOf(page, 'Jakie dokumenty przygotować')
      await expectScreenshot(page, documents, `specjalizacja-dokumenty-${viewport.name}.png`)

      const faq = sectionOf(page, 'Najczęstsze pytania')
      await expectScreenshot(page, faq, `specjalizacja-faq-${viewport.name}.png`)
    })
  })
}
