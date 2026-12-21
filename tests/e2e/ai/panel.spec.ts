import { expect, test } from '@playwright/test'

import { panelUser } from './setup/aiDatabase'

import type { Page } from '@playwright/test'

const contentEditor = (page: Page) =>
  page.locator('.rich-text-lexical').first().locator('[contenteditable="true"]').first()

async function login(page: Page): Promise<string> {
  const response = await page.request.post('/api/users/login', { data: panelUser })
  expect(response.status()).toBe(200)
  return ((await response.json()) as { token: string }).token
}

async function loginWithAi(page: Page, aiEnabled: boolean) {
  const token = await login(page)
  const response = await page.request.post('/api/globals/site-settings', {
    headers: { Authorization: `JWT ${token}` },
    data: { aiEnabled },
  })
  expect(response.status()).toBe(200)
}

async function openNewPost(page: Page) {
  await page.goto('/admin/collections/posts/create')
  await expect(contentEditor(page)).toBeVisible()
}

async function insertDraft(page: Page) {
  const assistant = page.getByRole('region', { name: 'Asystent AI' })
  await assistant.getByLabel('Temat artykułu').fill('Sankcja kredytu darmowego')
  await assistant.getByRole('button', { name: 'Napisz szkic' }).click()
  await expect(assistant.getByRole('region', { name: 'Podgląd szkicu' })).toContainText(
    'Każda umowa wymaga osobnej analizy',
  )
  await assistant.getByRole('button', { name: 'Wstaw do edytora' }).click()
}

test.beforeEach(({ page }) => loginWithAi(page, true))

test('szkic wpisu powstaje na żywo i trafia do edytora ze śródtytułami i listą', async ({
  page,
}, testInfo) => {
  await openNewPost(page)
  await insertDraft(page)
  const editor = contentEditor(page)
  await expect(editor.locator('h2')).toHaveText([
    'Czym jest sankcja kredytu darmowego',
    'Co warto przygotować',
    'Podsumowanie',
  ])
  await expect(editor.locator('li')).toHaveCount(3)
  await expect(page.getByText('AI – do sprawdzenia')).toBeVisible()
  await expect(
    page.getByText('Tekst wygenerowany przez AI wymaga weryfikacji przed publikacją.'),
  ).toBeVisible()
  await page.screenshot({ path: testInfo.outputPath('szkic.png'), fullPage: true })
})

test('wybrany tytuł i opis dla Google trafiają do pól wpisu', async ({ page }) => {
  await openNewPost(page)
  const assistant = page.getByRole('region', { name: 'Asystent AI' })
  await assistant.getByLabel('Temat artykułu').fill('Sankcja kredytu darmowego')
  await assistant.getByRole('tab', { name: 'Tytuły' }).click()
  await assistant.getByRole('button', { name: 'Zaproponuj 5 tytułów' }).click()
  await assistant.getByRole('button', { name: 'Kredyt bez odsetek – co mówi ustawa' }).click()
  await expect(page.locator('#field-title')).toHaveValue('Kredyt bez odsetek – co mówi ustawa')

  await assistant.getByRole('tab', { name: 'Opis dla Google' }).click()
  await assistant.getByRole('button', { name: 'Wygeneruj opis dla Google' }).click()
  await assistant.getByRole('button', { name: 'Użyj w zakładce SEO' }).first().click()
  await page.getByRole('button', { name: 'SEO', exact: true }).click()
  await expect(page.locator('#field-meta__title')).toHaveValue(
    'Sankcja kredytu darmowego – na czym polega?',
  )
})

