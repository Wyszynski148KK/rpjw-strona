import { expect, test } from '@playwright/test'

import { trackBrowserErrors } from '../helpers/browserErrors'
import { waitForHydration } from '../helpers/hydration'
import { uniqueEmail, waitMinimumFillTime } from './helpers/contactForm'
import { findInquiry } from './helpers/journeysRecords'

test('wyszukanie wpisu → przeczytanie → kontakt → wysłanie wiadomości', async ({
  page,
}, testInfo) => {
  const errors = trackBrowserErrors(page)
  const email = uniqueEmail(testInfo)

  await page.goto('/blog')
  await waitForHydration(page, 'input[type="search"]')
  await page.getByRole('searchbox', { name: 'Szukaj na blogu' }).fill('odrzucenie spadku')
  await page.getByRole('button', { name: 'Szukaj' }).click()
  await expect(page).toHaveURL(/\/blog\?q=odrzucenie\+spadku$/)
  await expect(page.getByText(/^Znaleziono \d+ wpis/)).toBeVisible()

  await page
    .locator('main')
    .getByRole('link', { name: /Odrzucenie spadku/i })
    .first()
    .click()
  await expect(page).toHaveURL(/\/blog\/odrzucenie-spadku-/)
  await expect(page.getByRole('heading', { level: 1 })).toContainText(/Odrzucenie\sspadku/i)

  const footerContact = page.getByRole('contentinfo').getByRole('link', {
    name: 'Kontakt',
    exact: true,
  })
  await footerContact.scrollIntoViewIfNeeded()
  await footerContact.click()
  await expect(page).toHaveURL(/\/kontakt$/)

  const form = page.getByRole('form', { name: 'Napisz wiadomość' })
  await form.getByLabel(/^Imię i nazwisko/).fill('Jan Testowy')
  await form.getByLabel(/^E-mail/).fill(email)
  await form.getByLabel(/^Temat sprawy/).selectOption('Inna sprawa')
  await form.getByLabel(/^Wiadomość/).fill('Proszę o kontakt w sprawie odrzucenia spadku.')
  await form.getByRole('checkbox').check()
  await waitMinimumFillTime(page)
  await form.getByRole('button', { name: 'Wyślij wiadomość' }).click()

  await expect(page).toHaveURL(/\/dziekujemy$/)
  await expect(page.getByRole('heading', { level: 1, name: 'Dziękuję za wiadomość' })).toBeVisible()
  expect(await findInquiry(email)).toEqual({
    name: 'Jan Testowy',
    topic: 'Inna sprawa',
    source: 'contactForm',
  })
  expect(errors).toEqual([])
})
