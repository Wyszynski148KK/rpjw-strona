import { expect, test } from '@playwright/test'

import { loginAsAdmin, loginAsDeveloper } from './panelApi'

import type { Page } from '@playwright/test'

const group = (page: Page, name: string) => page.getByRole('list', { name, exact: true })

test('Administrator ma trzy grupy menu i nie widzi narzędzi Dewelopera', async ({ page }) => {
  await loginAsAdmin(page)
  await page.goto('/admin')
  await expect(group(page, 'Treści').getByRole('link')).toHaveText([
    'Strony',
    'Specjalizacje',
    'Blog – wpisy',
    'Opinie Google',
    'Media',
  ])
  await expect(group(page, 'Klienci').getByRole('link')).toHaveText([/Zapytania/, 'Rezerwacje'])
  await expect(group(page, 'System').getByRole('link')).toHaveText([
    'Przekierowania 301',
    'Ustawienia globalne',
    'Styl autora',
    'Użytkownicy',
    'Moje konto',
  ])
  await expect(group(page, 'Deweloper')).toHaveCount(0)
  expect((await page.request.get('/api/ai-usage')).status()).toBe(403)
})

test('Deweloper widzi kategorie bloga i zużycie AI', async ({ page }) => {
  await loginAsDeveloper(page)
  await page.goto('/admin')
  const links = group(page, 'Deweloper').getByRole('link')
  await expect(links.filter({ hasText: 'Kategorie bloga' })).toBeVisible()
  await links.filter({ hasText: 'Zużycie AI' }).click()
  await expect(page).toHaveURL(/\/admin\/collections\/ai-usage/)
})

test('kafelki pulpitu prowadzą do przefiltrowanych list', async ({ page }) => {
  await loginAsAdmin(page)
  await page.goto('/admin')
  await page.getByRole('link', { name: /Zapytania oczekujące na odpowiedź/ }).click()
  await expect(page).toHaveURL(/inquiries\?status=waiting/)
  await expect(page.getByRole('link', { name: /Bez odpowiedzi \(\d+\)/ })).toHaveAttribute(
    'aria-current',
    'true',
  )
})
