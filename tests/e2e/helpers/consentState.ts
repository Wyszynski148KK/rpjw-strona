import {
  consentCookieName,
  consentMaxAgeSeconds,
  consentVersion,
} from '../../../src/config/consent'

import type { BrowserContextOptions } from '@playwright/test'

const hostname = new URL(process.env.PLAYWRIGHT_BASE_URL || 'http://localhost:3000').hostname

export function consentCookieValue(
  categories: { analytics: boolean; marketing: boolean },
  version = consentVersion,
): string {
  return encodeURIComponent(JSON.stringify({ version, categories }))
}

export const rejectedConsentState: BrowserContextOptions['storageState'] = {
  cookies: [
    {
      name: consentCookieName,
      value: consentCookieValue({ analytics: false, marketing: false }),
      domain: hostname,
      path: '/',
      expires: Math.floor(Date.now() / 1000) + consentMaxAgeSeconds,
      httpOnly: false,
      secure: false,
      sameSite: 'Lax',
    },
  ],
  origins: [],
}
