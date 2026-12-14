import AxeBuilder from '@axe-core/playwright'
import { expect, test } from '@playwright/test'

import { waitForHydration } from './helpers/hydration'
import { deviceProjects, isDesktopProject } from './helpers/projects'
import { isPendingRoute } from './helpers/routes'

import type { Page } from '@playwright/test'

const plannedRoutes = [
  /^\/$/,
  /^\/(oferta|o-mnie|kontakt|umow-spotkanie|szukaj|mapa-strony)$/,
  /^\/(regulamin|polityka-prywatnosci|polityka-cookies|rodo)$/,
  /^\/specjalizacje(\/[a-z0-9-]+)?$/,
  /^\/blog(\/[a-z0-9-]+)?$/,
  /^\/blog\/kategoria\/[a-z0-9-]+$/,
]

const implementedRoutes = [
  '/',
  '/oferta',
  '/o-mnie',
  '/kontakt',
  '/umow-spotkanie',
  '/specjalizacje',
  '/regulamin',
  '/polityka-prywatnosci',
  '/polityka-cookies',
  '/rodo',
]

async function expectNoAxeViolations(page: Page) {
  const results = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
    .analyze()
  expect(results.violations).toEqual([])
}

async function collectInternalHrefs(page: Page): Promise<string[]> {
  const hrefs = await page
    .locator('header a[href], #menu-mobilne a[href], footer a[href]')
    .evaluateAll((links) => links.map((link) => link.getAttribute('href') ?? ''))
  return [...new Set(hrefs.filter((href) => href.startsWith('/')))]
}

async function waitForMenuAnimation(page: Page) {
  await page.waitForTimeout(900)
}

async function waitForFonts(page: Page) {
  await page.evaluate(() => document.fonts.ready)
}

test.beforeEach(async ({ page }, testInfo) => {
  test.skip(
    !deviceProjects.includes(testInfo.project.name),
    'Layout sprawdzamy na urządzeniach z listy projektów',
  )
  await page.goto('/', { waitUntil: 'networkidle' })
  await waitForHydration(page)
})

test.describe('Layout – wspólne elementy', () => {
  test('ma skip link, nagłówek, main#tresc i stopkę', async ({ page }) => {
    await expect(page.getByRole('link', { name: 'Przejdź do treści' })).toHaveAttribute(
      'href',
      '#tresc',
    )
    await expect(page.getByRole('banner')).toBeVisible()
    await expect(page.locator('main#tresc')).toHaveCount(1)
    await expect(page.getByRole('contentinfo')).toBeVisible()
  })

  test('telefon w nagłówku i stopce ma href tel:', async ({ page }) => {
    const phoneLinks = page.locator('header a[href^="tel:"], footer a[href^="tel:"]')
    expect(await phoneLinks.count()).toBeGreaterThan(0)
    for (const href of await phoneLinks.evaluateAll((links) =>
      links.map((link) => link.getAttribute('href')),
    )) {
      expect(href).toMatch(/^tel:\+48\d{9}$/)
    }
  })

  test('linki wewnętrzne prowadzą do zaplanowanych tras w poprawnym formacie', async ({ page }) => {
    const hrefs = await collectInternalHrefs(page)
    expect(hrefs.length).toBeGreaterThan(5)
    for (const href of hrefs) {
      expect(
        plannedRoutes.some((pattern) => pattern.test(href)),
        href,
      ).toBe(true)
    }
  })

  test('zaimplementowane trasy z menu odpowiadają statusem 200', async ({ page, request }) => {
    const hrefs = await collectInternalHrefs(page)
    for (const href of hrefs.filter((path) => implementedRoutes.includes(path))) {
      expect((await request.get(href)).status(), href).toBe(200)
    }
  })

  test('każdy link z menu i stopki odpowiada statusem 200', async ({ page, request }) => {
    const hrefs = await collectInternalHrefs(page)
    const pending = hrefs.filter(isPendingRoute)
    test.info().annotations.push({
      type: 'trasy w kolejnych etapach',
      description: pending.join(', ') || 'brak',
    })
    for (const href of hrefs.filter((path) => !isPendingRoute(path))) {
      expect((await request.get(href)).status(), href).toBe(200)
    }
  })

  test('brak błędów dostępności przy zamkniętym menu', async ({ page }) => {
    await expectNoAxeViolations(page)
  })
})

