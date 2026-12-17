import { render, screen } from '@testing-library/react'

import { BookingInfo } from './BookingInfo'

describe('BookingInfo', () => {
  it('pokazuje ramkę „Czego się spodziewać?” bez zdania o adresie w mailu', () => {
    render(<BookingInfo />)
    expect(screen.getByText('Czego się spodziewać?')).toBeInTheDocument()
    expect(screen.getByText(/Konsultacja trwa ok\. 60 minut\./)).toBeInTheDocument()
    expect(screen.getByText(/możesz przesłać skany po rezerwacji\.$/)).toBeInTheDocument()
    expect(screen.queryByText(/adres podam w mailu/)).not.toBeInTheDocument()
  })
})
