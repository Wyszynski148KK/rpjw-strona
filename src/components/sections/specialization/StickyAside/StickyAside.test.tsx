import { render, screen } from '@testing-library/react'

import { StickyAside } from './StickyAside'
import { layoutDataFixture } from '../../../../../tests/fixtures/layoutData'

describe('StickyAside', () => {
  it('CTA prowadzi do rezerwacji, a dane kontaktowe są z ustawień', () => {
    render(
      <StickyAside
        contact={layoutDataFixture.contact}
        bookingHref="/umow-spotkanie?temat=Rozwody"
      />,
    )
    expect(screen.getByRole('complementary', { name: 'Szybki kontakt' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Umów spotkanie' })).toHaveAttribute(
      'href',
      '/umow-spotkanie?temat=Rozwody',
    )
    expect(screen.getByRole('link', { name: 'Zadzwoń: 500 600 700' })).toHaveAttribute(
      'href',
      'tel:+48500600700',
    )
    expect(screen.getByText('Sekretariat czynny w godz. 9:00–13:00')).toBeInTheDocument()
  })
})
