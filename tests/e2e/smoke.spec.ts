import AxeBuilder from '@axe-core/playwright'
import { expect, test } from '@playwright/test'

test.describe('Smoke', () => {
  test('strona główna zwraca 200 i nie ma błędów dostępności', async ({ page }) => {
    const response = await page.goto('/')

    expect(response?.status()).toBe(200)
    await expect(page.locator('html')).toHaveAttribute('lang', 'pl')
    await expect(page.getByRole('heading', { level: 1 })).toHaveCount(1)

    const accessibility = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
      .analyze()
    expect(accessibility.violations).toEqual([])
  })

  test('panel /admin się ładuje', async ({ page }) => {
    const response = await page.goto('/admin')

    expect(response?.status()).toBeLessThan(400)
    await expect(page).toHaveURL(/\/admin/)
    await expect(page.locator('input[name="email"]')).toBeVisible()
  })

  test('endpoint /api/health zgłasza połączenie z bazą', async ({ request }) => {
    const response = await request.get('/api/health')

    expect(response.status()).toBe(200)
    expect(await response.json()).toMatchObject({ status: 'ok', database: 'connected' })
  })
})
