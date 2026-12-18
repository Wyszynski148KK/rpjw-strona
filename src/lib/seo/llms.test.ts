import { paragraph, richText } from '@/payload/seed/lexical'

import { buildLlmsFullTxt, buildLlmsTxt, llmsPostsLimit } from './llms'

import type { LlmsInput } from './llms'

const input = {
  site: {
    contact: {
      officeName: 'Kancelaria Testowa',
      street: 'ul. Testowa 1/2',
      postalCode: '40-001',
      city: 'Katowice',
      phone: '+48 500 600 700',
      email: 'biuro@example.pl',
      secretariatHours: 'Sekretariat: pon.–pt.',
      meetingHours: 'Spotkania: pon.–sob.',
      registryNumber: 'KT 1',
    },
    tokens: {},
  },
  siteDescription: 'Opis kancelarii.',
  specializations: [
    {
      slug: 'umowy',
      name: 'Umowy',
      shortDescription: 'Analizuję umowy.',
      lead: 'Sporządzam umowy.',
      intro: '[DO UZUPEŁNIENIA PRZEZ KLIENTA]',
      help: [{ text: 'Umowa najmu' }],
      steps: [{ title: 'Analiza', description: 'Przegląd umowy' }],
      documents: [{ text: 'Projekt umowy' }],
      faq: [{ question: 'Ile to trwa?', answer: 'To zależy od umowy.' }],
    },
  ],
  pages: [
    { slug: 'strona-glowna', title: 'Strona główna', type: 'standard', layout: [] },
    { slug: 'oferta', title: 'Oferta', type: 'standard', meta: { description: 'Ceny' } },
    { slug: 'regulamin', title: 'Regulamin', type: 'legal' },
  ],
  posts: Array.from({ length: llmsPostsLimit + 1 }, (_, index) => ({
    slug: `wpis-${index + 1}`,
    title: `Wpis ${index + 1}`,
    excerpt: 'Zajawka.',
    publishedAt: '2026-12-01T10:00:00.000Z',
    content: richText(paragraph(`Treść wpisu ${index + 1}.`)),
  })),
} as unknown as LlmsInput

beforeEach(() => vi.stubEnv('NEXT_PUBLIC_SITE_URL', 'https://rpjw.pl'))

afterEach(() => vi.unstubAllEnvs())

describe('buildLlmsTxt', () => {
  it('ma nagłówek, streszczenie, dane kontaktowe i sekcje z linkami', () => {
    const text = buildLlmsTxt(input)
    expect(text).toMatch(/^# Kancelaria Testowa\n\n> Kancelaria Testowa \(Katowice\)/)
    expect(text).toContain('- Adres: ul. Testowa 1/2, 40-001 Katowice')
    expect(text).toContain('- [Umowy](https://rpjw.pl/specjalizacje/umowy): Analizuję umowy.')
    expect(text).toContain('- [Oferta](https://rpjw.pl/oferta): Ceny')
    expect(text).toContain('- [Regulamin](https://rpjw.pl/regulamin)')
    expect(text.match(/^## .+$/gm)).toEqual([
      '## Kontakt',
      '## Specjalizacje',
      '## Oferta i współpraca',
      '## Blog',
      '## Dokumenty',
      '## Optional',
    ])
  })

  it('pokazuje najwyżej 20 wpisów', () => {
    expect(buildLlmsTxt(input)).toContain(`/blog/wpis-${llmsPostsLimit})`)
    expect(buildLlmsTxt(input)).not.toContain(`/blog/wpis-${llmsPostsLimit + 1})`)
  })
})

describe('buildLlmsFullTxt', () => {
  it('zawiera treść specjalizacji i wszystkich wpisów oraz zastrzeżenie', () => {
    const text = buildLlmsFullTxt(input)
    expect(text).toContain('nie są poradą prawną')
    expect(text).toContain('#### W czym pomagam\n\n- Umowa najmu')
    expect(text).toContain('1. Analiza – Przegląd umowy')
    expect(text).toContain('**Ile to trwa?**')
    expect(text).toContain(`Treść wpisu ${llmsPostsLimit + 1}.`)
  })

  it('nie zawiera tekstów do uzupełnienia', () => {
    expect(buildLlmsFullTxt(input)).not.toContain('DO UZUPEŁNIENIA')
  })
})
