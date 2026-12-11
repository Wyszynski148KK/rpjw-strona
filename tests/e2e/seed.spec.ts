import { expect, test } from '@playwright/test'

import { isProductionSite } from './helpers/environment'

test.describe('Seed przez API', () => {
  test('POST /api/seed bez logowania i sekretu zwraca 401', async ({ request }) => {
    test.skip(isProductionSite, 'Na produkcji endpoint seed jest wyłączony')
    const response = await request.post('/api/seed')

    expect(response.status()).toBe(401)
  })

  test('na produkcji endpoint seed nie istnieje', async ({ request }) => {
    test.skip(!isProductionSite, 'Dotyczy tylko produkcji')
    const response = await request.post('/api/seed')

    expect(response.status()).toBe(404)
  })
})
