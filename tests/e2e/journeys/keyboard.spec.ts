import { expect, test } from '@playwright/test'

import { waitForHydration } from '../helpers/hydration'
import { mockCalcom } from './helpers/calcomMock'
import { uniqueEmail, waitMinimumFillTime } from './helpers/contactForm'
import { findInquiry } from './helpers/journeysRecords'

import type { Locator, Page } from '@playwright/test'

const maximumTabPresses = 120

test.use({ storageState: { cookies: [], origins: [] } })

const isFocused = (target: Locator) =>
  target.evaluate((element) => element === document.activeElement)

async function expectVisibleFocus(target: Locator) {
  const hasIndicator = await target.evaluate((element) => {
    const { outlineStyle, outlineWidth, boxShadow } = getComputedStyle(element)
    return (outlineStyle !== 'none' && parseFloat(outlineWidth) > 0) || boxShadow !== 'none'
  })
  expect(hasIndicator, 'widoczny wskaźnik fokusu').toBe(true)
}

async function moveFocusTo(page: Page, target: Locator) {
  await expect(target).toBeAttached()
  for (let press = 0; press < maximumTabPresses; press += 1) {
    if (await isFocused(target)) return expect(target).toBeInViewport()
    await page.keyboard.press('Tab')
  }
  throw new Error(`Klawisz Tab nie dociera do elementu: ${target}`)
}

async function tabTo(page: Page, target: Locator) {
  await moveFocusTo(page, target)
  await expectVisibleFocus(target)
}

async function followLink(page: Page, target: Locator, url: RegExp) {
  await tabTo(page, target)
  await page.keyboard.press('Enter')
  await expect(page).toHaveURL(url)
}

test('cała ścieżka klienta tylko klawiaturą: od strony głównej do wysłania formularza', async ({
  page,
}, testInfo) => {
  test.setTimeout(150_000)
  const email = uniqueEmail(testInfo)
  const main = page.locator('main#tresc')
  await mockCalcom(page)

  await page.goto('/')
  await waitForHydration(page)
  const banner = page.getByRole('dialog', { name: 'Szanuję Twoją prywatność' })
  await expect(banner).toBeFocused()
  await tabTo(page, banner.getByRole('button', { name: 'Odrzucam' }))
  await page.keyboard.press('Enter')
  await expect(banner).toBeHidden()

  await page.reload()
  await waitForHydration(page)
  await moveFocusTo(page, page.getByRole('link', { name: 'Przejdź do treści' }))
  await page.keyboard.press('Enter')
  await expect(main).toBeFocused()

  await followLink(
    page,
    main.getByRole('link', { name: /Spory z bankami/ }).first(),
    /\/specjalizacje\/spory-z-bankami$/,
  )
  await expect(page.getByRole('heading', { level: 1, name: 'Spory z bankami' })).toBeVisible()
  await followLink(
    page,
    main.getByRole('link', { name: 'Umów spotkanie' }).first(),
    /\/umow-spotkanie\?temat=/,
  )

  await expect(page.getByRole('heading', { level: 1, name: 'Umów spotkanie' })).toBeVisible()
  await followLink(
    page,
    page.getByRole('contentinfo').getByRole('link', { name: 'Kontakt', exact: true }),
    /\/kontakt$/,
  )

  const form = page.getByRole('form', { name: 'Napisz wiadomość' })
  await tabTo(page, form.getByLabel(/^Imię i nazwisko/))
  await page.keyboard.type('Jan Klawiaturowy')
  await tabTo(page, form.getByLabel(/^E-mail/))
  await page.keyboard.type(email)
  const topic = form.getByLabel(/^Temat sprawy/)
  await tabTo(page, topic)
  await page.keyboard.type('Inna')
  await expect(topic).toHaveValue('Inna sprawa')
  await tabTo(page, form.getByLabel(/^Wiadomość/))
  await page.keyboard.type('Proszę o kontakt w sprawie umowy kredytu.')
  const consent = form.getByRole('checkbox')
  await tabTo(page, consent)
  await page.keyboard.press('Space')
  await expect(consent).toBeChecked()
  await waitMinimumFillTime(page)
  await tabTo(page, form.getByRole('button', { name: 'Wyślij wiadomość' }))
  await page.keyboard.press('Enter')

  await expect(page).toHaveURL(/\/dziekujemy$/)
  expect(await findInquiry(email)).toMatchObject({ name: 'Jan Klawiaturowy' })
})
