import { fireEvent, render, screen, waitFor } from '@testing-library/react'

import { QuickContactForm, quickContactErrorMessage } from './QuickContactForm'

import type { QuickContactResult } from './submitQuickContact'

vi.mock('./submitQuickContact', () => ({ submitQuickContact: vi.fn() }))

function fill() {
  fireEvent.change(screen.getByLabelText('Imię i nazwisko'), { target: { value: 'Jan Kowalski' } })
  fireEvent.change(screen.getByLabelText('E-mail'), { target: { value: 'jan@przyklad.pl' } })
  fireEvent.change(screen.getByLabelText('Krótko o sprawie'), {
    target: { value: 'Nakaz zapłaty' },
  })
  fireEvent.click(screen.getByRole('checkbox'))
}

describe('QuickContactForm', () => {
  it('pokazuje komunikaty walidacji z projektu i nie wysyła', async () => {
    const submit = vi.fn()
    render(<QuickContactForm submit={submit} />)
    fireEvent.click(screen.getByRole('button', { name: 'Wyślij wiadomość' }))
    expect(await screen.findByText('Podaj imię i nazwisko.')).toBeInTheDocument()
    expect(
      screen.getByText('Podaj poprawny adres e-mail, np. jan@przyklad.pl.'),
    ).toBeInTheDocument()
    expect(screen.getByText('Napisz kilka słów o sprawie.')).toBeInTheDocument()
    expect(screen.getByText('Zaznacz zgodę, abym mógł odpowiedzieć.')).toBeInTheDocument()
    expect(screen.getByLabelText('Imię i nazwisko')).toHaveAttribute('aria-invalid', 'true')
    expect(submit).not.toHaveBeenCalled()
  })

  it('po wysłaniu pokazuje podziękowanie', async () => {
    const submit = vi.fn(async (): Promise<QuickContactResult> => ({ status: 'success' }))
    render(<QuickContactForm submit={submit} />)
    fill()
    fireEvent.click(screen.getByRole('button', { name: 'Wyślij wiadomość' }))
    expect(
      await screen.findByRole('heading', { name: 'Dziękuję za wiadomość' }),
    ).toBeInTheDocument()
    expect(submit).toHaveBeenCalledWith(
      expect.objectContaining({ name: 'Jan Kowalski', email: 'jan@przyklad.pl', consent: true }),
    )
  })

  it('błędy z serwera trafiają do pól, a awaria pokazuje alert', async () => {
    const submit = vi
      .fn<() => Promise<QuickContactResult>>()
      .mockResolvedValueOnce({
        status: 'invalid',
        fieldErrors: { email: 'Podaj poprawny adres e-mail, np. jan@przyklad.pl.' },
      })
      .mockResolvedValueOnce({ status: 'error' })
    render(<QuickContactForm submit={submit} />)
    fill()
    fireEvent.click(screen.getByRole('button', { name: 'Wyślij wiadomość' }))
    expect(
      await screen.findByText('Podaj poprawny adres e-mail, np. jan@przyklad.pl.'),
    ).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: 'Wyślij wiadomość' }))
    await waitFor(() =>
      expect(screen.getByRole('alert')).toHaveTextContent(quickContactErrorMessage),
    )
  })

  it('link do polityki prywatności w zgodzie', () => {
    render(<QuickContactForm submit={vi.fn()} />)
    expect(screen.getByRole('link', { name: 'Polityka prywatności' })).toHaveAttribute(
      'href',
      '/polityka-prywatnosci',
    )
  })
})
