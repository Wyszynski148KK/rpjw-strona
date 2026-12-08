import { generateSeoEndpoint } from './generateSeo'

import type { PayloadRequest } from 'payload'

function request(body: unknown, user: unknown = { collection: 'users', role: 'developer' }) {
  return {
    user,
    json: async () => body,
    payload: {
      findGlobal: vi.fn(async () => ({ defaultSeo: { titleTemplate: '%s | Kancelaria' } })),
    },
  } as unknown as PayloadRequest
}

describe('endpoint /api/seo/generate', () => {
  it('wymaga zalogowania', async () => {
    const response = await generateSeoEndpoint.handler(
      request({ collection: 'pages', field: 'title', doc: {} }, null),
    )
    expect(response.status).toBe(401)
  })

  it('odrzuca nieprawidłowe dane', async () => {
    const response = await generateSeoEndpoint.handler(request({ collection: 'pages', field: 'x' }))
    expect(response.status).toBe(400)
  })

  it('generuje tytuł strony z szablonu z ustawień', async () => {
    const response = await generateSeoEndpoint.handler(
      request({ collection: 'pages', field: 'title', doc: { title: 'Kontakt' } }),
    )
    expect(await response.json()).toEqual({ result: 'Kontakt | Kancelaria' })
  })

  it('generuje tytuł specjalizacji i opis z leadu', async () => {
    const title = await generateSeoEndpoint.handler(
      request({ collection: 'specializations', field: 'title', doc: { name: 'Umowy' } }),
    )
    expect(await title.json()).toEqual({ result: 'Umowy – radca prawny Jerzy Wyszyński' })
    const description = await generateSeoEndpoint.handler(
      request({
        collection: 'specializations',
        field: 'description',
        doc: { lead: 'Krótki lead.' },
      }),
    )
    expect(await description.json()).toEqual({ result: 'Krótki lead.' })
  })
})
