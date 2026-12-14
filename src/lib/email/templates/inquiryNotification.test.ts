import { parse } from 'node-html-parser'

import { inquiryNotificationEmail, replyMailtoHref } from './inquiryNotification'
import { longMessageSample, notificationSample } from './sampleData'

function render(overrides: Partial<typeof notificationSample> = {}) {
  const email = inquiryNotificationEmail({ ...notificationSample, ...overrides })
  return { ...email, root: parse(email.html) }
}

function labels(root: ReturnType<typeof parse>) {
  return root.querySelectorAll('.field-label').map((cell) => cell.text)
}

describe('inquiryNotificationEmail', () => {
  it('wszystkie pola: najważniejsze dane na górze, ewidencja na dole', () => {
    const { subject, root, html } = render()
    expect(subject).toBe('Nowe zapytanie ze strony: Spory z firmami windykacyjnymi')
    expect(labels(root)).toEqual([
      'Imię i nazwisko',
      'E-mail',
      'Telefon',
      'Temat sprawy',
      'Źródło',
      'Data zgody',
      'Treść zgody RODO',
    ])
    expect(html.indexOf('Treść wiadomości')).toBeLessThan(html.indexOf('Dane do ewidencji'))
    expect(root.querySelector('a[href="mailto:jan.kowalski@przyklad.pl"]')?.text).toBe(
      'jan.kowalski@przyklad.pl',
    )
    expect(root.querySelector('a[href="tel:+48600100200"]')?.text).toBe('600 100 200')
    expect(html).toContain('14 grudnia 2026')
  })

  it('przyciski: odpowiedź z tematem „Re: …” i link do panelu', () => {
    const { root } = render()
    const buttons = root.querySelectorAll('a.btn')
    expect(buttons.map((button) => button.text)).toEqual([
      'Odpowiedz klientowi',
      'Otwórz zapytanie w panelu',
    ])
    expect(buttons[0]!.getAttribute('href')).toBe(
      'mailto:jan.kowalski@przyklad.pl?subject=Re%3A%20Spory%20z%20firmami%20windykacyjnymi',
    )
    expect(buttons[1]!.getAttribute('href')).toBe(notificationSample.adminUrl)
  })

  it('brak telefonu i tematu (formularz ze strony głównej)', () => {
    const { root, subject, text } = render({
      phone: null,
      topic: null,
      sourceLabel: 'Strona główna',
    })
    expect(labels(root)).not.toContain('Telefon')
    expect(labels(root)).not.toContain('Temat sprawy')
    expect(root.querySelector('a[href^="tel:"]')).toBeNull()
    expect(subject).toBe('Nowe zapytanie ze strony: Strona główna')
    expect(text).not.toContain('Telefon:')
    expect(replyMailtoHref({ email: 'a@b.pl', topic: null })).toBe(
      'mailto:a@b.pl?subject=Re%3A%20Wiadomo%C5%9B%C4%87%20ze%20strony',
    )
  })

  it('długa wiadomość: akapity zachowane, długi adres może się zawinąć', () => {
    const { root, text } = render({ message: longMessageSample })
    const message = root.querySelector('.email-message')!
    expect(message.getAttribute('style')).toContain('white-space:pre-wrap')
    expect(message.getAttribute('style')).toContain('overflow-wrap:anywhere')
    expect(message.innerHTML.split('<br>')).toHaveLength(longMessageSample.split('\n').length)
    expect(message.innerHTML).not.toContain('\n')
    expect(text).toContain(longMessageSample)
  })

  it('treść od nadawcy nie wstrzykuje HTML', () => {
    const { html } = render({ name: '<b>Jan</b>', message: '<img src=x onerror=alert(1)>' })
    expect(html).toContain('&lt;b&gt;Jan&lt;/b&gt;')
    expect(html).not.toContain('<img')
  })

  it('tryb ciemny i układ na telefon', () => {
    const { html, root } = render()
    expect(root.querySelector('meta[name="color-scheme"]')?.getAttribute('content')).toBe(
      'light dark',
    )
    expect(html).toContain('@media (prefers-color-scheme: dark)')
    expect(html).toContain('@media only screen and (max-width: 600px)')
    expect(root.querySelector('.field-label')?.getAttribute('style')).toContain(
      'white-space:nowrap',
    )
  })

  it('wersja tekstowa zawiera dane, treść i linki', () => {
    const { text } = render()
    expect(text).toContain('E-mail: jan.kowalski@przyklad.pl')
    expect(text).toContain('Telefon: 600 100 200')
    expect(text).toContain('Otrzymałem nakaz zapłaty.\nCzy mogę się odwołać?')
    expect(text).toContain(`Otwórz zapytanie w panelu: ${notificationSample.adminUrl}`)
    expect(text.indexOf('Treść wiadomości')).toBeLessThan(text.indexOf('Dane do ewidencji'))
  })
})
