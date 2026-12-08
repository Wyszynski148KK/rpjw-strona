import { fireEvent, render, screen } from '@testing-library/react'

import { Button } from './Button'

describe('Button', () => {
  it('renderuje przycisk typu button z wariantem gold', () => {
    render(<Button>Umów spotkanie</Button>)
    const button = screen.getByRole('button', { name: 'Umów spotkanie' })
    expect(button).toHaveAttribute('type', 'button')
    expect(button.className).toContain('gold')
  })

  it('renderuje link wewnętrzny i zewnętrzny', () => {
    render(
      <>
        <Button href="/kontakt" variant="line">
          Kontakt
        </Button>
        <Button href="tel:+48531455995" variant="goldline" icon="phone">
          Zadzwoń
        </Button>
      </>,
    )
    expect(screen.getByRole('link', { name: 'Kontakt' })).toHaveAttribute('href', '/kontakt')
    const phone = screen.getByRole('link', { name: 'Zadzwoń' })
    expect(phone).toHaveAttribute('href', 'tel:+48531455995')
    expect(phone.querySelector('svg')).toHaveAttribute('aria-hidden', 'true')
  })

  it('stosuje rozmiar sm i block', () => {
    render(
      <Button size="sm" block variant="dark">
        Mały
      </Button>,
    )
    const button = screen.getByRole('button', { name: 'Mały' })
    expect(button.className).toContain('small')
    expect(button.className).toContain('block')
    expect(button.className).toContain('dark')
  })

  it('w stanie loading blokuje kliknięcie i pokazuje spinner', () => {
    const onClick = vi.fn()
    render(
      <Button loading loadingLabel="Wysyłanie…" onClick={onClick}>
        Wyślij wiadomość
      </Button>,
    )
    const button = screen.getByRole('button', { name: 'Wysyłanie…' })
    expect(button).toBeDisabled()
    expect(button).toHaveAttribute('aria-busy', 'true')
    fireEvent.click(button)
    expect(onClick).not.toHaveBeenCalled()
  })

  it('przekazuje type submit', () => {
    render(<Button type="submit">Wyślij</Button>)
    expect(screen.getByRole('button', { name: 'Wyślij' })).toHaveAttribute('type', 'submit')
  })
})
