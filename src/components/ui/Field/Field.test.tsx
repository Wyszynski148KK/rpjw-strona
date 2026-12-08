import { render, screen } from '@testing-library/react'

import { Field, FieldError } from './Field'
import { joinIds } from './fieldContext'

describe('Field', () => {
  it('renderuje etykietę z gwiazdką dla pola wymaganego', () => {
    render(
      <Field label="Wiadomość" required id="k-msg">
        <textarea id="k-msg" />
      </Field>,
    )
    expect(screen.getByText(/Wiadomość/)).toHaveTextContent('Wiadomość *')
    expect(screen.getByLabelText(/Wiadomość/).tagName).toBe('TEXTAREA')
  })

  it('pokazuje komunikat błędu', () => {
    render(
      <Field label="Telefon" error="Numer powinien mieć 9 cyfr." id="k-tel">
        <input id="k-tel" />
      </Field>,
    )
    expect(screen.getByText('Numer powinien mieć 9 cyfr.')).toHaveAttribute('id', 'k-tel-error')
  })

  it('FieldError i joinIds', () => {
    render(<FieldError id="e">Zgoda jest wymagana.</FieldError>)
    expect(screen.getByText('Zgoda jest wymagana.')).toHaveAttribute('id', 'e')
    expect(joinIds('a', undefined, false, 'b')).toBe('a b')
    expect(joinIds()).toBeUndefined()
  })
})
