import { expect, test } from '@playwright/test'

import { expectNoAxeViolations } from '../helpers/axe'
import { trackPolicyViolations } from '../helpers/browserErrors'
import { bookingPath, skipOutsideDeviceProjects } from '../helpers/routes'

import type { Page } from '@playwright/test'

const calcomHosts = /^https:\/\/([a-z0-9-]+\.)?cal\.com\//

type CalQueue = { ns?: Record<string, { q?: unknown[][] }> }

async function blockCalcom(page: Page, mode: 'stub' | 'abort') {
  await page.route(calcomHosts, (route) =>
    mode === 'stub' && route.request().url().endsWith('/embed/embed.js')
      ? route.fulfill({ status: 200, contentType: 'text/javascript', body: '' })
      : route.abort('blockedbyclient'),
  )
}

async function hangCalcom(page: Page) {
  await page.route(calcomHosts, () => new Promise<void>(() => undefined))
}

async function scrollToCalendar(page: Page) {
  await page.locator('#kalendarz').scrollIntoViewIfNeeded()
}

test.beforeEach(({}, testInfo) => skipOutsideDeviceProjects(testInfo))

test.describe('Strona rezerwacji', () => {
  test('renderuje sekcję z krokami i kafelkami oraz kontener embedu Cal.com', async ({ page }) => {
    await blockCalcom(page, 'stub')
    await page.goto(bookingPath)

    await expect(page.getByRole('heading', { level: 1, name: 'Umów spotkanie' })).toBeVisible()
    const section = page.locator('#wspolpraca')
    await expect(section.getByText('Rezerwacja online')).toBeVisible()
    await expect(
      section.getByRole('heading', { level: 2, name: 'Umów konsultację w dogodnym terminie' }),
    ).toBeVisible()
    await expect(section.getByRole('heading', { level: 3 })).toHaveText([
      'Rezerwacja terminu',
      'Analizuję Twoją sytuację',
      'Plan działania i warunki współpracy',
      'Prowadzę Twoją sprawę',
    ])
    for (const tile of [
      'Online przez Google Meet',
      'W kancelarii w Katowicach',
      'Płatność przy rezerwacji',
      'W miejscu, które wskażesz',
    ]) {
      await expect(section.getByText(tile, { exact: true })).toBeVisible()
    }
    await expect(section.getByRole('link', { name: 'Wybierz termin' })).toHaveAttribute(
      'href',
      /#kalendarz$/,
    )
    await expect(section.getByRole('link', { name: 'Napisz e-mail' })).toHaveAttribute(
      'href',
      /^mailto:/,
    )
    await expect(section.getByRole('link', { name: 'Wolę zadzwonić' })).toHaveAttribute(
      'href',
      /^tel:\+48\d{9}$/,
    )

    await scrollToCalendar(page)
    await expect(page.getByText('Czego się spodziewać?')).toBeVisible()
    await expect(page.getByText(/adres podam w\s+mailu/)).toHaveCount(0)
    const embed = page.getByTestId('cal-embed')
    await expect(embed).toBeVisible()
    await expect(embed).toHaveAttribute('data-state', 'loading')
    await expect(embed.getByRole('status')).toHaveText('Wczytywanie kalendarza rezerwacji…')
  })

  test('szkielet ma wysokość kalendarza, a ramka Cal.com nie ma własnego przewijania', async ({
    page,
  }) => {
    await blockCalcom(page, 'stub')
    await page.goto(bookingPath)
    await scrollToCalendar(page)

    const embed = page.getByTestId('cal-embed')
    await expect(embed).toHaveAttribute('data-state', 'loading')
    const minimumHeight = (page.viewportSize()?.width ?? 0) < 641 ? 960 : 900
    expect((await embed.boundingBox())?.height).toBeGreaterThanOrEqual(minimumHeight)
    expect(await embed.evaluate((element) => getComputedStyle(element).overflowY)).toBe('visible')

    await embed.evaluate((element) => {
      const frame = document.createElement('iframe')
      frame.title = 'Cal.com'
      element.append(frame)
    })
    await expect(embed.locator('iframe')).toHaveAttribute('scrolling', 'no')
  })

  test('gdy Cal.com się nie wczyta, pokazuje link do Cal.com i telefon', async ({ page }) => {
    await blockCalcom(page, 'abort')
    await page.goto(bookingPath)
    await scrollToCalendar(page)

    const fallback = page.getByTestId('booking-fallback')
    await expect(fallback).toBeVisible({ timeout: 20_000 })
    await expect(
      fallback.getByRole('link', { name: 'Zarezerwuj termin w Cal.com' }),
    ).toHaveAttribute('href', /^https:\/\/cal\.com\/[a-z0-9-]+$/)
    await expect(
      fallback.getByRole('link', { name: /^Zadzwoń: \+48 \d{3} \d{3} \d{3}$/ }),
    ).toHaveAttribute('href', /^tel:\+48\d{9}$/)
    await expect(page.getByTestId('cal-embed')).toHaveCount(0)
    await expectNoAxeViolations(page)
  })

  test('gdy Cal.com nie odpowiada, po ok. 15 s pokazuje komunikat zastępczy', async ({ page }) => {
    await hangCalcom(page)
    await page.goto(bookingPath)
    await scrollToCalendar(page)

    await expect(page.getByTestId('cal-embed')).toHaveAttribute('data-state', 'loading')
    const fallback = page.getByTestId('booking-fallback')
    await expect(fallback).toBeVisible({ timeout: 25_000 })
    await expect(
      fallback.getByRole('link', { name: 'Zarezerwuj termin w Cal.com' }),
    ).toHaveAttribute('href', /^https:\/\/cal\.com\/[a-z0-9-]+$/)
    await expect(page.getByTestId('cal-embed')).toHaveCount(0)
  })

  test('temat ze specjalizacji trafia do pola „Krótki opis sprawy” (notes)', async ({ page }) => {
    await blockCalcom(page, 'stub')
    await page.goto(`${bookingPath}?temat=${encodeURIComponent('Spory z bankami')}`)
    await scrollToCalendar(page)

    const inlineConfig = await page.waitForFunction(() => {
      const queue = (window as unknown as { Cal?: CalQueue }).Cal?.ns?.rezerwacja?.q ?? []
      const inline = queue.find((args) => args[0] === 'inline')
      return inline ? (inline[1] as { config?: Record<string, string> }).config : null
    })
    expect(await inlineConfig.jsonValue()).toMatchObject({
      layout: 'month_view',
      theme: 'light',
      notes: 'Sprawa: spory z bankami',
    })
  })

  test('HTML z serwera zawiera treść sekcji i link zapasowy bez JavaScriptu', async ({
    request,
  }) => {
    const html = (await (await request.get(bookingPath)).text()).replace(/\u00A0|&nbsp;/g, ' ')
    expect(html).toContain('Umów konsultację w dogodnym terminie')
    expect(html).toContain('Czego się spodziewać?')
    expect(html).toContain('Zarezerwuj termin w Cal.com')
    expect(html).toMatch(/<link rel="canonical" href="[^"]*\/umow-spotkanie"/)
  })
})

