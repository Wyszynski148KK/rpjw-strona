import { render, screen } from '@testing-library/react'

import { buildFaqJsonLd } from './buildFaqJsonLd'
import { FaqBlock } from './FaqBlock'
import { blockDataFixture, faqBlockFixture } from '../../../../tests/fixtures/blockData'

import type { BlockOf } from '@/types/blocks'

const block = faqBlockFixture as BlockOf<'faq'>

describe('FaqBlock', () => {
  it('grupy jako H3, pytania w details i odpowiedzi w HTML', () => {
    const { container } = render(
      <FaqBlock block={block} data={blockDataFixture} isFirst={false} headingId="f" />,
    )
    expect(screen.getByRole('heading', { level: 3, name: 'Koszty' })).toBeInTheDocument()
    expect(container.querySelector('details summary')).toHaveTextContent(
      'Ile kosztuje konsultacja?',
    )
    expect(screen.getByText('Cena jest znana z góry.')).toBeInTheDocument()
  })

  it('tekst pomocniczy podstawia telefon i e-mail z ustawień', () => {
    render(<FaqBlock block={block} data={blockDataFixture} isFirst={false} headingId="f" />)
    expect(screen.getByText('500 600 700').tagName).toBe('B')
    expect(screen.getByText('biuro@example.pl').tagName).toBe('B')
  })

  it('dodaje dane strukturalne FAQPage', () => {
    const { container } = render(
      <FaqBlock block={block} data={blockDataFixture} isFirst={false} headingId="f" />,
    )
    const script = container.querySelector('script[type="application/ld+json"]')
    expect(JSON.parse(script?.innerHTML ?? '{}')).toMatchObject({ '@type': 'FAQPage' })
  })

  it('pusty blok nic nie renderuje', () => {
    const { container } = render(
      <FaqBlock
        block={{ ...block, groups: [] }}
        data={blockDataFixture}
        isFirst={false}
        headingId="f"
      />,
    )
    expect(container).toBeEmptyDOMElement()
  })
})

describe('buildFaqJsonLd', () => {
  it('pomija pytania bez odpowiedzi i zwraca null bez pytań', () => {
    expect(buildFaqJsonLd([{ question: 'A?', answer: '' }])).toBeNull()
    expect(buildFaqJsonLd([{ question: 'A?', answer: 'Tak.' }])).toMatchObject({
      mainEntity: [{ name: 'A?', acceptedAnswer: { text: 'Tak.' } }],
    })
  })
})
