import { manualSamples, withoutExcluded } from './authorStyle'
import { toSiteSamples } from './siteSamples'

import type { Page, Specialization } from '@/types/payload-types'

const specialization = (patch: Partial<Specialization>) =>
  ({
    id: 1,
    name: 'Umowy',
    shortDescription: 'Analiza umów.',
    lead: 'Pomagam zrozumieć umowę.',
    intro: '[DO UZUPEŁNIENIA: wstęp]',
    help: [{ text: 'Analiza umowy' }, { text: 'Termin [DO WERYFIKACJI]' }],
    steps: [{ title: 'Rozmowa', description: 'Omawiamy sprawę.' }],
    documents: [{ text: 'Umowa z aneksami' }],
    faq: [{ question: 'Ile to trwa?', answer: 'To zależy od sprawy.' }],
    ...patch,
  }) as unknown as Specialization

const page = (patch: Partial<Page>) =>
  ({
    id: 2,
    title: 'O mnie',
    type: 'standard',
    layout: [
      { blockType: 'hero', heading: 'Radca prawny', lead: 'Prowadzę kancelarię w Katowicach.' },
      { blockType: 'cta', heading: 'Kontakt', text: 'Zadzwoń: {telefon}' },
      { blockType: 'priceTables', heading: 'Cennik', subtitle: 'Stawki' },
    ],
    ...patch,
  }) as unknown as Page

describe('krótkie próbki ze strony', () => {
  it('pomija placeholdery, znaczniki ustawień, cenniki i listę dokumentów', () => {
    const [umowy, about] = toSiteSamples([specialization({})], [page({})])
    expect(umowy.text).toContain('Pomagam zrozumieć umowę.')
    expect(umowy.text).toContain('Rozmowa – Omawiamy sprawę.')
    expect(umowy.text).toContain('To zależy od sprawy.')
    expect(umowy.text).not.toMatch(/DO UZUPEŁNIENIA|DO WERYFIKACJI|aneksami/)
    expect(about.text).toContain('Prowadzę kancelarię w Katowicach.')
    expect(about.text).not.toMatch(/telefon|Cennik|#/)
  })

  it('pomija treści do weryfikacji, niesprawdzone AI oraz strony prawne i systemowe', () => {
    expect(
      toSiteSamples(
        [specialization({ needsReview: true }), specialization({ aiGenerated: true })],
        [page({ type: 'legal' }), page({ type: 'system' }), page({ needsReview: true })],
      ),
    ).toEqual([])
    expect(
      toSiteSamples([specialization({ aiGenerated: true, aiVerified: true })], []),
    ).toHaveLength(1)
  })

  it('uwzględnia wykluczenia z panelu i wyłączone próbki', () => {
    const samples = toSiteSamples([specialization({})], [page({})])
    expect(
      withoutExcluded(samples, { excludedPages: [2], excludedSpecializations: [] }).map(
        ({ title }) => title,
      ),
    ).toEqual(['Umowy'])
    expect(
      manualSamples([
        { title: 'A', kind: 'post', text: ' Tekst ', active: true },
        { title: 'B', kind: 'post', text: 'Tekst', active: false },
      ]),
    ).toEqual([{ title: 'A', kind: 'post', text: 'Tekst' }])
  })
})
