import { render, screen } from '@testing-library/react'

import { BookingSection } from './BookingSection'

vi.mock('@calcom/embed-react', () => ({
  default: () => null,
  getCalApi: () => new Promise(() => {}),
}))

describe('BookingSection', () => {
  it('renderuje ramkę informacji i kontener embedu pod kotwicą #kalendarz', () => {
    const { container } = render(
      <BookingSection
        calLink="kancelaria"
        bookingUrl="https://cal.com/kancelaria"
        phone="+48 531 455 995"
        notes={null}
      />,
    )
    expect(container.querySelector('section#kalendarz')).not.toBeNull()
    expect(screen.getByText('Czego się spodziewać?')).toBeInTheDocument()
    expect(screen.getByTestId('cal-embed')).toHaveAttribute('aria-busy', 'true')
    expect(screen.getByRole('status')).toHaveTextContent('Wczytywanie kalendarza rezerwacji…')
  })
})