test('✨ Skróć pokazuje porównanie i po akceptacji zmienia tekst w edytorze', async ({
  page,
}, testInfo) => {
  await openNewPost(page)
  const editor = contentEditor(page)
  await editor.click()
  await page.keyboard.type('To jest bardzo długi akapit o kredycie.')
  const toolbarButton = page.locator('.fixed-toolbar').getByRole('button', { name: /AI/ }).first()
  await expect(toolbarButton).toBeDisabled()
  await page.keyboard.press('ControlOrMeta+A')
  await toolbarButton.click()

  const dialog = page.getByRole('dialog', { name: 'Asystent AI' })
  await dialog.getByRole('button', { name: 'Skróć' }).click()
  await expect(dialog.getByText('To jest bardzo długi akapit o kredycie.')).toBeVisible()
  await expect(dialog.getByText('Po oświadczeniu oddajesz tylko kapitał.')).toBeVisible()
  await page.screenshot({ path: testInfo.outputPath('porownanie.png') })
  await dialog.getByRole('button', { name: 'Zastosuj' }).click()
  await expect(dialog).toBeHidden()
  await expect(editor).toHaveText('Po oświadczeniu oddajesz tylko kapitał.')
  await expect(page.getByText('AI – do sprawdzenia')).toBeVisible()
})

test('opis specjalizacji wypełnia formularz po akceptacji', async ({ page }, testInfo) => {
  const formPath = '/admin/collections/specializations/create'
  await page.goto(formPath)
  const formStateSynced = page.waitForResponse(
    (response) => response.request().method() === 'POST' && response.url().endsWith(formPath),
  )
  await page.locator('#field-name').fill('Prawo konsumenckie')
  await (await formStateSynced).finished()
  await page.getByRole('button', { name: 'Napisz opis z AI' }).click()
  const dialog = page.getByRole('dialog', { name: 'Propozycja opisu specjalizacji' })
  await expect(dialog).toBeVisible()
  await page.screenshot({ path: testInfo.outputPath('specjalizacja.png') })
  await dialog.getByRole('button', { name: 'Zastosuj zaznaczone' }).click()
  await expect(page.locator('#field-lead')).toHaveValue(/Pomagam sprawdzić umowę/)
  await expect(page.locator('#field-help__0__text')).toHaveValue('Analiza umowy')
  await expect(page.locator('#field-help__2__text')).toHaveValue('Reprezentacja przed sądem')
  await expect(page.locator('#field-faq__0__question')).toHaveValue(/przesłać dokumenty/)
})

test('„Styl autora” pokazuje licznik, teksty ze strony i tworzy opis stylu', async ({
  page,
}, testInfo) => {
  await page.goto('/admin/globals/ai-style')
  await expect(page.getByText(/Użyte znaki:/)).toBeVisible()
  await expect(page.getByRole('switch').first()).toBeVisible()
  await page.getByRole('button', { name: 'Przeanalizuj moje teksty' }).click()
  await expect(page.locator('#field-styleDescription')).toHaveValue(/Ton: rzeczowy/)
  await page.screenshot({ path: testInfo.outputPath('styl.png'), fullPage: true })
})

test('zużycie AI widzi tylko Deweloper', async ({ page }, testInfo) => {
  const token = await login(page)
  const headers = { Authorization: `JWT ${token}` }
  expect((await page.request.get('/api/ai-usage', { headers })).status()).toBe(403)

  const developer = {
    email: `deweloper-${testInfo.project.name}@example.com`,
    password: 'Haslo-deweloper-e2e-12345',
  }
  const created = await page.request.post('/api/users', {
    headers,
    data: { ...developer, name: 'Wsparcie techniczne', role: 'developer' },
  })
  expect(created.status()).toBe(201)
  await page.context().clearCookies()
  expect((await page.request.post('/api/users/login', { data: developer })).status()).toBe(200)
  await page.goto('/admin/collections/ai-usage')
  await expect(page.getByText(/W tym miesiącu:/)).toBeVisible()
  await page.screenshot({ path: testInfo.outputPath('uzycie.png') })
})

test('przy wyłączonym AI panel nie pokazuje asystenta', async ({ page }) => {
  await loginWithAi(page, false)
  await openNewPost(page)
  await expect(page.getByRole('region', { name: 'Asystent AI' })).toHaveCount(0)
  await expect(page.locator('.fixed-toolbar').getByRole('button', { name: /AI/ })).toHaveCount(0)
})
