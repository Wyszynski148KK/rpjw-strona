import { buildFaqJsonLd } from './faqPage'

describe('buildFaqJsonLd', () => {
  it('pomija pytania bez odpowiedzi i zwraca null bez pytań', () => {
    expect(buildFaqJsonLd([{ question: 'A?', answer: '' }])).toBeNull()
    expect(buildFaqJsonLd([{ question: 'A?', answer: 'Tak.' }])).toMatchObject({
      mainEntity: [{ name: 'A?', acceptedAnswer: { text: 'Tak.' } }],
    })
  })
})
