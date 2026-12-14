import { parse } from 'node-html-parser'

import { autoReplySubject, inquiryAutoReplyEmail } from './inquiryAutoReply'
import { autoReplySample, longMessageSample, officeContactSample } from './sampleData'

function render(overrides: Partial<typeof autoReplySample> = {}) {
  const email = inquiryAutoReplyEmail({ ...autoReplySample, ...overrides })
  return { ...email, root: parse(email.html) }
}

describe('inquiryAutoReplyEmail', () => {
  it('temat w formie „Ty”, z nazwą kancelarii z ustawień', () => {
    expect(render().subject).toBe(
      'Otrzymałem Twoją wiadomość – Kancelaria Radcy Prawnego Jerzy Wyszyński',
    )
    expect(autoReplySubject({ officeName: '' })).toBe('Otrzymałem Twoją wiadomość')
  })

  it('wszystkie pola: podziękowanie, czas odpowiedzi, kopia wiadomości i dane kancelarii', () => {
    const { root, html } = render()
    expect(root.querySelector('h1')?.text).toBe('Dziękuję za wiadomość')
    expect(html).toContain(officeContactSample.replyTime)
    expect(root.querySelector('.email-message')?.innerHTML).toBe(
      'Otrzymałem nakaz zapłaty.<br>Czy mogę się odwołać?',
    )
    expect(html).toContain('Spory z firmami windykacyjnymi')
    expect(root.querySelector('a[href="tel:+48531455995"]')?.text).toBe('+48 531 455 995')
    expect(root.querySelector('a[href="mailto:j.wyszynski@rpjw.pl"]')).not.toBeNull()
    expect(root.querySelector('a[href="https://rpjw.pl"]')?.text).toBe('rpjw.pl')
    expect(html).toContain('ul. Marii Skłodowskiej-Curie 25/4, 40-058 Katowice')
  })

  it('bez telefonu kancelarii i bez tematu nie pokazuje pustych pozycji', () => {
    const { root, text } = render({
      topic: null,
      contact: { ...officeContactSample, phone: '' },
    })
    expect(root.querySelector('a[href^="tel:"]')).toBeNull()
    expect(text).not.toContain('Zadzwoń')
    expect(text).not.toContain('Temat sprawy')
  })

  it('pusty czas odpowiedzi w ustawieniach – zdanie jest pomijane', () => {
    const { html } = render({ contact: { ...officeContactSample, replyTime: null } })
    expect(html).not.toContain('Odpowiem w ciągu')
  })

  it('długa wiadomość: kopia z akapitami w HTML i w wersji tekstowej', () => {
    const { root, text } = render({ message: longMessageSample })
    expect(root.querySelector('.email-message')!.innerHTML.split('<br>')).toHaveLength(
      longMessageSample.split('\n').length,
    )
    expect(text).toContain(longMessageSample)
  })

  it('treść od nadawcy nie wstrzykuje HTML', () => {
    const { html } = render({ message: '<a href="https://spam.example">wygrana</a>' })
    expect(html).not.toContain('href="https://spam.example"')
  })

  it('wersja tekstowa', () => {
    const { text } = render()
    expect(text.startsWith('Dziękuję za wiadomość')).toBe(true)
    expect(text).toContain('Temat sprawy: Spory z firmami windykacyjnymi')
    expect(text).toContain('Telefon: +48 531 455 995')
    expect(text).toContain('Strona: rpjw.pl')
  })
})
