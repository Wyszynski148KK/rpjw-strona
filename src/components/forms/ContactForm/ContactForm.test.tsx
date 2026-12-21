import { act, fireEvent, render, screen, waitFor } from '@testing-library/react'

import { ContactForm } from './ContactForm'
import { messageHintText } from './MessageHint'
import { contactFailureMessages } from './useContactSubmission'

import type { ContactResult } from '@/lib/validation/contact'

const push = vi.hoisted(() => vi.fn())

vi.mock('next/navigation', () => ({ useRouter: () => ({ push }) }))
vi.mock('@/app/(frontend)/kontakt/actions', () => ({ submitContactForm: vi.fn() }))

const topics = ['Spory z bankami', 'Umowy', 'Inna sprawa']

function change(label: string | RegExp, value: string) {
  fireEvent.change(screen.getByLabelText(label), { target: { value } })
}

function fillFull() {
  change(/^Imię i nazwisko/, 'Jan Kowalski')
  change(/^Telefon/, '600 100 200')
  change(/^E-mail/, 'jan@przyklad.pl')
  change(/^Temat sprawy/, 'Umowy')
  change(/^Wiadomość/, 'Proszę o analizę umowy najmu lokalu.')
  fireEvent.click(screen.getByRole('checkbox'))
}

function fillShort() {
  change('Imię i nazwisko', 'Jan Kowalski')
  change('E-mail', 'jan@przyklad.pl')
  change('Krótko o sprawie', 'Nakaz zapłaty')
  fireEvent.click(screen.getByRole('checkbox'))
}

function sendButton() {
  return screen.getByRole('button', { name: 'Wyślij wiadomość' })
}

beforeEach(() => push.mockReset())

describe('ContactForm – wariant pełny', () => {
  it('pusty formularz pokazuje komunikaty z prototypu i alert, bez wysyłki', async () => {
    const submit = vi.fn()
    render(<ContactForm variant="full" topics={topics} submit={submit} />)
    fireEvent.click(sendButton())
    expect(
      await screen.findByText('Popraw zaznaczone pola, aby wysłać wiadomość.'),
    ).toBeInTheDocument()
    for (const message of [
      'Podaj imię i nazwisko.',
      'Podaj poprawny adres, np. jan@przyklad.pl.',
      'Wybierz temat – jeśli nie pasuje żaden, wybierz „Inna sprawa”.',
      'Wiadomość powinna mieć co najmniej 20 znaków.',
      'Zgoda jest wymagana, abym mógł odpowiedzieć.',
    ]) {
      expect(screen.getByText(message)).toBeInTheDocument()
    }
    expect(screen.getByLabelText(/^Imię i nazwisko/)).toHaveAttribute('aria-invalid', 'true')
    expect(submit).not.toHaveBeenCalled()
  })

  it('ma pola z prototypu, listę tematów i informację o danych sprawy', () => {
    render(<ContactForm variant="full" topics={topics} submit={vi.fn()} />)
    expect(screen.getByRole('heading', { level: 2, name: 'Napisz wiadomość' })).toBeInTheDocument()
    expect(screen.getByLabelText('Telefon')).toHaveAttribute('placeholder', 'np. 600 100 200')
    const select = screen.getByLabelText(/^Temat sprawy/)
    expect(
      Array.from(select.querySelectorAll('option')).map((option) => option.textContent),
    ).toEqual(['Wybierz z listy…', ...topics])
    const hint = screen.getByText(messageHintText)
    expect(screen.getByLabelText(/^Wiadomość/)).toHaveAttribute(
      'aria-describedby',
      expect.stringContaining(hint.id),
    )
    expect(screen.getByRole('link', { name: 'polityką prywatności' })).toHaveAttribute(
      'href',
      '/polityka-prywatnosci',
    )
    expect(screen.getByText('* pola wymagane')).toBeInTheDocument()
    expect(screen.queryByText(/Cloudflare Turnstile/)).not.toBeInTheDocument()
  })

  it('telefon musi mieć 9 cyfr', async () => {
    render(<ContactForm variant="full" topics={topics} submit={vi.fn()} />)
    fillFull()
    change(/^Telefon/, '600 100')
    fireEvent.click(sendButton())
    expect(await screen.findByText('Numer powinien mieć 9 cyfr.')).toBeInTheDocument()
  })

  it('po wysłaniu przekierowuje na /dziekujemy', async () => {
    const submit = vi.fn(async (): Promise<ContactResult> => ({ status: 'success' }))
    render(<ContactForm variant="full" topics={topics} submit={submit} />)
    fillFull()
    fireEvent.click(sendButton())
    await waitFor(() => expect(push).toHaveBeenCalledWith('/dziekujemy'))
    expect(submit).toHaveBeenCalledWith(
      expect.objectContaining({
        variant: 'full',
        website: '',
        elapsedMs: expect.any(Number),
        values: expect.objectContaining({ topic: 'Umowy', phone: '600 100 200', consent: true }),
      }),
    )
  })
})

