import { expect, test } from '@playwright/test'

import { containerId, directMeasurementId } from './setup/consentDatabase'
import { consentCookieName } from '../../../src/config/consent'
import { expectNoAxeViolations } from '../helpers/axe'
import { trackPolicyViolations } from '../helpers/browserErrors'
import { consentCookieValue } from '../helpers/consentState'

import type { BrowserContext, Page } from '@playwright/test'

const googleAnalyticsHosts = /^https:\/\/([a-z0-9-]+\.)*(google-analytics|googletagmanager)\.com\//

const measurementId = 'G-WEWNATRZGTM'

const containerUrl = `https://www.googletagmanager.com/gtm.js?id=${containerId}`

const tagStub = `
  window.stubHits = () => {
    if (window['ga-disable-${measurementId}']) return;
    document.cookie = '_ga=GA1.1.111.222; Path=/';
    document.cookie = '_ga_${measurementId.slice(2)}=GS1.1; Path=/';
    fetch('https://region1.google-analytics.com/g/collect?tid=${measurementId}', { method: 'POST', mode: 'no-cors' });
  };
  window.stubHits();
`

async function trackAnalytics(page: Page): Promise<string[]> {
  const urls: string[] = []
  page.on('request', (request) => {
    if (googleAnalyticsHosts.test(request.url())) urls.push(request.url())
  })
  await page.route(googleAnalyticsHosts, (route) =>
    route.request().url().includes('googletagmanager.com')
      ? route.fulfill({ status: 200, contentType: 'text/javascript', body: tagStub })
      : route.fulfill({ status: 204, body: '' }),
  )
  return urls
}

const banner = (page: Page) => page.getByRole('dialog', { name: 'Szanuję Twoją prywatność' })

const settings = (page: Page) => page.getByRole('dialog', { name: 'Ustawienia cookies' })

async function consentCookie(context: BrowserContext) {
  return (await context.cookies()).find(({ name }) => name === consentCookieName)
}

async function consentCommands(page: Page) {
  return page.evaluate(() =>
    (window.dataLayer ?? [])
      .map((entry) => Array.from(entry as ArrayLike<unknown>))
      .filter(([command]) => command === 'consent'),
  )
}

test.beforeAll(async ({ request }) => {
  const html = await (await request.get('/')).text()
  expect(html, 'Zbuduj aplikację z NEXT_PUBLIC_SITE_ENV=production').toContain(
    'consent-mode-defaults',
  )
})

