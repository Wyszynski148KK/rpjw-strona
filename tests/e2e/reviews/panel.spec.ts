import { expect, test } from '@playwright/test'

import { panelUser } from './setup/reviewsDatabase'
import { expectNoAxeViolations } from '../helpers/axe'
import { isDesktopProject } from '../helpers/projects'

import type { Page } from '@playwright/test'

const listPath = '/admin/collections/reviews'

const longText = Array.from(
  { length: 8 },
  (_, index) => `Zdanie testowe numer ${index + 1} z treścią opinii dodanej w panelu.`,
).join(' ')

const todayInPanel = () =>
  new Intl.DateTimeFormat('pl-PL', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    timeZone: 'Europe/Warsaw',
  }).format(new Date())

async function login(page: Page) {
  const response = await page.request.post('/api/users/login', { data: panelUser })
  expect(response.status()).toBe(200)
}

async function setPlace(page: Page, name: string, enabled: boolean) {
  await page.goto(listPath)
  const form = page.locator('form', { hasText: 'Ustawienia sekcji' })
  const control = form.getByRole('switch', { name, exact: true })
  if ((await control.getAttribute('aria-checked')) !== String(enabled)) await control.click()
  await expect(control).toHaveAttribute('aria-checked', String(enabled))
  await form.getByRole('button', { name: 'Zapisz ustawienia' }).click()
  await expect(page.getByText('Zapisano ustawienia sekcji.')).toBeVisible()
}

const htmlOf = async (page: Page, path: string) => (await page.request.get(path)).text()

test.beforeEach(async ({ page }, testInfo) => {
  test.skip(!isDesktopProject(testInfo), 'Panel sprawdzamy na desktopie w Chromium i WebKit')
  await login(page)
})

test('dodana opinia pojawia się na stronie, a ukryta znika', async ({ page }, testInfo) => {
  const author = `Test ${testInfo.project.name}`
  await page.goto(`${listPath}/create`)
  await page.locator('#field-author').fill(author)
  await page.getByRole('radio', { name: '5 na 5' }).click()
  await page.locator('#field-text').fill(longText)
  const date = page.locator('#field-date input')
  await date.fill(todayInPanel())
  await date.press('Enter')
  await page.locator('#action-save').click()
  await expect(page).toHaveURL(/\/collections\/reviews\/\d+/)

  expect(await htmlOf(page, '/')).toContain(author)
  await page.goto('/')
  const card = page.getByRole('article', { name: `Opinia: ${author}` })
  await card.scrollIntoViewIfNeeded()
  const more = card.getByRole('button', { name: /Czytaj więcej/ })
  await more.click()
  await expect(card.getByRole('button', { name: /Zwiń/ })).toHaveAttribute('aria-expanded', 'true')
  await expectNoAxeViolations(page)

  await page.goto(listPath)
  await page.screenshot({ path: testInfo.outputPath('panel.png'), fullPage: true })
  await page.getByRole('switch', { name: `Widoczna na stronie: ${author}` }).click()
  await expect(page.getByText('Zapisano.')).toBeVisible()
  expect(await htmlOf(page, '/')).not.toContain(author)
})

test('średnia, liczba i linki z panelu pojawiają się w sekcji', async ({ page }, testInfo) => {
  const profileUrl = 'https://g.page/kancelaria-test'
  const writeReviewUrl = 'https://g.page/r/test/review'
  await page.goto(listPath)
  const form = page.locator('form', { hasText: 'Ustawienia sekcji' })
  await form.getByLabel('Średnia ocena w Google').fill('5,0')
  await form.getByLabel('Liczba opinii w Google').fill('27')
  await form.getByLabel(/Link do wizytówki/).fill(profileUrl)
  await form.getByLabel(/Wystaw opinię/).fill(writeReviewUrl)
  await form.getByRole('button', { name: 'Zapisz ustawienia' }).click()
  await expect(page.getByText('Zapisano ustawienia sekcji.')).toBeVisible()

  await page.goto('/')
  const section = page.locator('section#opinie')
  await expect(section.getByText(/5,0 na\s5 · 27 opinii w\sGoogle/)).toBeVisible()
  for (const [name, href] of [
    [/Zobacz wszystkie opinie/, profileUrl],
    ['Wystaw opinię', writeReviewUrl],
  ] as const) {
    const link = section.getByRole('link', { name })
    await expect(link).toHaveAttribute('href', href)
    await expect(link).toHaveAttribute('target', '_blank')
    await expect(link).toHaveAttribute('rel', 'noopener')
  }
  await section.screenshot({ path: testInfo.outputPath('opinie-linki.png') })
  await expectNoAxeViolations(page)
})

test('przełączniki w panelu włączają i wyłączają sekcję na stronach', async ({ page }) => {
  expect(await htmlOf(page, '/')).toContain('id="opinie"')
  await setPlace(page, 'Strona główna', false)
  try {
    const html = await htmlOf(page, '/')
    expect(html).not.toContain('id="opinie"')
    expect(html).not.toContain('Adam P.')
  } finally {
    await setPlace(page, 'Strona główna', true)
  }
  expect(await htmlOf(page, '/')).toContain('id="opinie"')

  for (const [name, path] of [
    ['O mnie', '/o-mnie'],
    ['Kontakt', '/kontakt'],
  ]) {
    await setPlace(page, name, true)
    expect(await htmlOf(page, path)).toContain('id="opinie"')
    await setPlace(page, name, false)
    expect(await htmlOf(page, path)).not.toContain('id="opinie"')
  }
})
