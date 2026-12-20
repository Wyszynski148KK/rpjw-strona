import { selectSamples } from './samples/selectSamples'
import { analyzeStyle, buildStylePrompt } from './style'
import { createTestSession } from './testSession.test-helpers'

import type { AuthorStyle } from './samples/authorStyle'
import type { SampleKind, StyleSample } from './samples/types'

const sample = (title: string, kind: SampleKind, length = 100): StyleSample => ({
  title,
  kind,
  text: 'a'.repeat(length),
})

const samples = [
  sample('Strona', 'page'),
  sample('Wpis', 'post'),
  sample('Specjalizacja', 'specialization'),
]

const style: AuthorStyle = { enabled: true, description: 'Krótkie zdania.', samples }

const titles = (selected: StyleSample[]) => selected.map(({ title }) => title)

describe('dobór próbek', () => {
  it('dla szkicu i tytułów bierze najpierw wpisy, dla pozostałych akcji teksty ze strony', () => {
    expect(titles(selectSamples(samples, 'blog-draft', 1000))[0]).toBe('Wpis')
    expect(titles(selectSamples(samples, 'titles', 1000))[0]).toBe('Wpis')
    for (const action of ['page-text', 'specialization', 'seo-meta', 'improve'] as const) {
      expect(titles(selectSamples(samples, action, 1000))).toEqual([
        'Strona',
        'Specjalizacja',
        'Wpis',
      ])
    }
  })

  it('nie przekracza limitu i przycina ostatnią próbkę na granicy akapitu', () => {
    const long = {
      ...sample('Długi', 'post'),
      text: `${'a'.repeat(500)}\n\n${'b'.repeat(500)}`,
    }
    const selected = selectSamples([long], 'blog-draft', 700)
    expect(selected).toEqual([{ ...long, text: 'a'.repeat(500) }])
    expect(titles(selectSamples(samples, 'blog-draft', 150))).toEqual(['Wpis'])
  })
})

describe('styl autora w prompcie', () => {
  it('zawiera opis i próbki, gdy przełącznik jest włączony', () => {
    const prompt = buildStylePrompt(style, 'blog-draft', 1000)
    expect(prompt).toContain('Krótkie zdania.')
    expect(prompt).toContain('tytul="Wpis"')
    expect(prompt).toBe(buildStylePrompt(style, 'blog-draft', 1000))
  })

  it('jest pusty, gdy przełącznik jest wyłączony', () => {
    expect(buildStylePrompt({ ...style, enabled: false }, 'blog-draft', 1000)).toBe('')
  })
})

describe('analiza stylu', () => {
  it('zwraca opis jednym zapytaniem, gdy próbki mieszczą się w limicie', async () => {
    const session = createTestSession([' Opis stylu. '])
    await expect(analyzeStyle(session, samples, 1000)).resolves.toBe('Opis stylu.')
    expect(session.requests).toHaveLength(1)
    expect(session.requests[0].prompt).toContain('Teksty krótkie')
  })

  it('dzieli próbki na części i łączy notatki w jeden opis', async () => {
    const session = createTestSession(['notatka 1', 'notatka 2', 'notatka 3', 'Wynik'])
    await expect(analyzeStyle(session, samples, 100)).resolves.toBe('Wynik')
    expect(session.requests).toHaveLength(4)
    expect(session.requests[3].prompt).toContain('notatka 2')
  })

  it('bez próbek prosi o ich dodanie', async () => {
    await expect(analyzeStyle(createTestSession(['']), [], 1000)).rejects.toMatchObject({
      code: 'noSamples',
      status: 400,
    })
  })
})
