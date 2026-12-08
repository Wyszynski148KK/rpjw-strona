import { fireEvent, render, screen } from '@testing-library/react'

import { Checkbox } from './Checkbox'

describe('Checkbox', () => {
  it('przełącza się po kliknięciu w etykietę', () => {
    render(<Checkbox label="Wyrażam zgodę na przetwarzanie danych" name="rodo" />)
    const checkbox = screen.getByRole('checkbox', { name: 'Wyrażam zgodę na przetwarzanie danych' })
    fireEvent.click(screen.getByText('Wyrażam zgodę na przetwarzanie danych'))
    expect(checkbox).toBeChecked()
  })

  it('w stanie błędu opisuje pole komunikatem', () => {
    render(<Checkbox label="Zgoda" error="Zgoda jest wymagana, abym mógł odpowiedzieć." />)
    const checkbox = screen.getByRole('checkbox', { name: 'Zgoda' })
    expect(checkbox).toHaveAttribute('aria-invalid', 'true')
    expect(checkbox).toHaveAccessibleDescription('Zgoda jest wymagana, abym mógł odpowiedzieć.')
  })
})
