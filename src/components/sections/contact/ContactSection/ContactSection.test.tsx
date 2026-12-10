import { render, screen } from '@testing-library/react'

import { ContactSection } from './ContactSection'
import { blockDataFixture } from '../../../../../tests/fixtures/blockData'

vi.mock('@/components/forms/QuickContactForm/submitQuickContact', () => ({
  submitQuickContact: vi.fn(),
}))

describe('ContactSection', () => {
  it('dane kancelarii pochodzą z ustawień, a formularz ma pola z projektu', () => {
    render(<ContactSection site={blockDataFixture.site} />)
    expect(
      screen.getByRole('heading', { level: 2, name: 'Porozmawiajmy o Twojej sprawie' }),
    ).toBeInTheDocument()
    expect(screen.getAllByText(/ul\. Testowa 1\/2, 40-001 Katowice/).length).toBeGreaterThan(0)
    expect(screen.getByRole('link', { name: '+48 500 600 700' })).toHaveAttribute(
      'href',
      'tel:+48500600700',
    )
    expect(screen.getByRole('link', { name: 'biuro@example.pl' })).toHaveAttribute(
      'href',
      'mailto:biuro@example.pl',
    )
    expect(screen.getByRole('heading', { level: 3, name: 'Napisz wiadomość' })).toBeInTheDocument()
    expect(screen.getByLabelText('Krótko o sprawie')).toBeInTheDocument()
  })
})
