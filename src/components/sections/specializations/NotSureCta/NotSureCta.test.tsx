import { render, screen } from '@testing-library/react'

import { NotSureCta } from './NotSureCta'

describe('NotSureCta', () => {
  it('CTA do rezerwacji i telefon z ustawień', () => {
    render(<NotSureCta phone="+48 500 600 700" />)
    expect(screen.getByRole('link', { name: 'Umów spotkanie' })).toHaveAttribute(
      'href',
      '/umow-spotkanie',
    )
    expect(screen.getByRole('link', { name: 'Zadzwoń: 500 600 700' })).toHaveAttribute(
      'href',
      'tel:+48500600700',
    )
  })
})
