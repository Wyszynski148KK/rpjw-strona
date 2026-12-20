import { generateSeoMeta, generateTitles, improveText } from './generate'
import { createTestSession } from './testSession.test-helpers'

const meta = (description: string) =>
  JSON.stringify({ proposals: [{ title: 'Umowa kredytu', description }] })

describe('odpowiedzi strukturalne', () => {
  it('ponawia zapytanie, gdy opis dla Google jest za długi', async () => {
    const session = createTestSession([meta('a'.repeat(170)), meta('Krótki opis wpisu.')])
    const { proposals } = await generateSeoMeta(session, { title: 'Kredyt' })
    expect(proposals).toEqual([{ title: 'Umowa kredytu', description: 'Krótki opis wpisu.' }])
    expect(session.requests).toHaveLength(2)
    expect(session.requests[1].prompt).toContain('description ma 170 znaków, limit to 155')
    expect(session.requests[1].system).toBe(session.requests[0].system)
  })

  it('po trzech nieudanych próbach zgłasza błąd', async () => {
    const session = createTestSession([meta('a'.repeat(156))])
    await expect(generateSeoMeta(session, { title: 'Kredyt' })).rejects.toMatchObject({
      code: 'invalid',
    })
    expect(session.requests).toHaveLength(3)
  })

  it('przyjmuje opis o długości dokładnie 155 znaków', async () => {
    const session = createTestSession([meta('a'.repeat(155))])
    await expect(generateSeoMeta(session, { title: 'Kredyt' })).resolves.toBeTruthy()
    expect(session.requests).toHaveLength(1)
  })

  it('wymaga pięciu różnych tytułów i odrzuca niepoprawny JSON', async () => {
    const titles = ['A', 'B', 'C', 'D', 'E']
    const session = createTestSession([
      'to nie jest JSON',
      JSON.stringify({ titles: ['A', 'A', 'B', 'C', 'D'] }),
      JSON.stringify({ titles }),
    ])
    await expect(generateTitles(session, { topic: 'Kredyt' })).resolves.toEqual({ titles })
    expect(session.requests).toHaveLength(3)
  })

  it('pusta odpowiedź na poprawę tekstu jest błędem', async () => {
    await expect(improveText(createTestSession(['  ']), 'style', 'Tekst')).rejects.toMatchObject({
      code: 'invalid',
    })
  })
})
