import { expect, test } from '@playwright/test'

import { trackBrowserErrors } from '../helpers/browserErrors'
import { mockCalcom, sendBookingWebhook } from './helpers/calcomMock'
import { uniqueEmail } from './helpers/contactForm'
import { findBooking } from './helpers/journeysRecords'

test('specjalizacja → przeczytanie → rezerwacja terminu → potwierdzenie', async ({
  page,
  request,
}, testInfo) => {
  const errors = trackBrowserErrors(page)
  const client = { name: 'Anna Testowa', email: uniqueEmail(testInfo) }
  await mockCalcom(page)

  await page.goto('/')
  await page
    .locator('main')
    .getByRole('link', { name: /Spory z bankami/ })
    .first()
    .click()
  await expect(page).toHaveURL(/\/specjalizacje\/spory-z-bankami$/)
  await expect(page.getByRole('heading', { level: 1, name: 'Spory z bankami' })).toBeVisible()

  const consultation = page.getByRole('region', { name: 'Umów spotkanie w tej sprawie' })
  await consultation.scrollIntoViewIfNeeded()
  await consultation.getByRole('link', { name: 'Umów spotkanie' }).click()
  await expect(page).toHaveURL(/\/umow-spotkanie\?temat=Spory(%20|\+)z(%20|\+)bankami$/)

  await page.locator('#kalendarz').scrollIntoViewIfNeeded()
  await expect(page.getByTestId('cal-embed')).toHaveAttribute('data-state', 'ready')
  const calendar = page.frameLocator('iframe[title="Kalendarz Cal.com"]')
  const notes = calendar.getByLabel('Krótki opis sprawy')
  await expect(notes).toHaveValue('Sprawa: spory z bankami')
  await calendar.getByRole('button', { name: '11 stycznia, 10:00' }).click()
  await calendar.getByLabel('Imię i nazwisko').fill(client.name)
  await calendar.getByLabel('E-mail').fill(client.email)
  await calendar.getByRole('button', { name: 'Potwierdź' }).click()
  await expect(
    calendar.getByRole('heading', { name: 'Spotkanie zostało zarezerwowane' }),
  ).toBeVisible()

  const uid = `uid-${client.email}`
  const response = await sendBookingWebhook(request, {
    uid,
    ...client,
    notes: 'Sprawa: spory z bankami',
  })
  expect(response.status()).toBe(200)
  expect(await findBooking(uid)).toMatchObject({
    client_name: client.name,
    description: 'Sprawa: spory z bankami',
    status: 'confirmed',
  })
  expect(errors).toEqual([])
})
