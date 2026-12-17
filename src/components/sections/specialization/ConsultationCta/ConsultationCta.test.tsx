import { render, screen } from '@testing-library/react'

import { ConsultationCta } from './ConsultationCta'

describe('ConsultationCta', () => {
  it('„Umów spotkanie w tej sprawie” prowadzi do rezerwacji', () => {
    render(<ConsultationCta phone="+48 500 600 700" bookingHref="/umow-spotkanie?temat=Rozwody" />)
    expect(
      screen.getByRole('heading', { level: 2, name: 'Umów spotkanie w tej sprawie' }),
    ).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Umów spotkanie' })).toHaveAttribute(
      'href',
      '/umow-spotkanie?temat=Rozwody',
    )
    expect(screen.getByRole('link', { name: 'Zadzwoń: 500 600 700' })).toHaveAttribute(
      'href',
      'tel:+48500600700',
    )
  })
})
