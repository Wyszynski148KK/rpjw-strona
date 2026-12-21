import { expect, test } from '@playwright/test'

import { findDocs, loginAsAdmin } from './panelApi'

const redirectCacheTime = 45_000

test.beforeEach(async ({ page }) => {
  await loginAsAdmin(page)
})

test('przekierowanie dodane w panelu działa na stronie', async ({ page }, testInfo) => {
  const from = `/stary-adres-${testInfo.project.name}`
  await page.goto('/admin/collections/redirects')
  await page.getByLabel('Stary adres', { exact: true }).fill(from)
  await page.getByLabel('Nowy adres').fill('/kontakt')
  await page.getByRole('button', { name: 'Dodaj przekierowanie' }).click()
  const row = page.getByRole('row', { name: new RegExp(from) })
  await expect(row).toContainText('/kontakt')
  const readRedirect = async () => {
    const response = await page.request.get(from, { maxRedirects: 0 })
    return `${response.status()} ${new URL(response.headers().location ?? '/', page.url()).pathname}`
  }
  await expect.poll(readRedirect, { timeout: redirectCacheTime }).toBe('301 /kontakt')

  await row.getByRole('button', { name: `Usuń: ${from}` }).click()
  await row.getByRole('button', { name: 'Usuń', exact: true }).click()
  await expect(row).toHaveCount(0)
})

test('zaproszenie tworzy konto i wysyła e-mail z linkiem', async ({ page }, testInfo) => {
  const mailpit = process.env.E2E_MAILPIT_URL
  test.skip(!mailpit, 'Brak E2E_MAILPIT_URL')
  const email = `zaproszony-${testInfo.project.name}-${Date.now()}@example.com`
  await page.goto('/admin/collections/users')
  await page.getByRole('button', { name: '+ Zaproś użytkownika' }).click()
  const form = page.getByRole('form', { name: 'Zaproszenie użytkownika' })
  await form.getByLabel('Imię i nazwisko').fill('Osoba Zaproszona')
  await form.getByLabel('E-mail').fill(email)
  await form.getByRole('button', { name: 'Wyślij zaproszenie' }).click()
  await expect(page.getByRole('row', { name: new RegExp(email) })).toBeVisible()

  const search = `${mailpit}/api/v1/search?query=${encodeURIComponent(`to:${email}`)}`
  const found = (await (await page.request.get(search)).json()) as { messages: { ID: string }[] }
  expect(found.messages).toHaveLength(1)
  const message = (await (
    await page.request.get(`${mailpit}/api/v1/message/${found.messages[0].ID}`)
  ).json()) as { Text: string }
  const link = message.Text.match(/https?:\/\/\S+\/admin\/reset\/\S+/)?.[0]
  expect(link).toBeTruthy()

  await page.context().clearCookies()
  await page.goto(new URL(link ?? '').pathname)
  await page.waitForLoadState('networkidle')
  await page.locator('#field-password').fill('Nowe-haslo-e2e-12345')
  await page.locator('#field-confirm-password').fill('Nowe-haslo-e2e-12345')
  await page.screenshot({ path: testInfo.outputPath('ustaw-haslo.png') })
  await page.getByRole('button', { name: 'Ustaw nowe hasło' }).click()
  await expect(page.getByRole('heading', { level: 1, name: /Dzień dobry/ })).toBeVisible()
})

test('Moje konto: różne hasła nie przechodzą, zmiana nazwiska się zapisuje', async ({ page }) => {
  await page.goto('/admin/account')
  await page.getByLabel('Nowe hasło').fill('dlugie-haslo-123')
  await page.getByLabel('Powtórz hasło').fill('inne-haslo-1234')
  await page.getByRole('button', { name: 'Zapisz zmiany' }).click()
  await expect(page.getByText('Hasła nie są takie same.')).toBeVisible()
  await page.getByLabel('Nowe hasło').fill('')
  await page.getByLabel('Powtórz hasło').fill('')
  await page.getByLabel('Imię i nazwisko').fill('Jerzy Testowy')
  await page.getByRole('button', { name: 'Zapisz zmiany' }).click()
  await expect(page.getByText('Zmiany zapisane.')).toBeVisible()
  await expect
    .poll(async () => (await findDocs<{ name: string }>(page, 'users')).map(({ name }) => name))
    .toContain('Jerzy Testowy')
})

test('pole SEO ma pasek długości i podgląd Desktop / Mobile', async ({ page }) => {
  const [doc] = await findDocs<{ id: number }>(page, 'specializations?limit=1')
  await page.goto(`/admin/collections/specializations/${doc.id}`)
  await page.getByRole('button', { name: 'SEO', exact: true }).click()
  const title = page.locator('#field-meta__title')
  await title.fill('a'.repeat(20))
  await expect(page.getByText('20 / 60 znaków – może być dłuższy')).toBeVisible()
  await title.fill('a'.repeat(50))
  await expect(page.getByText('50 / 60 znaków – dobra długość')).toBeVisible()
  await title.fill('a'.repeat(70))
  await expect(page.getByText(/70 \/ 60 znaków – za długi/)).toBeVisible()
  await page.getByRole('button', { name: 'Mobile' }).click()
  await expect(page.getByRole('button', { name: 'Mobile' })).toHaveAttribute('aria-pressed', 'true')
})
