import { expect, test } from '@playwright/test'

import { skipOutsideDeviceProjects } from '../helpers/routes'

test.beforeEach(({}, testInfo) => skipOutsideDeviceProjects(testInfo))

test.describe('Stopka', () => {
  test('grafika wykonawcy to jedyna treść linku do mkozdev.com', async ({ page }) => {
    await page.goto('/')
    const footer = page.getByRole('contentinfo')
    const credit = footer.getByRole('link', { name: 'made by MKOZDev' })
    await expect(credit).toHaveAttribute('href', 'https://mkozdev.com')
    await expect(credit).toHaveAttribute('target', '_blank')
    await expect(credit).toHaveAttribute('rel', 'noopener')
    expect((await credit.textContent())?.trim()).toBe('')
    const image = credit.getByRole('img', { name: 'made by MKOZDev' })
    await image.scrollIntoViewIfNeeded()
    await expect(image).toBeVisible()
    await expect(image).toHaveAttribute('width', '224')
    await expect(image).toHaveAttribute('height', '30')
    const box = await image.boundingBox()
    expect(box?.height).toBeGreaterThanOrEqual(18)
    expect(box?.height).toBeLessThanOrEqual(24)
    await expect(footer.getByText(/MKOZDev/)).toHaveCount(0)
  })

  test('logo KIRP przy danych kancelarii, z linkiem do kirp.pl', async ({ page }) => {
    await page.goto('/')
    const footer = page.getByRole('contentinfo')
    const logo = footer.getByRole('img', { name: 'Krajowa Izba Radców Prawnych' })
    await logo.scrollIntoViewIfNeeded()
    await expect(logo).toBeVisible()
    const link = footer.getByRole('link', { name: 'Krajowa Izba Radców Prawnych' })
    await expect(link).toHaveAttribute('href', /^https:\/\/kirp\.pl/)
    await expect(link).toHaveAttribute('target', '_blank')
    await expect(link).toHaveAttribute('rel', 'noopener noreferrer')
  })

  test('płytka KIRP ma stałą wysokość i jest wyrównana do bloku danych kancelarii', async ({
    page,
  }) => {
    await page.goto('/')
    const footer = page.getByRole('contentinfo')
    const link = footer.getByRole('link', { name: 'Krajowa Izba Radców Prawnych' })
    await link.scrollIntoViewIfNeeded()
    const plate = (await link.boundingBox())!
    expect(Math.round(plate.height)).toBe(68)
    expect(await link.evaluate((element) => getComputedStyle(element).backgroundColor)).toBe(
      'rgb(255, 255, 255)',
    )
    const info = (await footer
      .getByText(/^© \d{4}/)
      .locator('..')
      .boundingBox())!
    if ((page.viewportSize()?.width ?? 0) >= 641) {
      const plateCenter = plate.y + plate.height / 2
      const infoCenter = info.y + info.height / 2
      expect(Math.abs(plateCenter - infoCenter)).toBeLessThanOrEqual(2)
    } else {
      expect(info.y).toBeGreaterThanOrEqual(plate.y + plate.height)
      expect(Math.abs(info.x - plate.x)).toBeLessThanOrEqual(1)
    }
  })

  test('na telefonie grafika wykonawcy jest pod prawami autorskimi', async ({ page }, testInfo) => {
    test.skip(!/iphone|mobile/.test(testInfo.project.name), 'Układ mobilny')
    await page.goto('/')
    const footer = page.getByRole('contentinfo')
    const copyright = footer.getByText(/^© \d{4}/)
    const credit = footer.getByRole('link', { name: 'made by MKOZDev' })
    await credit.scrollIntoViewIfNeeded()
    const copyrightBox = await copyright.boundingBox()
    const creditBox = await credit.boundingBox()
    expect(creditBox!.y).toBeGreaterThanOrEqual(copyrightBox!.y + copyrightBox!.height - 1)
  })
})
