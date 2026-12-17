import { render, screen, within } from '@testing-library/react'

import { ConsultationPlansBlock } from './ConsultationPlansBlock'
import { blockDataFixture, internalLink } from '../../../../tests/fixtures/blockData'
import { paragraph, richText } from '../../../payload/seed/lexical'

import type { BlockOf } from '@/types/blocks'

const block: BlockOf<'consultationPlans'> = {
  blockType: 'consultationPlans',
  plans: [
    {
      name: 'Porada prawna',
      price: '355 zł brutto',
      priceNote: '288,62 zł netto · spotkanie do 1 godziny',
      includes: [{ text: 'Sprawdzam terminy i przedawnienie.' }],
      whenToChoose: [{ text: 'Przyszło wezwanie do zapłaty.' }],
      notes: [
        {
          tone: 'warning',
          text: richText(paragraph({ text: 'Zły wybór', bold: true }, ', gdy biegnie termin.')),
        },
      ],
      button: internalLink('Umów poradę', 'umow-spotkanie'),
    },
    {
      name: 'Porada prawna premium',
      badge: 'Konsultacja wliczona w wynagrodzenie',
      featured: true,
      price: '615 zł brutto',
      button: { type: 'none' },
    },
  ],
  commonNote: 'Oba warianty: online.',
}

describe('ConsultationPlansBlock', () => {
  it('pokazuje warianty z ceną, zakresem i warunkami w HTML', () => {
    render(
      <ConsultationPlansBlock
        block={block}
        data={blockDataFixture}
        isFirst={false}
        headingId="blok-1"
      />,
    )
    const plans = screen.getAllByRole('article')
    expect(plans).toHaveLength(2)
    expect(within(plans[0]).getByRole('heading', { level: 2 })).toHaveTextContent('Porada prawna')
    expect(within(plans[0]).getByText('355 zł brutto')).toBeInTheDocument()
    expect(within(plans[0]).getByText('Co obejmuje')).toBeInTheDocument()
    expect(within(plans[0]).getByText('Sprawdzam terminy i przedawnienie.')).toBeInTheDocument()
    expect(within(plans[0]).getByText('Zły wybór').tagName).toBe('STRONG')
    expect(within(plans[0]).getByRole('link')).toHaveAttribute('href', '/umow-spotkanie')
    expect(within(plans[1]).getByText('Konsultacja wliczona w wynagrodzenie')).toBeInTheDocument()
    expect(within(plans[1]).queryByRole('link')).toBeNull()
    expect(screen.getByText('Oba warianty: online.')).toBeInTheDocument()
  })
})
