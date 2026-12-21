import { expect, test } from '@playwright/test'

import { findDocs, loginAsAdmin } from './panelApi'
import { expectNoAxeViolations } from '../helpers/axe'
import { trackPolicyViolations } from '../helpers/browserErrors'
import { expectNoHorizontalScroll } from '../helpers/horizontalScroll'
import { isDesktopProject } from '../helpers/projects'

const payloadOwnMarkup = ['.doc-tabs__tabs', '.popup-button']

const views = [
  { name: 'pulpit', path: '/admin', heading: 'Dzień dobry, Panie Mecenasie' },
  { name: 'strony', path: '/admin/collections/pages', heading: 'Strony' },
  { name: 'specjalizacje', path: '/admin/collections/specializations', heading: 'Specjalizacje' },
  { name: 'blog', path: '/admin/collections/posts', heading: 'Blog' },
  { name: 'kategorie', path: '/admin/collections/posts?zakladka=kategorie', heading: 'Blog' },
  { name: 'opinie', path: '/admin/collections/reviews', heading: 'Opinie Google' },
  { name: 'media', path: '/admin/collections/media', heading: 'Media' },
  { name: 'zapytania', path: '/admin/collections/inquiries', heading: 'Zapytania z formularza' },
  { name: 'rezerwacje', path: '/admin/collections/bookings', heading: 'Rezerwacje' },
  {
    name: 'przekierowania',
    path: '/admin/collections/redirects',
    heading: 'Przekierowania 301',
  },
  { name: 'ustawienia', path: '/admin/globals/site-settings', heading: 'Ustawienia globalne' },
  { name: 'styl-autora', path: '/admin/globals/ai-style', heading: 'Styl autora' },
  { name: 'uzytkownicy', path: '/admin/collections/users', heading: 'Użytkownicy' },
  { name: 'konto', path: '/admin/account', heading: 'Moje konto' },
]

test.beforeEach(async ({ page }) => {
  await loginAsAdmin(page)
})

for (const { name, path, heading } of views) {
  test(`widok: ${name}`, async ({ page }, testInfo) => {
    const policyViolations = trackPolicyViolations(page)
    await page.goto(path)
    await expect(page.getByRole('heading', { level: 1, name: heading })).toBeVisible()
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark')
    await page.waitForLoadState('networkidle')
    await page.screenshot({ path: testInfo.outputPath(`${name}.png`), fullPage: true })
    await expectNoHorizontalScroll(page)
    await expectNoAxeViolations(page, payloadOwnMarkup)
    expect(policyViolations).toEqual([])
  })
}

for (const collection of ['pages', 'specializations'] as const) {
  test(`edytor: ${collection}`, async ({ page }, testInfo) => {
    const policyViolations = trackPolicyViolations(page)
    const [doc] = await findDocs<{ id: number }>(page, `${collection}?limit=1&depth=0`)
    await page.goto(`/admin/collections/${collection}/${doc.id}`)
    await expect(page.getByText('Bez zmian')).toBeVisible()
    await page.waitForLoadState('networkidle')
    await page.screenshot({ path: testInfo.outputPath(`${collection}.png`), fullPage: true })
    await expectNoHorizontalScroll(page)
    expect(policyViolations).toEqual([])
  })
}

test('menu i przycisk „← Wstecz” na telefonie i tablecie', async ({ page }, testInfo) => {
  test.skip(isDesktopProject(testInfo), 'Na komputerze menu jest zawsze widoczne')
  await page.goto('/admin')
  await expect(page.getByRole('button', { name: /Wstecz/ })).toHaveCount(0)
  await page.goto('/admin/collections/redirects')
  await expect(page.getByRole('button', { name: /Wstecz/ }).filter({ visible: true })).toBeVisible()
  await page
    .getByRole('button', { name: /Wstecz/ })
    .filter({ visible: true })
    .click()
  await expect(page).toHaveURL(/\/admin$/)
})
