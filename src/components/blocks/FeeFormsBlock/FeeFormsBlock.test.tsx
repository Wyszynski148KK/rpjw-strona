import { render, screen, within } from '@testing-library/react'

import { FeeFormsBlock } from './FeeFormsBlock'
import { blockDataFixture } from '../../../../tests/fixtures/blockData'

import type { BlockOf } from '@/types/blocks'

describe('FeeFormsBlock', () => {
  it('karty z etykietą, adresatem, ceną i linkiem do kotwicy', () => {
    const block: BlockOf<'feeForms'> = {
      blockType: 'feeForms',
      eyebrow: 'Formy wynagrodzenia',
      heading: 'Wybierz sposób rozliczenia',
      items: [
        {
          icon: 'price-tag',
          badge: 'Najczęściej wybierane',
          title: 'Ryczałt',
          text: 'Stała kwota.',
          audience: 'Dla kogo: dla większości spraw.',
          price: 'od 110,70 zł brutto za instancję',
          priceNote: '90 zł netto.',
          link: { type: 'external', label: 'Stawki ryczałtowe →', url: '/oferta#ryczalt' },
        },
      ],
    }
    render(
      <FeeFormsBlock block={block} data={blockDataFixture} isFirst={false} headingId="blok-3" />,
    )
    expect(screen.getByRole('heading', { level: 2 })).toHaveTextContent(
      'Wybierz sposób rozliczenia',
    )
    const card = screen.getByRole('article')
    expect(within(card).getByRole('heading', { level: 3 })).toHaveTextContent('Ryczałt')
    expect(within(card).getByText('Najczęściej wybierane')).toBeInTheDocument()
    expect(within(card).getByText('Dla kogo: dla większości spraw.')).toBeInTheDocument()
    expect(within(card).getByText('od 110,70 zł brutto za instancję')).toBeInTheDocument()
    expect(within(card).getByRole('link')).toHaveAttribute('href', '/oferta#ryczalt')
  })
})
