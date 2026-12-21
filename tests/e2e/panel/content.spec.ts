import { expect, test } from '@playwright/test'

import { findDocs, loginAsAdmin } from './panelApi'
import { expectNoHorizontalScroll } from '../helpers/horizontalScroll'

test.beforeEach(async ({ page }) => {
  await loginAsAdmin(page)
})

test('nowy wpis: szkic, publikacja i strona publiczna', async ({ page }, testInfo) => {
  const title = `Wpis testowy ${testInfo.project.name} ${Date.now()}`
  await page.goto('/admin/collections/posts')
  await page.getByRole('link', { name: '+ Nowy wpis' }).click()
  const editor = page.locator('.rich-text-lexical [contenteditable="true"]').first()
  await expect(editor).toBeVisible()
  await page.locator('#field-title').fill(title)
  await expect(page.getByText('Niezapisane zmiany')).toBeVisible()
  await page.locator('#field-excerpt').fill('Krótki opis wpisu testowego.')
  await editor.click()
  await page.keyboard.type('Treść wpisu testowego.')
  await page.locator('#field-category').click()
  await page.getByRole('option', { name: 'Windykacja' }).click()
  await page.locator('#field-relatedSpecializations').getByRole('combobox').click()
  await page.getByRole('option', { name: 'Umowy' }).click()
  await page.getByRole('button', { name: 'Zapisz szkic' }).click()
  await expect(page).toHaveURL(/\/collections\/posts\/\d+/)

  await page.getByRole('button', { name: 'Opublikuj', exact: true }).click()
  await expect(page.getByText('Opublikowano', { exact: true })).toBeVisible()
  const slug = await page.locator('#field-slug').inputValue()
  await page.getByRole('link', { name: 'Zamknij' }).click()
  await page.getByRole('searchbox', { name: 'Szukaj wpisu' }).fill(title)
  await page.getByRole('button', { name: 'Szukaj', exact: true }).click()
  await page.waitForURL(/[?&]q=/)
  await expect(page.getByRole('row', { name: new RegExp(title) })).toContainText('Opublikowany')

  await page.goto(`/blog/${slug}`)
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(title)
  await expect(page.getByText('Treść wpisu testowego.')).toBeVisible()
})

test('podgląd na żywo otwiera się w trzech szerokościach', async ({ page }, testInfo) => {
  const [home] = await findDocs<{ id: number }>(page, 'pages?where[slug][equals]=strona-glowna')
  await page.goto(`/admin/collections/pages/${home.id}`)
  const previewToggle = page.locator('.live-preview-toggler')
  await expect(previewToggle).toBeVisible()
  const isPreviewRemembered = await page
    .locator('.live-preview-window--is-live-previewing')
    .isVisible()
  if (!isPreviewRemembered) await previewToggle.click()
  const preview = page.frameLocator('iframe.iframe-loader__iframe')
  await expect(preview.getByRole('heading', { level: 1 })).toBeVisible({ timeout: 20_000 })
  await expectNoHorizontalScroll(page)
  await page.locator('.live-preview-toolbar-controls__breakpoint').click()
  for (const name of ['Telefon', 'Tablet', 'Desktop']) {
    await expect(page.getByRole('button', { name, exact: true })).toBeVisible()
  }
  await page.screenshot({ path: testInfo.outputPath('podglad.png') })
})

test('kolejność specjalizacji zmienia się strzałkami', async ({ page }) => {
  await page.goto('/admin/collections/specializations')
  const items = page.getByRole('list', { name: 'Kolejność specjalizacji' }).getByRole('listitem')
  const names = await items.locator('a:first-child').allTextContents()
  await page.getByRole('button', { name: `Przesuń w dół: ${names[0]}` }).click()
  await expect(items.nth(1)).toContainText(names[0])
  await expect(page.getByRole('status').filter({ hasText: 'pozycja 2 z' })).toBeAttached()
  await page.reload()
  await expect(items.nth(1)).toContainText(names[0])
  await page.getByRole('button', { name: `Przesuń w górę: ${names[0]}` }).click()
  await expect(page.getByRole('status').filter({ hasText: 'pozycja 1 z' })).toBeAttached()
  await page.reload()
  await expect(items.first()).toContainText(names[0])
})

test('kategorie: dodanie, zmiana nazwy i usunięcie', async ({ page }, testInfo) => {
  const name = `Kategoria ${testInfo.project.name}`
  await page.goto('/admin/collections/posts?zakladka=kategorie')
  await page.getByLabel('Nowa kategoria').fill(name)
  await page.getByRole('button', { name: '+ Dodaj kategorię' }).click()
  const row = page.getByRole('row', { name: new RegExp(name) })
  await expect(row).toContainText('/blog/kategoria/kategoria-')
  await row.getByRole('button', { name: /Zmień nazwę/ }).click()
  await page.getByLabel('Nowa nazwa kategorii').fill(`${name} zmieniona`)
  await page.getByRole('button', { name: 'Zapisz', exact: true }).click()
  await page.getByRole('button', { name: `Usuń kategorię: ${name} zmieniona` }).click()
  await page.getByRole('button', { name: 'Usuń', exact: true }).click()
  await expect(row).toHaveCount(0)
})

test('opis alternatywny i wgrywanie plików w Mediach', async ({ page }, testInfo) => {
  await page.goto('/admin/collections/media')
  const imageName = `zdjecie-${testInfo.project.name}-${Date.now()}`
  const filename = `${imageName}.png`
  await page.getByLabel('Pliki do wgrania').setInputFiles({
    name: filename,
    mimeType: 'image/png',
    buffer: await page.screenshot(),
  })
  const drawer = page.locator('dialog[open]')
  await drawer.locator('#field-alt').fill('Zdjęcie testowe')
  await page.screenshot({ path: testInfo.outputPath('wgrywanie.png') })
  const upload = page.waitForResponse(
    (response) =>
      response.request().method() === 'POST' && new URL(response.url()).pathname === '/api/media',
  )
  await drawer
    .getByRole('button', { name: /Zapisz/ })
    .first()
    .click()
  const uploadResponse = await upload
  expect(uploadResponse.status()).toBe(201)
  const { doc } = (await uploadResponse.json()) as { doc: { id: number; filename: string } }
  expect(doc.filename).toContain(imageName)
  await expect(drawer).toHaveCount(0)
  await expect(page.locator(`a[href$="?id=${doc.id}"]`)).toBeVisible()
  const tile = page.getByRole('link', { name: doc.filename })
  await expect(tile).toContainText('✓ alt uzupełniony')
  await tile.click()
  await page.getByLabel('Tekst alternatywny (wymagany)').fill('Nowy opis zdjęcia')
  await page.getByRole('button', { name: 'Zapisz', exact: true }).click()
  await expect(page.getByText('Zapisano', { exact: true })).toBeVisible()
  await page.screenshot({ path: testInfo.outputPath('media-szczegoly.png') })
})
