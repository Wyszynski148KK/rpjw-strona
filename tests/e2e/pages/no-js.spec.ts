import { expect, test } from '@playwright/test'

import { skipOutsideDeviceProjects } from '../helpers/routes'

test.use({ javaScriptEnabled: false })

test.beforeEach(({}, testInfo) => skipOutsideDeviceProjects(testInfo))

test('strona główna bez JavaScriptu pokazuje nagłówki, treść FAQ i linki', async ({ page }) => {
  await page.goto('/')
  await expect(page.locator('h1')).toHaveCount(1)
  expect(await page.locator('main h2').count()).toBeGreaterThan(4)
  expect(await page.locator('main details').count()).toBeGreaterThan(3)
  expect(await page.locator('main a[href^="/specjalizacje/"]').count()).toBeGreaterThan(5)
})

test('specjalizacja bez JavaScriptu ma pełną treść i odpowiedzi FAQ w HTML', async ({ page }) => {
  await page.goto('/specjalizacje/spory-z-bankami')
  await expect(page.getByRole('heading', { level: 1, name: 'Spory z bankami' })).toBeVisible()
  await expect(page.getByRole('heading', { name: 'W czym pomagam' })).toBeVisible()
  await expect(page.getByRole('heading', { name: 'Najczęstsze pytania' })).toBeVisible()
  const answers = await page.locator('main details').allTextContents()
  expect(answers.every((answer) => answer.trim().length > 20)).toBe(true)
})

test('bez JavaScriptu menu mobilne i mega menu są ukryte atrybutem hidden', async ({ page }) => {
  await page.goto('/')
  const menu = page.locator('#menu-mobilne')
  await expect(menu).toHaveAttribute('hidden', '')
  await expect(menu).toBeHidden()
  const megaId = await page
    .locator('button[aria-label="Specjalizacje – pokaż listę"]')
    .getAttribute('aria-controls')
  expect(megaId).toBeTruthy()
  await expect(page.locator(`[id="${megaId}"]`)).toHaveAttribute('hidden', '')
})
