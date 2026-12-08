import { formatPhone, toMailtoHref, toTelHref } from './contact'

describe('contact', () => {
  it('buduje href tel z numerem kierunkowym', () => {
    expect(toTelHref('531 455 995')).toBe('tel:+48531455995')
    expect(toTelHref('+48 531 455 995')).toBe('tel:+48531455995')
    expect(toTelHref('0048 531 455 995')).toBe('tel:+48531455995')
  })

  it('formatuje numer z i bez +48', () => {
    expect(formatPhone('+48531455995')).toBe('531 455 995')
    expect(formatPhone('531455995', { withCountryCode: true })).toBe('+48 531 455 995')
    expect(formatPhone('12 34')).toBe('12 34')
  })

  it('buduje mailto z tematem', () => {
    expect(toMailtoHref('j.wyszynski@rpjw.pl')).toBe('mailto:j.wyszynski@rpjw.pl')
    expect(toMailtoHref('a@b.pl', 'Zapytanie ze strony rpjw.pl')).toBe(
      'mailto:a@b.pl?subject=Zapytanie%20ze%20strony%20rpjw.pl',
    )
  })
})
