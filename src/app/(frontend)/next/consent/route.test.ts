import { POST } from './route'

function request(body: string, contentType = 'application/json') {
  return new Request('http://localhost:3000/next/consent', {
    method: 'POST',
    headers: { 'Content-Type': contentType },
    body,
  })
}

describe('POST /next/consent', () => {
  it('ustawia cookie ze zgodą na 12 miesięcy', async () => {
    const response = await POST(request('{"analytics":true,"marketing":false}'))
    expect(response.status).toBe(204)
    const cookie = response.headers.get('set-cookie') ?? ''
    expect(cookie).toMatch(/^rpjw-consent=/)
    expect(cookie).toContain('Max-Age=31536000')
    expect(cookie).toContain('SameSite=Lax')
  })

  it.each(['nie-json', '{}', '{"analytics":"tak","marketing":true}'])(
    'odrzuca niepoprawne dane %s',
    async (body) => {
      const response = await POST(request(body))
      expect(response.status).toBe(400)
      expect(response.headers.get('set-cookie')).toBeNull()
    },
  )

  it('odrzuca formularze z innych stron (typ inny niż JSON)', async () => {
    const response = await POST(request('{"analytics":true,"marketing":true}', 'text/plain'))
    expect(response.status).toBe(415)
  })
})
