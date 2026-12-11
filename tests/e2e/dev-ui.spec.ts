import AxeBuilder from '@axe-core/playwright'
import { expect, test } from '@playwright/test'

import { isBuildServer } from './helpers/environment'

test.describe('Strona deweloperska /dev/ui', () => {
  test.skip(isBuildServer, '/dev/ui istnieje tylko w trybie deweloperskim')

  test('ładuje się z jednym H1 i bez błędów dostępności', async ({ page }) => {
    const response = await page.goto('/dev/ui')

    expect(response?.status()).toBe(200)
    await expect(page.getByRole('heading', { level: 1 })).toHaveCount(1)

    const accessibility = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
      .analyze()
    expect(accessibility.violations).toEqual([])
  })

  test('treść akordeonu i linki są w HTML bez JavaScriptu', async ({ request }) => {
    const html = await (await request.get('/dev/ui')).text()

    expect(html).toContain('Spotkanie online możesz umówić samodzielnie.')
    expect(html).toContain('<details')
    expect(html).toContain('href="/dev/ui#kafelki"')
    expect(html).toContain('"@type":"BreadcrumbList"')
  })

  test('modal: fokus w środku, pułapka fokusu, Escape i powrót fokusu', async ({ page }) => {
    await page.goto('/dev/ui')
    const trigger = page.getByRole('button', { name: 'Ustawienia cookies' })
    await trigger.focus()
    await page.keyboard.press('Enter')

    const dialog = page.getByRole('dialog', { name: 'Ustawienia cookies' })
    await expect(dialog).toBeVisible()
    await expect(page.locator('html')).toHaveCSS('overflow', 'hidden')

    for (let step = 0; step < 6; step += 1) {
      await page.keyboard.press('Tab')
      expect(await dialog.evaluate((node) => node.contains(document.activeElement))).toBe(true)
    }

    await page.keyboard.press('Escape')
    await expect(dialog).toBeHidden()
    await expect(trigger).toBeFocused()
  })

  test('przełącznik zmienia aria-checked', async ({ page }) => {
    await page.goto('/dev/ui')
    const toggle = page
      .getByRole('region', { name: 'Formularze' })
      .getByRole('switch', { name: 'Analityczne' })
    await expect(toggle).toHaveAttribute('aria-checked', 'false')
    await toggle.click()
    await expect(toggle).toHaveAttribute('aria-checked', 'true')
  })

  test('kopiowanie pokazuje komunikat', async ({ page }) => {
    await page.goto('/dev/ui')
    await page.getByRole('button', { name: 'Kopiuj adres e-mail' }).click()
    await expect(
      page.getByRole('status').filter({ hasText: 'Skopiowano adres e-mail' }),
    ).toBeVisible()
  })
})