test.describe('Layout – menu mobilne', () => {
  test.beforeEach(async ({}, testInfo) => {
    test.skip(isDesktopProject(testInfo), 'Menu mobilne działa poniżej 1200 px')
  })

  test('otwiera się burgerem, zamyka X i Escape, fokus wraca na burger', async ({ page }) => {
    const burger = page.getByRole('button', { name: 'Otwórz menu' })
    const dialog = page.getByRole('dialog', { name: 'Menu nawigacyjne' })
    await expect(dialog).toBeHidden()

    await burger.click()
    await expect(dialog).toBeVisible()
    await expect(page.getByRole('button', { name: 'Zamknij menu', expanded: true })).toBeVisible()
    await expect(page.locator('body')).toHaveCSS('overflow', 'hidden')

    await dialog.getByRole('button', { name: 'Zamknij menu' }).click()
    await expect(dialog).toBeHidden()
    await expect(burger).toBeFocused()

    await burger.click()
    await expect(dialog).toBeVisible()
    await page.keyboard.press('Escape')
    await expect(dialog).toBeHidden()
    await expect(burger).toBeFocused()
  })

  test('rozwija specjalizacje i zamyka się po wyborze linku', async ({ page }) => {
    await page.getByRole('button', { name: 'Otwórz menu' }).click()
    const dialog = page.getByRole('dialog', { name: 'Menu nawigacyjne' })
    const accordion = dialog.getByRole('button', { name: 'Specjalizacje' })
    await accordion.click()
    await expect(accordion).toHaveAttribute('aria-expanded', 'true')
    await dialog.getByRole('link', { name: 'Strona główna' }).click()
    await expect(dialog).toBeHidden()
  })

  test('brak błędów dostępności przy otwartym menu', async ({ page }) => {
    await page.getByRole('button', { name: 'Otwórz menu' }).click()
    await waitForMenuAnimation(page)
    await expectNoAxeViolations(page)
  })

  test('zrzuty ekranu menu', async ({ page }) => {
    await waitForFonts(page)
    await expect(page).toHaveScreenshot('menu-zamkniete.png', { animations: 'disabled' })
    await page.getByRole('button', { name: 'Otwórz menu' }).click()
    await waitForMenuAnimation(page)
    await expect(page).toHaveScreenshot('menu-otwarte.png', { animations: 'disabled' })
  })
})

test.describe('Layout – mega menu', () => {
  test.beforeEach(async ({}, testInfo) => {
    test.skip(!isDesktopProject(testInfo), 'Mega menu jest widoczne od 1200 px')
  })

  test('otwiera się po najechaniu i zamyka po zjechaniu kursorem', async ({ page }) => {
    const toggle = page.getByRole('button', { name: 'Specjalizacje – pokaż listę' })
    await page
      .getByRole('navigation', { name: 'Główna nawigacja' })
      .getByRole('link', { name: 'Specjalizacje' })
      .hover()
    await expect(toggle).toHaveAttribute('aria-expanded', 'true')
    const viewport = page.viewportSize() ?? { width: 1280, height: 720 }
    await page.mouse.move(10, viewport.height - 10)
    await expect(toggle).toHaveAttribute('aria-expanded', 'false')
  })

  test('obsługuje klawiaturę: Enter, strzałki i Escape', async ({ page }) => {
    const toggle = page.getByRole('button', { name: 'Specjalizacje – pokaż listę' })
    await toggle.focus()
    await page.keyboard.press('Enter')
    await expect(toggle).toHaveAttribute('aria-expanded', 'true')
    await page.keyboard.press('ArrowDown')
    const firstItem = page.locator('[data-mega-item]').first()
    await expect(firstItem).toBeFocused()
    await page.keyboard.press('ArrowRight')
    await expect(page.locator('[data-mega-item]').nth(1)).toBeFocused()
    await page.keyboard.press('Escape')
    await expect(toggle).toHaveAttribute('aria-expanded', 'false')
    await expect(toggle).toBeFocused()
  })

  test('mega menu ma 12 specjalizacji w 3 kolumnach', async ({ page }) => {
    await page.getByRole('button', { name: 'Specjalizacje – pokaż listę' }).click()
    const items = page.locator('[data-mega-item]')
    await expect(items).toHaveCount(12)
    const columns = await items.evaluateAll(
      (links) => new Set(links.map((link) => Math.round(link.getBoundingClientRect().left))).size,
    )
    expect(columns).toBe(3)
  })

  test('brak błędów dostępności przy otwartym mega menu', async ({ page }) => {
    await page.getByRole('button', { name: 'Specjalizacje – pokaż listę' }).click()
    await page.waitForTimeout(300)
    await expectNoAxeViolations(page)
  })

  test('zrzuty ekranu menu', async ({ page }) => {
    await waitForFonts(page)
    await expect(page).toHaveScreenshot('menu-zamkniete.png', { animations: 'disabled' })
    await page.getByRole('button', { name: 'Specjalizacje – pokaż listę' }).click()
    await page.waitForTimeout(300)
    await expect(page).toHaveScreenshot('menu-otwarte.png', { animations: 'disabled' })
  })
})

