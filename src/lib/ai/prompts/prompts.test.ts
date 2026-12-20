import { buildBlogDraftPrompt } from './blogDraft'
import { buildImprovePrompt } from './improveText'
import { buildPageTextPrompt } from './pageText'
import { buildSeoMetaPrompt } from './seoMeta'
import { buildSpecializationPrompt } from './specializationDescription'
import { buildSystemPrompt } from './system'
import { buildTitlesPrompt } from './titles'

describe('prompty', () => {
  it('prompt systemowy zawiera kontekst kancelarii, zasady zawodowe i styl na końcu', () => {
    const prompt = buildSystemPrompt({ name: 'Kancelaria Testowa', city: 'Katowice' }, 'STYL')
    expect(prompt).toContain('Kancelaria Testowa (Katowice)')
    expect(prompt).toContain('Nie obiecujesz wyniku sprawy')
    expect(prompt).toContain('superlatywów')
    expect(prompt).toContain('[DO WERYFIKACJI]')
    expect(prompt).toContain('Nie podajesz danych osobowych')
    expect(prompt.endsWith('STYL')).toBe(true)
  })

  it('szkic zawiera temat, słowa kluczowe i długość, a bez słów kluczowych pomija znacznik', () => {
    const prompt = buildBlogDraftPrompt({ topic: 'Najem', keywords: 'kaucja', length: 'short' })
    expect(prompt).toContain('<temat>\nNajem\n</temat>')
    expect(prompt).toContain('kaucja')
    expect(prompt).toContain('około 400 słów')
    expect(buildBlogDraftPrompt({ topic: 'Najem', length: 'long' })).not.toContain('slowa_kluczowe')
  })

  it('tytuły i opis dla Google podają limity', () => {
    expect(buildTitlesPrompt({ topic: 'Najem' })).toContain('Zaproponuj 5 różnych tytułów')
    const meta = buildSeoMetaPrompt({ title: 'Najem', content: 'Treść' })
    expect(meta).toContain('najwyżej 60 znaków')
    expect(meta).toContain('najwyżej 155 znaków')
  })

  it('każdy tryb poprawiania ma własne polecenie', () => {
    const modes = ['style', 'shorten', 'simplify', 'errors'] as const
    expect(new Set(modes.map((mode) => buildImprovePrompt(mode, 'Tekst'))).size).toBe(4)
    const pageModes = ['shorten', 'rephrase', 'accessible'] as const
    expect(new Set(pageModes.map((mode) => buildPageTextPrompt(mode, 'Tekst'))).size).toBe(3)
    expect(buildPageTextPrompt('shorten', 'Tekst')).toContain('{telefon}')
  })

  it('specjalizacja powstaje na podstawie nazwy i punktów', () => {
    const prompt = buildSpecializationPrompt({ name: 'Umowy', points: ['Analiza umowy'] })
    expect(prompt).toContain('<nazwa>\nUmowy\n</nazwa>')
    expect(prompt).toContain('- Analiza umowy')
  })
})
