import { expect, test } from '@playwright/test'

import { expectNoAxeViolations } from '../helpers/axe'
import { waitForHydration } from '../helpers/hydration'
import { uniqueSearchPhrase } from './setup/blogFixtures'
import { postTitleSelector } from './setup/selectors'

import type { Page } from '@playwright/test'

function trackSearchRequests(page: Page, pathname: string): string[] {
  const requests: string[] = []
  page.on('request', (request) => {
    const url = new URL(request.url())
    if (url.pathname === pathname && url.searchParams.has('q')) requests.push(request.url())
  })
  return requests
}

test.describe('Wyszukiwarka', () => {
  test('na blogu nie wyszukuje przy wpisywaniu, a wyszukuje po kliknięciu „Szukaj”', async ({
    page,
  }) => {
    await page.goto('/blog')
    await waitForHydration(page, 'input[type="search"]')
    const requests = trackSearchRequests(page, '/blog')
    const input = page.getByRole('searchbox', { name: 'Szukaj na blogu' })
    await input.pressSequentially(uniqueSearchPhrase, { delay: 40 })
    await page.waitForTimeout(1000)
    expect(requests).toEqual([])
    await expect(page).toHaveURL(/\/blog$/)

    await page.getByRole('button', { name: 'Szukaj' }).click()
    await expect(page).toHaveURL(/\/blog\?q=nakaz\+zap%C5%82aty$/)
    expect(requests.length).toBeGreaterThan(0)
    await expect(page.getByText(/^Znaleziono \d+ wpis/)).toBeVisible()
    const titles = await page.locator(postTitleSelector).allTextContents()
    expect(titles.length).toBeGreaterThan(0)
    expect(titles.every((title) => title.replace(/ /g, ' ').includes(uniqueSearchPhrase))).toBe(
      true,
    )
  })

  test('Enter wysyła zapytanie, a Wstecz wraca do poprzednich wyników', async ({ page }) => {
    await page.goto('/szukaj')
    await waitForHydration(page, 'input[type="search"]')
    const requests = trackSearchRequests(page, '/szukaj')
    const input = page.getByRole('searchbox', { name: 'Szukana fraza' })
    await input.fill('spadek')
    expect(requests).toEqual([])
    await input.press('Enter')
    await expect(page).toHaveURL(/\/szukaj\?q=spadek$/)
    await expect(page.locator('p[aria-live="polite"]', { hasText: 'dla „spadek”' })).toBeVisible()

    const nextInput = page.getByRole('searchbox', { name: 'Szukana fraza' })
    await nextInput.fill('windyk')
    await page.getByRole('button', { name: 'Szukaj' }).click()
    await expect(page).toHaveURL(/\/szukaj\?q=windyk$/)

    await page.goBack()
    await expect(page).toHaveURL(/\/szukaj\?q=spadek$/)
    await expect(page.getByRole('searchbox', { name: 'Szukana fraza' })).toHaveValue('spadek')
  })

  test('za krótka fraza pokazuje komunikat i nie wysyła zapytania', async ({ page }) => {
    await page.goto('/szukaj')
    await waitForHydration(page, 'input[type="search"]')
    const requests = trackSearchRequests(page, '/szukaj')
    await page.getByRole('searchbox', { name: 'Szukana fraza' }).fill('a')
    await page.getByRole('button', { name: 'Szukaj' }).click()
    await expect(page.getByText('Wpisz co najmniej 2 znaki.').first()).toBeVisible()
    expect(requests).toEqual([])
    await expectNoAxeViolations(page)
  })

  test('fraza w adresie ?q= pokazuje wyniki, a × czyści je dopiero po kliknięciu', async ({
    page,
  }) => {
    await page.goto('/szukaj?q=windyk')
    await waitForHydration(page, 'input[type="search"]')
    await expect(page.getByText(/^Znaleziono \d+ wynik/)).toBeVisible()
    const input = page.getByRole('searchbox', { name: 'Szukana fraza' })
    await input.fill('win')
    await expect(page.getByText(/^Znaleziono \d+ wynik/)).toBeVisible()
    await page.getByRole('link', { name: 'Wyczyść wyszukiwanie' }).click()
    await expect(page).toHaveURL(/\/szukaj$/)
    await expect(page.getByText('Wpisz frazę, aby wyszukać.')).toBeVisible()
    await expect(input).toHaveValue('')
  })

  test('wyniki z frazą w adresie nie są indeksowane', async ({ page }) => {
    await page.goto(`/blog?q=${encodeURIComponent(uniqueSearchPhrase)}`)
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', /noindex/)
  })

  test('/szukaj pokazuje wpisy i specjalizacje', async ({ page }) => {
    await page.goto('/szukaj?q=windyk')
    await expect(page.getByRole('heading', { level: 1, name: 'Wyniki wyszukiwania' })).toBeVisible()
    await expect(page.getByText(/^Znaleziono \d+ wynik/)).toBeVisible()
    await expect(page.getByText('Specjalizacja').first()).toBeVisible()
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', /noindex/)
    await expectNoAxeViolations(page)
  })

  test('/szukaj bez wyników pokazuje pusty stan z podpowiedziami', async ({ page }) => {
    await page.goto('/szukaj?q=qwertyuiop')
    await expect(page.getByRole('heading', { level: 2, name: 'Brak wyników' })).toBeVisible()
    await expect(page.getByRole('link', { name: 'Specjalizacje' }).last()).toHaveAttribute(
      'href',
      '/specjalizacje',
    )
    await expectNoAxeViolations(page)
  })

  test('formularz wyszukiwania działa bez JavaScriptu', async ({ browser }) => {
    const context = await browser.newContext({ javaScriptEnabled: false })
    const page = await context.newPage()
    await page.goto('/szukaj')
    await page.getByRole('searchbox', { name: 'Szukana fraza' }).fill('spadek')
    await page.getByRole('button', { name: 'Szukaj' }).click()
    await expect(page).toHaveURL(/\/szukaj\?q=spadek$/)
    await expect(page.locator('p[aria-live="polite"]', { hasText: 'dla „spadek”' })).toBeVisible()
    await context.close()
  })

  test('strona 404 ma wyszukiwarkę prowadzącą do /szukaj', async ({ page }) => {
    await page.goto('/nie-ma-takiej-strony')
    await waitForHydration(page, 'input[type="search"]')
    await expectNoAxeViolations(page)
    await page.getByRole('searchbox', { name: 'Szukaj na stronie' }).fill('spadek')
    await page.getByRole('searchbox', { name: 'Szukaj na stronie' }).press('Enter')
    await expect(page).toHaveURL(/\/szukaj\?q=spadek$/)
    await expect(page.getByRole('heading', { level: 1, name: 'Wyniki wyszukiwania' })).toBeVisible()
  })
})
