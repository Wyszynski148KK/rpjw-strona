import { expect, test } from '@playwright/test'

import { expectNoAxeViolations } from '../helpers/axe'
import { waitForHydration } from '../helpers/hydration'
import { uniqueSearchPhrase } from './setup/blogFixtures'
import { postTitleSelector } from './setup/selectors'

test.describe('Wyszukiwarka', () => {
  test('pole na blogu filtruje listę i zapisuje frazę w adresie', async ({ page }) => {
    await page.goto('/blog')
    await waitForHydration(page, 'input[type="search"]')
    await page.getByRole('searchbox', { name: 'Szukaj na blogu' }).fill(uniqueSearchPhrase)
    await expect(page).toHaveURL(/\/blog\?q=nakaz\+zap%C5%82aty$/)
    const titles = await page.locator(postTitleSelector).allTextContents()
    expect(titles.length).toBeGreaterThan(0)
    expect(titles.every((title) => title.includes(uniqueSearchPhrase))).toBe(true)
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
    await page.getByRole('searchbox', { name: 'Szukana fraza' }).press('Enter')
    await expect(page).toHaveURL(/\/szukaj\?q=spadek$/)
    await expect(page.locator('p[aria-live="polite"]')).toContainText('dla „spadek”')
    await context.close()
  })
})
