import { render, screen } from '@testing-library/react'

import { CtaBlock } from './CtaBlock'
import { blockDataFixture, internalLink } from '../../../../tests/fixtures/blockData'

import type { BlockOf } from '@/types/blocks'

const booking: BlockOf<'cta'> = {
  blockType: 'cta',
  variant: 'booking',
  eyebrow: 'Rezerwacja online',
  heading: 'Umów konsultację',
  text: 'Wybierz termin.',
  steps: [{ title: 'Rezerwacja terminu', text: 'Wybierz dogodny termin.' }],
  tiles: [{ icon: 'map-pin', title: 'W kancelarii', text: '{ulica}' }],
  buttons: [
    internalLink('Wybierz termin', 'umow-spotkanie'),
    { type: 'email', label: 'Napisz e-mail' },
    { type: 'phone', label: 'Wolę zadzwonić' },
  ],
}

describe('CtaBlock', () => {
  it('rezerwacja: kroki, kafelki z adresem i przyciski kontaktu', () => {
    render(<CtaBlock block={booking} data={blockDataFixture} isFirst={false} headingId="c" />)
    expect(
      screen.getByRole('heading', { level: 3, name: 'Rezerwacja terminu' }),
    ).toBeInTheDocument()
    expect(screen.getByText('ul. Testowa 1/2')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Wybierz termin' })).toHaveAttribute(
      'href',
      '/umow-spotkanie',
    )
    expect(screen.getByRole('link', { name: 'Napisz e-mail' })).toHaveAttribute(
      'href',
      'mailto:biuro@example.pl',
    )
    expect(screen.getByRole('link', { name: 'Wolę zadzwonić' })).toHaveAttribute(
      'href',
      'tel:+48500600700',
    )
  })

  it('ciemny baner: nagłówek H2 i przyciski', () => {
    const { container } = render(
      <CtaBlock
        block={{ ...booking, variant: 'dark', steps: [], tiles: [] }}
        data={blockDataFixture}
        isFirst={false}
        headingId="c"
      />,
    )
    expect(screen.getByRole('heading', { level: 2, name: 'Umów konsultację' })).toBeInTheDocument()
    expect(container.querySelector('section')).toHaveAttribute('data-tone', 'dark')
  })
})
