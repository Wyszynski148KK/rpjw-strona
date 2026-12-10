import { render, screen } from '@testing-library/react'

import { HeroBlock } from './HeroBlock'
import { blockDataFixture, heroBlockFixture } from '../../../../tests/fixtures/blockData'

import type { BlockOf } from '@/types/blocks'

const block = heroBlockFixture as BlockOf<'hero'>

describe('HeroBlock', () => {
  it('renderuje H1 z wyróżnieniem i CTA do rezerwacji', () => {
    render(<HeroBlock block={block} data={blockDataFixture} isFirst headingId="h" />)
    const heading = screen.getByRole('heading', { level: 1 })
    expect(heading).toHaveTextContent('Pomogę Ci w sprawach, zadbam o interesy')
    expect(heading.querySelector('em')).toHaveTextContent('zadbam o interesy')
    expect(screen.getByRole('link', { name: 'Umów spotkanie online' })).toHaveAttribute(
      'href',
      '/umow-spotkanie',
    )
  })

  it('telefon i e-mail pochodzą z ustawień kancelarii', () => {
    render(<HeroBlock block={block} data={blockDataFixture} isFirst headingId="h" />)
    expect(screen.getByRole('link', { name: '+48 500 600 700' })).toHaveAttribute(
      'href',
      'tel:+48500600700',
    )
    expect(screen.getByRole('link', { name: 'biuro@example.pl' })).toHaveAttribute(
      'href',
      'mailto:biuro@example.pl',
    )
    expect(screen.getByRole('button', { name: 'Kopiuj adres e-mail' })).toBeInTheDocument()
  })

  it('ukrywa telefon i e-mail, gdy wyłączone w panelu', () => {
    render(
      <HeroBlock
        block={{ ...block, showPhone: false, showEmail: false }}
        data={blockDataFixture}
        isFirst={false}
        headingId="h"
      />,
    )
    expect(screen.getByRole('heading', { level: 2 })).toBeInTheDocument()
    expect(screen.queryByRole('link', { name: /500 600 700/ })).not.toBeInTheDocument()
  })
})
