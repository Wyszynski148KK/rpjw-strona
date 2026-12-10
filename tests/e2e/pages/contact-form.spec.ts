import { expect, test } from '@playwright/test'

import { skipOutsideDeviceProjects } from '../helpers/routes'

test.beforeEach(({}, testInfo) => skipOutsideDeviceProjects(testInfo))

test('formularz kontaktowy pokazuje błędy walidacji przy pustym wysłaniu', async ({ page }) => {
  await page.goto('/kontakt')
  await page.getByRole('button', { name: 'Wyślij wiadomość' }).click()
  await expect(page.getByText('Podaj imię i nazwisko.')).toBeVisible()
  await expect(page.getByText('Napisz kilka słów o sprawie.')).toBeVisible()
  await expect(page.getByText('Zaznacz zgodę, abym mógł odpowiedzieć.')).toBeVisible()
})