test.describe('Baner zgód', () => {
  test('w HTML z serwera jest zamknięty, a bez JavaScriptu pozostaje ukryty', async ({
    browser,
    request,
  }) => {
    const html = await (await request.get('/')).text()
    expect(html).toMatch(/<div id="baner-cookies"[^>]* hidden=""/)
    expect(html.indexOf('id="baner-cookies-start"')).toBeLessThan(html.indexOf('<header'))
    const context = await browser.newContext({ javaScriptEnabled: false })
    const page = await context.newPage()
    await page.goto('/')
    await expect(page.locator('#baner-cookies')).toBeHidden()
    await context.close()
  })

  test('pojawia się przed wczytaniem skryptów aplikacji, ale nie po podjętej decyzji', async ({
    page,
    context,
    baseURL,
  }) => {
    await page.route('**/_next/static/chunks/*.js', (route) => route.abort())
    await page.goto('/')
    await expect(banner(page)).toBeVisible()
    await page.goto('/polityka-cookies')
    await expect(page.locator('#baner-cookies')).toBeHidden()
    const value = consentCookieValue({ analytics: false, marketing: false })
    await context.addCookies([{ name: consentCookieName, value, url: baseURL! }])
    await page.goto('/')
    await expect(page.locator('#baner-cookies')).toBeHidden()
  })

  test('przed zgodą nie ma żądań do Google, a Consent Mode ma wartości denied', async ({
    page,
  }) => {
    const requests = await trackAnalytics(page)
    await page.goto('/', { waitUntil: 'networkidle' })
    await expect(banner(page)).toBeVisible()
    expect(requests).toEqual([])
    expect(await consentCommands(page)).toEqual([
      [
        'consent',
        'default',
        {
          analytics_storage: 'denied',
          ad_storage: 'denied',
          ad_user_data: 'denied',
          ad_personalization: 'denied',
        },
      ],
    ])
    await expectNoAxeViolations(page)
  })

  test('po akceptacji ładuje GTM i pamięta wybór przez 12 miesięcy', async ({ page, context }) => {
    const policyViolations = trackPolicyViolations(page)
    const requests = await trackAnalytics(page)
    await page.goto('/')
    const saved = page.waitForResponse((response) => response.url().endsWith('/next/consent'))
    await banner(page).getByRole('button', { name: 'Akceptuję' }).click()
    await expect(banner(page)).toBeHidden()
    expect((await saved).status()).toBe(204)
    await expect.poll(() => requests).toContain(containerUrl)
    await expect.poll(() => requests.some((url) => url.includes('google-analytics'))).toBe(true)
    expect(requests.filter((url) => url.includes('googletagmanager'))).toEqual([containerUrl])
    expect(requests.join()).not.toContain(directMeasurementId)
    expect(policyViolations).toEqual([])
    expect((await consentCommands(page)).at(-1)).toEqual([
      'consent',
      'update',
      {
        analytics_storage: 'granted',
        ad_storage: 'granted',
        ad_user_data: 'granted',
        ad_personalization: 'granted',
      },
    ])

    const cookie = await consentCookie(context)
    const days = ((cookie?.expires ?? 0) - Date.now() / 1000) / 86_400
    expect(days).toBeGreaterThan(360)
    expect(days).toBeLessThanOrEqual(366)

    requests.length = 0
    await page.goto('/oferta')
    await expect.poll(() => requests.length).toBeGreaterThan(0)
    await expect(banner(page)).toHaveCount(0)
  })

  test('przy zapisanej zgodzie zgody są ustawione przed startem GTM', async ({ page, baseURL }) => {
    await page.context().addCookies([
      {
        name: consentCookieName,
        value: consentCookieValue({ analytics: true, marketing: false }),
        url: baseURL,
      },
    ])
    const requests = await trackAnalytics(page)
    await page.goto('/')
    await expect.poll(() => requests).toContain(containerUrl)
    const order = await page.evaluate(() =>
      (window.dataLayer ?? []).flatMap((entry) => {
        const command = entry as Record<string, unknown>
        if (command[0] === 'consent') return [String(command[1])]
        return command.event === 'gtm.js' ? ['gtm.js'] : []
      }),
    )
    expect(order).toEqual(['default', 'update', 'gtm.js'])
  })

  test('po odrzuceniu nie ma żądań do Google, także na kolejnych stronach', async ({ page }) => {
    const requests = await trackAnalytics(page)
    await page.goto('/')
    await banner(page).getByRole('button', { name: 'Odrzucam' }).click()
    await expect(banner(page)).toBeHidden()
    await page.goto('/oferta', { waitUntil: 'networkidle' })
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
    await expect(banner(page)).toHaveCount(0)
    expect(requests).toEqual([])
  })

  test('przyciski banera są równorzędne wizualnie', async ({ page }) => {
    await page.goto('/')
    const buttons = banner(page).getByRole('button')
    await expect(buttons).toHaveText(['Akceptuję', 'Odrzucam', 'Ustawienia'])
    const looks = await buttons.evaluateAll((elements) =>
      elements.map((element) => {
        const { color, backgroundColor, backgroundImage, borderColor, fontSize, fontWeight } =
          getComputedStyle(element)
        const { width, height } = element.getBoundingClientRect()
        return {
          color,
          backgroundColor,
          backgroundImage,
          borderColor,
          fontSize,
          fontWeight,
          width: Math.round(width),
          height: Math.round(height),
        }
      }),
    )
    expect(looks[1]).toEqual(looks[0])
    expect(looks[2]).toEqual(looks[0])
  })

  test('Escape nie zamyka banera bez decyzji', async ({ page }) => {
    await page.goto('/')
    await expect(banner(page)).toBeVisible()
    await page.keyboard.press('Escape')
    await expect(banner(page)).toBeVisible()
  })

  test('politykę cookies można przeczytać przed decyzją', async ({ page }) => {
    await page.goto('/')
    await banner(page).getByRole('link', { name: 'polityce cookies' }).click()
    await expect(page).toHaveURL(/\/polityka-cookies$/)
    await expect(page.getByRole('heading', { level: 1, name: 'Polityka cookies' })).toBeVisible()
    await expect(banner(page)).toHaveCount(0)
    await page.goto('/')
    await expect(banner(page)).toBeVisible()
  })

  test('zgoda w starej wersji pokazuje baner ponownie', async ({ page, context, baseURL }) => {
    const requests = await trackAnalytics(page)
    await context.addCookies([
      {
        name: consentCookieName,
        value: consentCookieValue({ analytics: true, marketing: true }, 0),
        url: baseURL,
      },
    ])
    await page.goto('/', { waitUntil: 'networkidle' })
    await expect(banner(page)).toBeVisible()
    expect(requests).toEqual([])
  })
})

