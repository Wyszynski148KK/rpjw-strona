import { expect, test } from '@playwright/test'

import { expectNoAxeViolations } from '../helpers/axe'
import { trackPolicyViolations } from '../helpers/browserErrors'
import { getMailpitUrl, mailpitTestAddresses } from './setup/formsDatabase'
import { findInquiry } from './setup/inquiries'

import type { Locator, Page, TestInfo } from '@playwright/test'

const minimumFillTimeMs = 3000

type MailpitSearch = { messages: Array<{ Subject: string; To: Array<{ Address: string }> }> }

function uniqueEmail(testInfo: TestInfo): string {
  return `e2e-${testInfo.project.name}-${Date.now()}-${testInfo.workerIndex}@example.test`
}

async function waitForTurnstileToken(form: Locator) {
  await expect(form.locator('input[name="cf-turnstile-response"]')).toHaveValue(/.+/, {
    timeout: 30_000,
  })
}

async function waitMinimumFillTime(page: Page, openedAt: number) {
  const remaining = minimumFillTimeMs + 300 - (Date.now() - openedAt)
  if (remaining > 0) await page.waitForTimeout(remaining)
}

async function mailpitMessagesTo(address: string): Promise<MailpitSearch['messages']> {
  const mailpitUrl = getMailpitUrl()!
  const response = await fetch(
    `${mailpitUrl}/api/v1/search?query=${encodeURIComponent(`to:"${address}"`)}`,
  )
  return ((await response.json()) as MailpitSearch).messages
}

test('pełny formularz: Turnstile, zapis zapytania i przekierowanie na /dziekujemy', async ({
  page,
}, testInfo) => {
  const email = uniqueEmail(testInfo)
  const policyViolations = trackPolicyViolations(page)
  await page.goto('/kontakt')
  const openedAt = Date.now()
  const form = page.getByRole('form', { name: 'Napisz wiadomość' })

  await expect(form.getByText(/Ochrona przed spamem: Cloudflare Turnstile/)).toBeVisible()
  await form.getByLabel(/^Imię i nazwisko/).fill('Jan Testowy')
  await form.getByLabel('Telefon').fill('600 100 200')
  await form.getByLabel(/^E-mail/).fill(email)
  await form.getByLabel(/^Temat sprawy/).selectOption('Inna sprawa')
  await form.getByLabel(/^Wiadomość/).fill('Proszę o kontakt w sprawie konsultacji online.')
  await form.getByRole('checkbox').check()
  await waitForTurnstileToken(form)
  expect(policyViolations).toEqual([])
  await waitMinimumFillTime(page, openedAt)
  await form.getByRole('button', { name: 'Wyślij wiadomość' }).click()

  await expect(page).toHaveURL(/\/dziekujemy$/, { timeout: 30_000 })
  await expect(page.getByRole('heading', { level: 1, name: 'Dziękuję za wiadomość' })).toBeVisible()
  await expectNoAxeViolations(page)

  const inquiry = await findInquiry(email)
  expect(inquiry).toMatchObject({
    name: 'Jan Testowy',
    phone: '600 100 200',
    topic: 'Inna sprawa',
    source: 'contactForm',
  })
  expect(inquiry?.consent_text).toMatch(/^Wyrażam zgodę na przetwarzanie moich danych osobowych/)

  if (!getMailpitUrl()) return
  await expect.poll(async () => (await mailpitMessagesTo(email)).length).toBe(1)
  const office = await mailpitMessagesTo(mailpitTestAddresses.office)
  expect(
    office.some((message) => message.Subject === 'Nowe zapytanie ze strony: Inna sprawa'),
  ).toBe(true)
})

test('krótki formularz na stronie głównej przekierowuje na /dziekujemy', async ({
  page,
}, testInfo) => {
  const email = uniqueEmail(testInfo)
  await page.goto('/')
  const openedAt = Date.now()
  const form = page.getByRole('form', { name: 'Napisz wiadomość' })
  await form.scrollIntoViewIfNeeded()

  await form.getByLabel('Imię i nazwisko').fill('Anna Testowa')
  await form.getByLabel('E-mail').fill(email)
  await form.getByLabel('Krótko o sprawie').fill('Nakaz zapłaty')
  await form.getByRole('checkbox').check()
  await waitForTurnstileToken(form)
  await waitMinimumFillTime(page, openedAt)
  await form.getByRole('button', { name: 'Wyślij wiadomość' }).click()

  await expect(page).toHaveURL(/\/dziekujemy$/, { timeout: 30_000 })
  await expect.poll(async () => (await findInquiry(email))?.source).toBe('homePage')
})

test('błędy walidacji blokują wysyłkę także przy włączonym Turnstile', async ({ page }) => {
  await page.goto('/kontakt')
  const form = page.getByRole('form', { name: 'Napisz wiadomość' })
  await form.getByLabel(/^E-mail/).fill('jan@')
  await form.getByRole('button', { name: 'Wyślij wiadomość' }).click()
  await expect(form.getByText('Podaj poprawny adres, np. jan@przyklad.pl.')).toBeVisible()
  await expect(page).toHaveURL(/\/kontakt$/)
})