test.describe('Prawdziwy embed Cal.com', { tag: '@external' }, () => {
  test('iframe zajmuje pełną szerokość kontenera i dopasowuje wysokość do treści', async ({
    page,
  }, testInfo) => {
    test.setTimeout(90_000)
    const policyViolations = trackPolicyViolations(page)
    await page.goto(bookingPath)
    await scrollToCalendar(page)

    const embed = page.getByTestId('cal-embed')
    await expect(embed).toHaveAttribute('data-state', 'ready', { timeout: 45_000 })
    expect(policyViolations).toEqual([])
    const iframe = embed.locator('cal-inline iframe')
    await expect
      .poll(async () => (await iframe.boundingBox())?.height ?? 0, { timeout: 20_000 })
      .toBeGreaterThan(400)

    const containerBox = await embed.boundingBox()
    const iframeBox = await iframe.boundingBox()
    expect(containerBox).not.toBeNull()
    expect(iframeBox).not.toBeNull()
    const isMobile = (page.viewportSize()?.width ?? 0) < 641
    const minimumRatio = isMobile ? 0.9 : 0.85
    expect(iframeBox!.width / containerBox!.width, testInfo.project.name).toBeGreaterThanOrEqual(
      minimumRatio,
    )
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(
      page.viewportSize()!.width,
    )

    const calFrame = page.frames().find((frame) => frame.url().startsWith('https://app.cal.com/'))
    expect(calFrame).toBeDefined()
    await expect
      .poll(
        async () =>
          calFrame!.evaluate(() => document.documentElement.scrollHeight - window.innerHeight),
        { timeout: 20_000 },
      )
      .toBeLessThanOrEqual(1)
    await expect(iframe).toHaveAttribute('scrolling', 'no')

    await calFrame!.getByText('Konsultacja online', { exact: true }).click()
    await expect
      .poll(
        async () =>
          calFrame!.evaluate(() => window.innerWidth - document.documentElement.clientWidth),
        { timeout: 20_000 },
      )
      .toBe(0)
    await expect
      .poll(
        async () =>
          calFrame!.evaluate(() => document.documentElement.scrollHeight - window.innerHeight),
        { timeout: 20_000 },
      )
      .toBeLessThanOrEqual(1)
  })

  test('kalendarz pojawia się bez przesunięcia układu', async ({ page }) => {
    test.setTimeout(90_000)
    await page.addInitScript(() => {
      const shifts: number[] = []
      Object.assign(window, { __layoutShifts: shifts })
      new PerformanceObserver((list) => {
        for (const entry of list.getEntries() as (PerformanceEntry & { value: number })[]) {
          shifts.push(entry.value)
        }
      }).observe({ type: 'layout-shift', buffered: true })
    })
    await page.goto(`${bookingPath}#kalendarz`)
    const embed = page.getByTestId('cal-embed')
    await expect(embed).toHaveAttribute('data-state', 'ready', { timeout: 45_000 })
    await page.waitForTimeout(1500)
    const total = await page.evaluate(() =>
      ((window as unknown as { __layoutShifts: number[] }).__layoutShifts ?? []).reduce(
        (sum, value) => sum + value,
        0,
      ),
    )
    expect(total).toBeLessThan(0.05)
  })
})
