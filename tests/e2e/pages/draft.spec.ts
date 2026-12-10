import { expect, test } from '@playwright/test'

import { skipOutsideDeviceProjects } from '../helpers/routes'

test.beforeEach(({}, testInfo) => skipOutsideDeviceProjects(testInfo))

test('podgląd szkicu wymaga zalogowania do panelu', async ({ request }) => {
  const response = await request.get('/next/preview?path=%2Foferta', { maxRedirects: 0 })
  expect(response.status()).toBe(401)
  expect(response.headers()['set-cookie'] ?? '').not.toContain('__prerender_bypass')
})

test('podgląd odrzuca adresy spoza strony', async ({ request }) => {
  for (const path of ['%2F%2Fevil.example', 'https%3A%2F%2Fevil.example', 'oferta']) {
    const response = await request.get(`/next/preview?path=${path}`, { maxRedirects: 0 })
    expect(response.status(), path).toBe(400)
  }
})

test('zakończenie podglądu wraca na wskazaną stronę wewnętrzną', async ({ request }) => {
  const safe = await request.get('/next/exit-preview?path=%2Foferta', { maxRedirects: 0 })
  expect(safe.headers().location).toMatch(/\/oferta$/)
  const unsafe = await request.get('/next/exit-preview?path=%2F%2Fevil.example', {
    maxRedirects: 0,
  })
  expect(unsafe.headers().location).not.toContain('evil.example')
})
