import { render, screen, within } from '@testing-library/react'

import { list, paragraph, paragraphs, richText } from '@/payload/seed/lexical'

import { PaymentInfo } from './PaymentInfo'
import { blockDataFixture } from '../../../../../tests/fixtures/blockData'

import type { BlockOf } from '@/types/blocks'

const block: BlockOf<'text'> = {
  blockType: 'text',
  variant: 'plain',
  background: 'dark',
  eyebrow: 'Płatności',
  heading: 'Jak wygląda płatność',
  content: richText(
    paragraph('Płacisz przy rezerwacji.'),
    list('bullet', [['BLIK'], ['Przelewy24']]),
    list('number', [
      [{ text: 'Wybierasz termin', bold: true }, 'linebreak', 'Online lub w kancelarii.'],
      [
        { text: 'Dostajesz fakturę', bold: true },
        'linebreak',
        'Zgodnie z ',
        { text: 'regulaminem', href: '/regulamin' },
        '.',
      ],
    ]),
  ),
  button: { type: 'none' },
}

describe('PaymentInfo', () => {
  it('lista punktowana to metody płatności, a numerowana to kroki', () => {
    render(<PaymentInfo block={block} data={blockDataFixture} isFirst={false} headingId="p" />)
    expect(
      screen.getByRole('heading', { level: 2, name: 'Jak wygląda płatność' }),
    ).toBeInTheDocument()
    expect(screen.getByText('Płacisz przy rezerwacji.')).toBeInTheDocument()
    expect(screen.getByText('BLIK')).toBeInTheDocument()
    const steps = screen.getAllByRole('list')[1]
    expect(within(steps).getAllByRole('listitem')).toHaveLength(2)
    expect(within(steps).getByText('Wybierasz termin').tagName).toBe('STRONG')
    expect(within(steps).getByRole('link', { name: 'regulaminem' })).toHaveAttribute(
      'href',
      '/regulamin',
    )
  })

  it('bez list wraca do zwykłego bloku tekstu', () => {
    render(
      <PaymentInfo
        block={{ ...block, content: paragraphs('Sam tekst.') }}
        data={blockDataFixture}
        isFirst={false}
        headingId="p"
      />,
    )
    expect(screen.getByText('Sam tekst.')).toBeInTheDocument()
    expect(screen.queryByText('BLIK')).not.toBeInTheDocument()
  })
})
