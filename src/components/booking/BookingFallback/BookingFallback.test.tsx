import { render, screen } from '@testing-library/react'

import { BookingFallback } from './BookingFallback'

describe('BookingFallback', () => {
  it('prowadzi do Cal.com i do telefonu z ustawień', () => {
    render(<BookingFallback bookingUrl="https://cal.com/kancelaria" phone="+48 531 455 995" />)
    expect(screen.getByRole('link', { name: 'Zarezerwuj termin w Cal.com' })).toHaveAttribute(
      'href',
      'https://cal.com/kancelaria',
    )
    expect(screen.getByRole('link', { name: 'Zadzwoń: +48 531 455 995' })).toHaveAttribute(
      'href',
      'tel:+48531455995',
    )
  })

  it('bez telefonu pokazuje tylko link do Cal.com', () => {
    render(<BookingFallback bookingUrl="https://cal.com/kancelaria" phone="" />)
    expect(screen.getAllByRole('link')).toHaveLength(1)
  })
})
