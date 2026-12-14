import { render, screen } from '@testing-library/react'

import { ThankYouView } from './ThankYouView'

describe('ThankYouView', () => {
  it('treść z prototypu, link do bloga i telefon kancelarii', () => {
    render(<ThankYouView phone="+48 500 600 700" />)
    expect(
      screen.getByRole('heading', { level: 1, name: 'Dziękuję za wiadomość' }),
    ).toBeInTheDocument()
    expect(screen.getByText(/Wiadomość dotarła\./)).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Przejdź do bloga' })).toHaveAttribute('href', '/blog')
    expect(screen.getByRole('link', { name: 'Strona główna' })).toHaveAttribute('href', '/')
    expect(screen.getByText(/Potrzebujesz pomocy od razu\? Zadzwoń:/)).toBeInTheDocument()
  })
})
