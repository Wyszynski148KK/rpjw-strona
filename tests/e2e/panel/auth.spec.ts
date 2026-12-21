import { expect, test } from '@playwright/test'

import { adminUser, lockedUser } from './setup/panelDatabase'
import { expectNoAxeViolations } from '../helpers/axe'

import type { Page } from '@playwright/test'

const wrongPassword = 'Nieprawidłowy e-mail lub hasło. Spróbuj ponownie.'

async function logIn(page: Page, email: string, password: string) {
  await page.getByLabel('E-mail').fill(email)
  await page.getByLabel('Hasło').fill(password)
  await page.getByRole('button', { name: 'Zaloguj się' }).click()
}

test('logowanie: błędne hasło pokazuje komunikat, poprawne otwiera pulpit', async ({ page }) => {
  await page.goto('/admin')
  await expect(page).toHaveURL(/\/admin\/login/)
  await expect(page).toHaveTitle(/Panel – Kancelaria Jerzy Wyszyński/)
  await expect(page.getByText('Panel administracyjny', { exact: true })).toBeVisible()
  await expect(page.getByRole('link', { name: /Wróć na stronę/ })).toHaveAttribute('href', '/')
  await expectNoAxeViolations(page)

  await logIn(page, adminUser.email, 'zle-haslo')
  await expect(page.getByText(wrongPassword)).toBeVisible()
  await logIn(page, adminUser.email, adminUser.password)
  await expect(
    page.getByRole('heading', { level: 1, name: 'Dzień dobry, Panie Mecenasie' }),
  ).toBeVisible()
})

test('konto blokuje się po 5 nieudanych próbach', async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== 'desktop-chrome', 'Blokada konta działa na serwerze')
  await page.goto('/admin/login')
  for (let attempt = 1; attempt <= 5; attempt += 1) {
    const response = page.waitForResponse(/\/api\/users\/login/)
    await logIn(page, lockedUser.email, `zle-haslo-${attempt}`)
    expect((await response).status()).toBe(401)
    await expect(page.getByRole('button', { name: 'Zaloguj się' })).toBeEnabled()
  }
  await logIn(page, lockedUser.email, lockedUser.password)
  await expect(page.getByText(/Konto jest zablokowane na 15 minut/)).toBeVisible()
  await expect(page).toHaveURL(/\/admin\/login/)
})

test('reset hasła nie zdradza, czy konto istnieje', async ({ page }) => {
  await page.goto('/admin/forgot')
  await page.getByLabel('E-mail').fill('nie-ma-takiego@example.com')
  await page.locator('form button[type="submit"]').click()
  const confirmation = page.getByRole('status').filter({ hasText: 'Jeśli konto istnieje' })
  await expect(confirmation).toBeVisible()
  await expect(confirmation).toHaveText(
    'Jeśli konto istnieje, wysłaliśmy link do ustawienia nowego hasła.',
  )
  await expectNoAxeViolations(page)
})
