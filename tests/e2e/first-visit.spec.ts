import { expect, test } from '@playwright/test'

import { webkitDesktopProject, webkitIphoneProject } from './helpers/projects'

import type { Page } from '@playwright/test'

const firstVisitPaths = [
  { path: '/', name: 'strona-glowna' },
  { path: '/blog', name: 'blog' },
  { path: '/kontakt', name: 'kontakt' },
]

const slowCssDelay = 1500

const postListContent = 'main nav[aria-label="Filtr kategorii"] ~ *'

const mobileMenu = (page: Page) => page.locator('#menu-mobilne')

async function delayStylesheets(page: Page) {
  await page.route(/\.css(\?|$)/, async (route) => {
    await new Promise((resolve) => setTimeout(resolve, slowCssDelay))
    await route.continue().catch(() => undefined)
  })
}

async function expectOverlaysHidden(page: Page) {
  await expect(mobileMenu(page)).toBeHidden()
  await expect(mobileMenu(page)).toHaveAttribute('hidden', '')
  const megaId = await page
    .locator('button[aria-label="Specjalizacje – pokaż listę"]')
    .getAttribute('aria-controls')
  if (megaId) {
    const mega = page.locator(`[id="${megaId}"]`)
    await expect(mega).toBeHidden()
    await expect(mega).toHaveAttribute('hidden', '')
  }
}

async function expectHeadingNotCovered(page: Page) {
  const heading = page.locator('main h1').first()
  await heading.scrollIntoViewIfNeeded()
  const isCovered = await heading.evaluate((element) => {
    const box = element.getBoundingClientRect()
    const topElement = document.elementFromPoint(box.left + 4, box.top + box.height / 2)
    return !topElement || !(element.contains(topElement) || topElement.contains(element))
  })
  expect(isCovered).toBe(false)
  const menuBox = await mobileMenu(page).boundingBox()
  expect(menuBox).toBeNull()
}

test.beforeEach(({}, testInfo) => {
  test.skip(
    ![webkitDesktopProject, webkitIphoneProject].includes(testInfo.project.name),
    'Pierwsze wejście sprawdzamy w WebKit (Safari)',
  )
})

test.describe('Pierwsze wejście bez pamięci podręcznej (WebKit)', () => {
  for (const { path, name } of firstVisitPaths) {
    test(`${path}: menu mobilne zamknięte i ukryte po pierwszym wejściu`, async ({ page }) => {
      await page.goto(path)
      await expectOverlaysHidden(page)
      await expectHeadingNotCovered(page)
      await page.evaluate(() => document.fonts.ready)
      await page.addStyleTag({ content: `${postListContent} { display: none !important; }` })
      await expect(page).toHaveScreenshot(`pierwsze-wejscie-${name}.png`, {
        animations: 'disabled',
        mask: [page.locator('main img, main iframe')],
      })
    })

    test(`${path}: menu mobilne niewidoczne, zanim dotrze CSS, i zamknięte po nim`, async ({
      page,
    }) => {
      await delayStylesheets(page)
      await page.goto(path, { waitUntil: 'commit' })
      await page.waitForSelector('link[rel="stylesheet"]', { state: 'attached' })
      expect(await page.evaluate(() => document.styleSheets.length)).toBe(0)
      await expect(mobileMenu(page)).toBeHidden()
      await page.waitForLoadState('load')
      await expectOverlaysHidden(page)
      await expectHeadingNotCovered(page)
    })

    test(`${path}: menu z serwera jest zamknięte, zanim dotrze CSS, bez JavaScriptu`, async ({
      browser,
    }, testInfo) => {
      const { baseURL, viewport } = testInfo.project.use
      const context = await browser.newContext({ baseURL, viewport, javaScriptEnabled: false })
      const page = await context.newPage()
      await delayStylesheets(page)
      await page.goto(path, { waitUntil: 'commit' })
      await page.waitForSelector('#menu-mobilne', { state: 'attached' })
      expect(await page.evaluate(() => document.styleSheets.length)).toBe(0)
      await expectOverlaysHidden(page)
      await context.close()
    })

    test(`${path}: menu mobilne ukryte, gdy CSS się nie załaduje`, async ({ page }) => {
      await page.route(/\.css(\?|$)/, (route) => route.abort())
      await page.goto(path)
      await expectOverlaysHidden(page)
      await expect(page.locator('main h1')).toBeVisible()
      await expectHeadingNotCovered(page)
    })
  }
})
