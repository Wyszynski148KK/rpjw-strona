import { render, screen, within } from '@testing-library/react'

import { UiShowcase } from './UiShowcase'

describe('UiShowcase', () => {
  it('ma jeden nagłówek H1 i sekcje wszystkich grup', () => {
    render(<UiShowcase />)
    expect(screen.getAllByRole('heading', { level: 1 })).toHaveLength(1)
    for (const title of ['Typografia', 'Przyciski i linki', 'Sekcje', 'Treści', 'Ikony', 'Formularze', 'Okna modalne']) {
      expect(screen.getByRole('region', { name: title })).toBeInTheDocument()
    }
  })

  it('pokazuje stany błędów formularza', () => {
    render(<UiShowcase />)
    const forms = screen.getByRole('region', { name: 'Formularze' })
    expect(within(forms).getByRole('textbox', { name: /Imię i nazwisko/ })).toHaveAttribute('aria-invalid', 'true')
  })
})
