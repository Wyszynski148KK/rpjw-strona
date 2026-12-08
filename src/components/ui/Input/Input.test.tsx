import { render, screen } from '@testing-library/react'

import { Field } from '@/components/ui/Field'

import { Input } from './Input'

describe('Input', () => {
  it('łączy etykietę z polem przez Field', () => {
    render(
      <Field label="Imię i nazwisko" required>
        <Input name="name" autoComplete="name" />
      </Field>,
    )
    const input = screen.getByLabelText(/Imię i nazwisko/)
    expect(input).toBeRequired()
    expect(input).not.toHaveAttribute('aria-invalid')
  })

  it('w stanie błędu ma aria-invalid, klasę i opis błędu', () => {
    render(
      <Field label="E-mail" id="k-mail" error="Podaj poprawny adres, np. jan@przyklad.pl." hint="Odpowiem na ten adres.">
        <Input type="email" />
      </Field>,
    )
    const input = screen.getByLabelText('E-mail')
    expect(input).toHaveAttribute('aria-invalid', 'true')
    expect(input).toHaveAttribute('aria-describedby', 'k-mail-hint k-mail-error')
    expect(input.className).toContain('invalid')
    expect(input).toHaveAccessibleDescription('Odpowiem na ten adres. Podaj poprawny adres, np. jan@przyklad.pl.')
  })

  it('działa samodzielnie z jawnym invalid', () => {
    render(<Input aria-label="Szukaj" invalid />)
    expect(screen.getByRole('textbox', { name: 'Szukaj' })).toHaveAttribute('aria-invalid', 'true')
  })
})