test.describe('Layout – przewijanie do kotwic', () => {
  const anchorId = 'kotwica-testowa'

  async function makePageScrollable(page: Page) {
    await waitForHydration(page)
    await page.locator('main#tresc').evaluate((main, id) => {
      const spacerBefore = document.createElement('div')
      spacerBefore.style.height = '2000px'
      const heading = document.createElement('h2')
      heading.id = id
      heading.textContent = 'Nagłówek sekcji'
      const spacerAfter = document.createElement('div')
      spacerAfter.style.height = '2000px'
      main.append(spacerBefore, heading, spacerAfter)
    }, anchorId)
  }

  async function anchorOffsetFromHeader(page: Page) {
    return page.evaluate((id) => {
      const heading = document.getElementById(id)
      const header = document.querySelector('header')
      if (!heading || !header) return Number.NaN
      return heading.getBoundingClientRect().top - header.getBoundingClientRect().bottom
    }, anchorId)
  }

  test('wysokość nagłówka odpowiada zmiennej --header-height', async ({ page }) => {
    const { rendered, token } = await page.getByRole('banner').evaluate((header) => ({
      rendered: header.getBoundingClientRect().height,
      token: parseFloat(
        getComputedStyle(document.documentElement).getPropertyValue('--header-height'),
      ),
    }))
    expect(rendered).toBe(token)
  })

  test('html ma płynne przewijanie i atrybut data-scroll-behavior', async ({ page }) => {
    const html = page.locator('html')
    await expect(html).toHaveCSS('scroll-behavior', 'smooth')
    await expect(html).toHaveAttribute('data-scroll-behavior', 'smooth')
  })

  test('przycisk „do góry” przewija płynnie na początek strony', async ({ page }) => {
    await makePageScrollable(page)
    const start = await page.evaluate(() => {
      window.scrollTo({ top: document.documentElement.scrollHeight, behavior: 'instant' })
      return window.scrollY
    })
    expect(start).toBeGreaterThan(1000)
    await page.getByRole('link', { name: 'Przewiń do góry' }).click()
    await page.waitForTimeout(80)
    const midway = await page.evaluate(() => window.scrollY)
    expect(midway).toBeGreaterThan(0)
    expect(midway).toBeLessThan(start)
    await expect.poll(() => page.evaluate(() => window.scrollY)).toBe(0)
  })

  test('nagłówek sekcji z kotwicy nie chowa się pod nagłówkiem strony', async ({ page }) => {
    await makePageScrollable(page)
    await page.evaluate((id) => {
      window.location.hash = id
    }, anchorId)
    await expect
      .poll(async () => Math.abs(await anchorOffsetFromHeader(page)))
      .toBeLessThanOrEqual(1)
  })
})