test.describe('Ustawienia cookies', () => {
  test('zmiana zgody działa bez przeładowania strony', async ({ page }) => {
    const requests = await trackAnalytics(page)
    await page.goto('/')
    await banner(page).getByRole('button', { name: 'Odrzucam' }).click()
    await page.evaluate(() => Object.assign(window, { sameDocument: true }))
    expect(requests).toEqual([])

    const trigger = page
      .getByRole('contentinfo')
      .getByRole('button', { name: 'Ustawienia cookies' })
    await trigger.click()
    await settings(page).getByRole('switch', { name: 'Analityczne' }).click()
    await settings(page).getByRole('button', { name: 'Zapisz wybór' }).click()
    await expect.poll(() => requests).toContain(containerUrl)
    await expect.poll(() => requests.some((url) => url.includes('google-analytics'))).toBe(true)
    expect((await consentCommands(page)).at(-1)).toEqual([
      'consent',
      'update',
      {
        analytics_storage: 'granted',
        ad_storage: 'denied',
        ad_user_data: 'denied',
        ad_personalization: 'denied',
      },
    ])

    requests.length = 0
    await trigger.click()
    await settings(page).getByRole('button', { name: 'Odrzuć wszystkie' }).click()
    expect((await consentCommands(page)).at(-1)?.[2]).toMatchObject({ analytics_storage: 'denied' })
    await page.evaluate(() => (window as unknown as { stubHits: () => void }).stubHits())
    await page.waitForLoadState('networkidle')
    expect(requests).toEqual([])
    expect(await page.evaluate(() => 'sameDocument' in window)).toBe(true)
  })

  test('część noscript GTM jest w HTML dopiero po zapisanej zgodzie', async ({ request }) => {
    const frame = `https://www.googletagmanager.com/ns.html?id=${containerId}`
    const htmlFor = async (value?: string) =>
      (
        await request.get(
          '/',
          value ? { headers: { Cookie: `${consentCookieName}=${value}` } } : {},
        )
      ).text()
    expect(await htmlFor()).not.toContain(frame)
    expect(await htmlFor(consentCookieValue({ analytics: false, marketing: false }))).not.toContain(
      frame,
    )
    const granted = await htmlFor(consentCookieValue({ analytics: true, marketing: true }))
    expect(granted).toContain(frame)
    expect(granted).toMatch(/<noscript><iframe/)
  })

  test('zamknięcie ustawień bez wyboru wraca do banera', async ({ page }) => {
    await page.goto('/')
    await banner(page).getByRole('button', { name: 'Ustawienia' }).click()
    await expect(settings(page)).toBeVisible()
    await expectNoAxeViolations(page)
    await settings(page).getByRole('button', { name: 'Zamknij' }).click()
    await expect(banner(page)).toBeVisible()
  })

  test('link w stopce otwiera ustawienia i pozwala wycofać zgodę', async ({
    page,
    context,
    baseURL,
  }) => {
    const requests = await trackAnalytics(page)
    await context.addCookies([
      {
        name: consentCookieName,
        value: consentCookieValue({ analytics: true, marketing: false }),
        url: baseURL,
      },
    ])
    await page.goto('/')
    await expect.poll(() => requests.length).toBeGreaterThan(0)
    await expect
      .poll(async () => (await context.cookies()).some(({ name }) => name === '_ga'))
      .toBe(true)

    const trigger = page
      .getByRole('contentinfo')
      .getByRole('button', { name: 'Ustawienia cookies' })
    await trigger.click()
    await expect(settings(page).getByRole('switch', { name: 'Niezbędne' })).toBeDisabled()
    const analytics = settings(page).getByRole('switch', { name: 'Analityczne' })
    await expect(analytics).toBeChecked()
    await expect(settings(page).getByRole('switch', { name: 'Marketingowe' })).not.toBeChecked()
    await analytics.click()
    await settings(page).getByRole('button', { name: 'Zapisz wybór' }).click()
    await expect(settings(page)).toBeHidden()
    await expect
      .poll(async () => (await context.cookies()).some(({ name }) => name === '_ga'))
      .toBe(false)
    expect((await consentCookie(context))?.value).toBe(
      consentCookieValue({ analytics: false, marketing: false }),
    )

    requests.length = 0
    await page.goto('/oferta', { waitUntil: 'networkidle' })
    expect(requests).toEqual([])
  })
})
