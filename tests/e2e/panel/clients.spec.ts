import { expect, test } from '@playwright/test'

import { findDocs, loginAsAdmin } from './panelApi'
import { bookingClients, inquiryNames } from './setup/panelFixtures'
import { isDesktopProject } from '../helpers/projects'

const statusOf = async (page: Parameters<typeof findDocs>[0], name: string) => {
  const where = `inquiries?where[name][equals]=${encodeURIComponent(name)}`
  const [doc] = await findDocs<{ status: string }>(page, where)
  return doc.status
}

test.beforeEach(async ({ page }, testInfo) => {
  expect(isDesktopProject(testInfo)).toBe(true)
  await loginAsAdmin(page)
})

test('zapytanie po otwarciu jest przeczytane, a po odpowiedzi odpowiedziane', async ({ page }) => {
  await page.goto('/admin/collections/inquiries')
  await page
    .getByRole('list', { name: 'Lista zapytań' })
    .getByRole('link', { name: new RegExp(inquiryNames.opened) })
    .click()
  const details = page.getByRole('article', { name: `Zapytanie: ${inquiryNames.opened}` })
  await expect(details).toContainText('proszę o kontakt w sprawie spadku')
  await expect(details.getByRole('link', { name: 'Odpowiedz mailem' })).toHaveAttribute(
    'href',
    /^mailto:klient@example\.com\?subject=/,
  )
  await expect(details.getByRole('link', { name: 'Zadzwoń' })).toHaveAttribute('href', /^tel:/)
  await expect.poll(() => statusOf(page, inquiryNames.opened)).not.toBe('new')

  const markAnswered = details.getByRole('button', { name: 'Oznacz jako odpowiedziane' })
  if (await markAnswered.isEnabled()) await markAnswered.click()
  await expect.poll(() => statusOf(page, inquiryNames.opened)).toBe('answered')
  await page.getByRole('link', { name: /^Odpowiedziane/ }).click()
  await expect(page.getByRole('list', { name: 'Lista zapytań' })).toContainText(inquiryNames.opened)
})

test('rezerwacje filtrują się po rodzaju spotkania', async ({ page }) => {
  await page.goto('/admin/collections/bookings')
  const table = page.getByRole('table')
  await expect(
    table.getByRole('button', { name: `Zatwierdź spotkanie: ${bookingClients.pending}` }),
  ).toBeVisible()
  await page.getByRole('link', { name: 'Online (Google Meet)' }).click()
  await expect(table).toContainText(bookingClients.online)
  await expect(table).not.toContainText(bookingClients.pending)
  await expect(table.getByRole('link', { name: 'Link Meet' })).toHaveAttribute(
    'href',
    /^https:\/\/meet\.google\.com/,
  )
})
