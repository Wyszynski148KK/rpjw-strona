import { expect, test } from '@playwright/test'

test.describe('Seed przez API', () => {
  test('POST /api/seed bez logowania i sekretu zwraca 401', async ({ request }) => {
    const response = await request.post('/api/seed')

    expect(response.status()).toBe(401)
  })
})
