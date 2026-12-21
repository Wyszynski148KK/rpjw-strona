import { expect, test } from '@playwright/test'

import { transportHeaders } from '../../../src/config/httpHeaders'

const paths = ['/', '/kontakt', '/tej-strony-nie-ma', '/admin/login', '/api/health']

for (const path of paths) {
  test(`${path} ma nagłówki bezpieczeństwa`, async ({ request }) => {
    const headers = (await request.get(path)).headers()
    for (const [name, value] of Object.entries(transportHeaders)) {
      expect(headers[name.toLowerCase()], name).toBe(value)
    }
    const policy = headers['content-security-policy']
    expect(policy).toContain("default-src 'self'")
    expect(policy).toContain("frame-ancestors 'self'")
    expect(policy).not.toContain('unsafe-eval')
    expect(headers['x-powered-by']).toBeUndefined()
  })
}

test('strona publiczna nie wymusza ponowienia pierwszego żądania', async ({ request }) => {
  expect((await request.get('/')).headers()['critical-ch']).toBeUndefined()
  expect((await request.get('/admin/login')).headers()['critical-ch']).toBeDefined()
})

test('CSP blokuje skrypt z niedozwolonej domeny', async ({ page }) => {
  await page.route('https://example.test/**', (route) =>
    route.fulfill({ contentType: 'text/javascript', body: 'window.injected = true' }),
  )
  await page.goto('/')
  const isBlocked = await page.evaluate(
    () =>
      new Promise<boolean>((resolve) => {
        const script = document.createElement('script')
        script.src = 'https://example.test/skrypt.js'
        script.onload = () => resolve(false)
        script.onerror = () => resolve(true)
        document.head.append(script)
      }),
  )
  expect(isBlocked).toBe(true)
})
