import { expect, test } from '@playwright/test'

test.describe('SEO', () => {
  test('/dev/ui jest wyłączone z indeksowania', async ({ page }) => {
    await page.goto('/dev/ui')

    await expect(page.locator('meta[name="robots"]')).toHaveAttribute(
      'content',
      'noindex, nofollow',
    )
  })
})
