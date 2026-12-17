import { render, screen } from '@testing-library/react'

import { TextBlock } from './TextBlock'
import { blockDataFixture, internalLink } from '../../../../tests/fixtures/blockData'

import type { BlockOf } from '@/types/blocks'

const content = {
  root: {
    type: 'root',
    direction: 'ltr' as const,
    format: '' as const,
    indent: 0,
    version: 1,
    children: [
      {
        type: 'paragraph',
        version: 1,
        children: [{ type: 'text', text: 'Nazywam się Jerzy.', version: 1 }],
      },
    ],
  },
}

const block: BlockOf<'text'> = {
  blockType: 'text',
  variant: 'withImage',
  background: 'dark',
  eyebrow: 'O mnie',
  heading: 'Rzeczowo i spokojnie',
  content,
  button: internalLink('Poznaj mnie', 'o-mnie'),
}

describe('TextBlock', () => {
  it('sekcja O mnie: nagłówek, treść i przycisk', () => {
    render(<TextBlock block={block} data={blockDataFixture} isFirst={false} headingId="blok-5" />)
    expect(
      screen.getByRole('heading', { level: 2, name: 'Rzeczowo i\u00A0spokojnie' }),
    ).toBeInTheDocument()
    expect(screen.getByText('Nazywam się Jerzy.')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Poznaj mnie' })).toHaveAttribute('href', '/o-mnie')
  })

  it('jasne tło ustawia jasny ton sekcji', () => {
    const { container } = render(
      <TextBlock
        block={{ ...block, variant: 'plain', background: 'white' }}
        data={blockDataFixture}
        isFirst={false}
        headingId="x"
      />,
    )
    expect(container.querySelector('section')).toHaveAttribute('data-tone', 'light')
  })
})