describe('ContactForm – wariant krótki', () => {
  it('pokazuje komunikaty ze strony głównej', async () => {
    render(<ContactForm variant="short" submit={vi.fn()} />)
    expect(screen.getByRole('heading', { level: 3, name: 'Napisz wiadomość' })).toBeInTheDocument()
    fireEvent.click(sendButton())
    expect(await screen.findByText('Podaj imię i nazwisko.')).toBeInTheDocument()
    expect(
      screen.getByText('Podaj poprawny adres e-mail, np. jan@przyklad.pl.'),
    ).toBeInTheDocument()
    expect(screen.getByText('Napisz kilka słów o sprawie.')).toBeInTheDocument()
    expect(screen.getByText('Zaznacz zgodę, abym mógł odpowiedzieć.')).toBeInTheDocument()
    expect(screen.queryByLabelText(/^Telefon/)).not.toBeInTheDocument()
  })

  it('błędy z serwera trafiają do pól, a limit zapytań pokazuje alert', async () => {
    const submit = vi
      .fn<() => Promise<ContactResult>>()
      .mockResolvedValueOnce({
        status: 'invalid',
        fieldErrors: { email: 'Podaj poprawny adres e-mail, np. jan@przyklad.pl.' },
      })
      .mockResolvedValueOnce({ status: 'rateLimited' })
    render(<ContactForm variant="short" submit={submit} />)
    fillShort()
    fireEvent.click(sendButton())
    expect(
      await screen.findByText('Podaj poprawny adres e-mail, np. jan@przyklad.pl.'),
    ).toBeInTheDocument()
    change('E-mail', 'jan@przyklad.pl')
    fireEvent.click(sendButton())
    await waitFor(() =>
      expect(screen.getByRole('alert')).toHaveTextContent(contactFailureMessages.rateLimited),
    )
    expect(push).not.toHaveBeenCalled()
  })

  it('wypełnione pole-pułapka jest wysyłane do serwera', async () => {
    const submit = vi.fn(async (): Promise<ContactResult> => ({ status: 'success' }))
    const { container } = render(<ContactForm variant="short" submit={submit} />)
    fillShort()
    fireEvent.change(container.querySelector('input[name="website"]')!, {
      target: { value: 'spam' },
    })
    fireEvent.click(sendButton())
    await waitFor(() =>
      expect(submit).toHaveBeenCalledWith(expect.objectContaining({ website: 'spam' })),
    )
  })
})

describe('ContactForm – Turnstile', () => {
  afterEach(() => {
    delete window.turnstile
  })

  it('z kluczem renderuje widżet i wysyła jego token', async () => {
    const render$ = vi.fn((_: HTMLElement, options: { callback: (token: string) => void }) => {
      options.callback('token-testowy')
      return 'widget-1'
    })
    window.turnstile = { render: render$, reset: vi.fn(), remove: vi.fn() }
    const submit = vi.fn(async (): Promise<ContactResult> => ({ status: 'success' }))
    render(
      <ContactForm
        variant="full"
        topics={topics}
        turnstileSiteKey="1x00000000000000000000AA"
        submit={submit}
      />,
    )
    await waitFor(() => expect(render$).toHaveBeenCalled())
    expect(render$.mock.calls[0]![1]).toMatchObject({
      sitekey: '1x00000000000000000000AA',
      language: 'pl',
    })
    expect(screen.getByText(/Ochrona przed spamem: Cloudflare Turnstile/)).toBeInTheDocument()
    fillFull()
    fireEvent.click(sendButton())
    await waitFor(() =>
      expect(submit).toHaveBeenCalledWith(
        expect.objectContaining({ turnstileToken: 'token-testowy' }),
      ),
    )
  })

  it('wczytuje widżet, gdy formularz zbliża się do ekranu', async () => {
    const observed: Element[] = []
    let notify: (entries: { isIntersecting: boolean }[]) => void = () => undefined
    vi.stubGlobal(
      'IntersectionObserver',
      class {
        constructor(callback: typeof notify) {
          notify = callback
        }
        observe = (element: Element) => observed.push(element)
        disconnect = () => undefined
      },
    )
    const renderWidget = vi.fn(() => 'widget-1')
    window.turnstile = { render: renderWidget, reset: vi.fn(), remove: vi.fn() }
    render(<ContactForm variant="short" turnstileSiteKey="klucz" />)
    expect(observed).toEqual([screen.getByRole('form')])
    expect(renderWidget).not.toHaveBeenCalled()
    act(() => notify([{ isIntersecting: true }]))
    await waitFor(() => expect(renderWidget).toHaveBeenCalled())
    vi.unstubAllGlobals()
  })

  it('po nieudanej weryfikacji resetuje widżet i pokazuje alert', async () => {
    const reset = vi.fn()
    const renderWidget = vi.fn((_: HTMLElement, options: { callback: (token: string) => void }) => {
      options.callback('token')
      return 'widget-1'
    })
    window.turnstile = { render: renderWidget, reset, remove: vi.fn() }
    const submit = vi.fn(async (): Promise<ContactResult> => ({ status: 'verificationFailed' }))
    render(<ContactForm variant="short" turnstileSiteKey="klucz" submit={submit} />)
    await waitFor(() => expect(renderWidget).toHaveBeenCalled())
    fillShort()
    fireEvent.click(sendButton())
    await waitFor(() => expect(reset).toHaveBeenCalledWith('widget-1'))
    expect(screen.getByRole('alert')).toHaveTextContent(contactFailureMessages.verificationFailed)
  })
})
