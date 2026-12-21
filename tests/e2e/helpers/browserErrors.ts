import type { Page } from '@playwright/test'

const contentSecurityPolicyMessage = /content[- ]security[- ]policy/i

export function trackBrowserErrors(page: Page): string[] {
  const errors: string[] = []
  page.on('pageerror', (error) => errors.push(error.message))
  page.on('console', (message) => {
    if (message.type() === 'error') errors.push(message.text())
  })
  return errors
}

export function trackPolicyViolations(page: Page): string[] {
  const violations: string[] = []
  page.on('console', (message) => {
    if (contentSecurityPolicyMessage.test(message.text())) violations.push(message.text())
  })
  return violations
}
