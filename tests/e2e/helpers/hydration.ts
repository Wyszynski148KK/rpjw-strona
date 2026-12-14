import type { Page } from '@playwright/test'

export async function waitForHydration(page: Page, selector = 'main#tresc') {
  await page.waitForFunction((target) => {
    const element = document.querySelector(target)
    return Boolean(element && Object.keys(element).some((key) => key.startsWith('__reactProps')))
  }, selector)
}
