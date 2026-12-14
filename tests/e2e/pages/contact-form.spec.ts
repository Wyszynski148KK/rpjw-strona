import { expect, test } from '@playwright/test'

import { expectNoAxeViolations } from '../helpers/axe'
import { skipOutsideDeviceProjects } from '../helpers/routes'

test.beforeEach(({}, testInfo) => skipOutsideDeviceProjects(testInfo))

test.describe('Formularz na stronie /kontakt', () => {
  test('pusty formularz pokazuje komunikaty z prototypu i nie wychodzi ze strony', async ({
    page,
  }) => {
    await page.goto('/kontakt')
    const form = page.getByRole('form', { name: 'Napisz wiadomość' })
    await form.getByRole('button', { name: 'Wyślij wiadomość' }).click()

    await expect(form.getByText('Popraw zaznaczone pola, aby wysłać wiadomość.')).toBeVisible()
    for (const message of [
      'Podaj imię i nazwisko.',
      'Podaj poprawny adres, np. jan@przyklad.pl.',
      'Wybierz temat – jeśli nie pasuje żaden, wybierz „Inna sprawa”.',
      'Wiadomość powinna mieć co najmniej 20 znaków.',
      'Zgoda jest wymagana, abym mógł odpowiedzieć.',
    ]) {
      await expect(form.getByText(message)).toBeVisible()
    }
    await expect(form.getByLabel(/^Imię i nazwisko/)).toBeFocused()
    await expect(page).toHaveURL(/\/kontakt$/)
    await expectNoAxeViolations(page)
  })

  test('walidacja inline: telefon 9 cyfr i znikające błędy po poprawie', async ({ page }) => {
    await page.goto('/kontakt')
    const form = page.getByRole('form', { name: 'Napisz wiadomość' })
    await form.getByLabel('Telefon').fill('600 100')
    await form.getByRole('button', { name: 'Wyślij wiadomość' }).click()
    await expect(form.getByText('Numer powinien mieć 9 cyfr.')).toBeVisible()

    await form.getByLabel('Telefon').fill('600 100 200')
    await expect(form.getByText('Numer powinien mieć 9 cyfr.')).toHaveCount(0)
    await form.getByLabel(/^Imię i nazwisko/).fill('Jan Kowalski')
    await expect(form.getByText('Podaj imię i nazwisko.')).toHaveCount(0)
  })

  test('lista tematów: specjalizacje i „Inna sprawa”, informacja o danych sprawy', async ({
    page,
  }) => {
    await page.goto('/kontakt')
    const topic = page.getByLabel(/^Temat sprawy/)
    await expect(topic.locator('option').first()).toHaveText('Wybierz z listy…')
    await expect(topic.locator('option').last()).toHaveText('Inna sprawa')
    await expect(topic.locator('option', { hasText: 'Spory z bankami' })).toHaveCount(1)
    await expect(
      page.getByText(
        'Prosimy nie podawać w formularzu szczegółowych danych sprawy – omówimy je na spotkaniu',
      ),
    ).toBeVisible()
  })
})

test('krótki formularz na stronie głównej pokazuje błędy walidacji', async ({ page }) => {
  await page.goto('/')
  const form = page.getByRole('form', { name: 'Napisz wiadomość' })
  await form.getByRole('button', { name: 'Wyślij wiadomość' }).click()
  await expect(form.getByText('Podaj imię i nazwisko.')).toBeVisible()
  await expect(form.getByText('Podaj poprawny adres e-mail, np. jan@przyklad.pl.')).toBeVisible()
  await expect(form.getByText('Napisz kilka słów o sprawie.')).toBeVisible()
  await expect(form.getByText('Zaznacz zgodę, abym mógł odpowiedzieć.')).toBeVisible()
  await expect(form.getByLabel('Telefon')).toHaveCount(0)
})

test('strona /dziekujemy', async ({ page }) => {
  await page.goto('/dziekujemy')
  await expect(page.getByRole('heading', { level: 1, name: 'Dziękuję za wiadomość' })).toBeVisible()
  await expect(page.getByRole('link', { name: 'Przejdź do bloga' })).toHaveAttribute(
    'href',
    '/blog',
  )
  await expect(page.getByText('Potrzebujesz pomocy od razu? Zadzwoń:')).toBeVisible()
  await expectNoAxeViolations(page)
})
