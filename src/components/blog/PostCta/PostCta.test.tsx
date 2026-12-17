import { render, screen } from '@testing-library/react'

import { PostCta } from './PostCta'

describe('PostCta', () => {
  it('pokazuje nagłówek, tekst, rezerwację i link do specjalizacji', () => {
    render(
      <PostCta
        heading="Chcesz sprawdzić swoją umowę kredytu?"
        text="Umów konsultację online lub w kancelarii."
        specialization={{ name: 'Spory z bankami', href: '/specjalizacje/spory-z-bankami' }}
      />,
    )
    expect(
      screen.getByRole('heading', { level: 2, name: 'Chcesz sprawdzić swoją umowę kredytu?' }),
    ).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Umów spotkanie' })).toHaveAttribute(
      'href',
      '/umow-spotkanie',
    )
    expect(screen.getByRole('link', { name: 'Spory z bankami' })).toHaveAttribute(
      'href',
      '/specjalizacje/spory-z-bankami',
    )
  })

  it('bez pól wpisu pokazuje domyślny nagłówek i tekst', () => {
    render(<PostCta />)
    expect(
      screen.getByRole('heading', { level: 2, name: 'Umów spotkanie w\u00A0tej sprawie' }),
    ).toBeInTheDocument()
    expect(screen.getByText(/Opowiedz o swojej sytuacji/)).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Umów spotkanie' })).toBeInTheDocument()
  })
})
