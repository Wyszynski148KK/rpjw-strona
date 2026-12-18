import { buildReviewsSection } from './buildReviewsSection'
import { getReviewsPosition, isReviewsSectionEnabled } from './placement'

import type { Page, Review } from '@/types/payload-types'

const review: Review = {
  id: 1,
  author: 'Anna K.',
  rating: 5,
  text: 'Treść opinii testowej.',
  date: '2026-01-10T12:00:00.000Z',
  visible: true,
  source: 'manual',
  updatedAt: '',
  createdAt: '',
}

const blocks = (...types: string[]) =>
  types.map((blockType) => ({ blockType })) as unknown as Page['layout']

describe('buildReviewsSection', () => {
  it('nie tworzy sekcji bez widocznych opinii', () => {
    expect(buildReviewsSection({}, [])).toBeNull()
    expect(buildReviewsSection({}, [{ ...review, visible: false }])).toBeNull()
  })

  it('uzupełnia domyślny nagłówek i puste ustawienia', () => {
    expect(buildReviewsSection({}, [review])).toMatchObject({
      eyebrow: null,
      heading: 'Opinie klientów w Google',
      averageRating: null,
      reviewCount: null,
      profileUrl: null,
      writeReviewUrl: null,
      reviews: [{ id: 1, author: 'Anna K.', reviewUrl: null }],
    })
  })
})

describe('isReviewsSectionEnabled', () => {
  it('ma osobny przełącznik dla każdej strony', () => {
    const settings = { showOnHome: true, showOnAbout: false, showOnContact: true }
    expect(isReviewsSectionEnabled(settings, 'strona-glowna')).toBe(true)
    expect(isReviewsSectionEnabled(settings, 'o-mnie')).toBe(false)
    expect(isReviewsSectionEnabled(settings, 'kontakt')).toBe(true)
    expect(isReviewsSectionEnabled(settings, 'oferta')).toBe(false)
    expect(isReviewsSectionEnabled(undefined, 'strona-glowna')).toBe(false)
  })
})

describe('getReviewsPosition', () => {
  it('używa numeru bloku z panelu', () => {
    expect(getReviewsPosition({ layout: blocks('hero', 'text'), reviewsAfterBlock: 1 })).toBe(1)
  })

  it('domyślnie stoi przed końcowym CTA albo na końcu', () => {
    expect(getReviewsPosition({ layout: blocks('cards', 'cta') })).toBe(1)
    expect(getReviewsPosition({ layout: blocks('cards', 'text') })).toBe(2)
  })

  it('na stronie bez bloków trafia za sekcję kontaktu', () => {
    expect(getReviewsPosition({ layout: [], reviewsAfterBlock: 3 })).toBeNull()
  })
})
