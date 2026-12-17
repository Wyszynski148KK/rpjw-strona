import { buildBookingNotes, getBookingHref, parseBookingTopic } from './bookingLink'

describe('bookingLink', () => {
  it('buduje link do rezerwacji z tematem sprawy', () => {
    expect(getBookingHref('Kredyty frankowe')).toBe('/umow-spotkanie?temat=Kredyty%20frankowe')
    expect(getBookingHref()).toBe('/umow-spotkanie')
    expect(getBookingHref('   ')).toBe('/umow-spotkanie')
  })

  it('czyści temat z adresu: znaki sterujące, nadmiar spacji, długość', () => {
    expect(parseBookingTopic('  Spory\n z   bankami ')).toBe('Spory z bankami')
    expect(parseBookingTopic(['Rozwody', 'Spadki'])).toBe('Rozwody')
    expect(parseBookingTopic('x'.repeat(300))).toHaveLength(120)
    expect(parseBookingTopic(undefined)).toBeNull()
  })

  it('przygotowuje treść pola „Krótki opis sprawy”', () => {
    expect(buildBookingNotes('Kredyty frankowe')).toBe('Sprawa: kredyty frankowe')
    expect(buildBookingNotes('Wpisy KRD, BIG, InfoMonitor')).toBe(
      'Sprawa: wpisy KRD, BIG, InfoMonitor',
    )
    expect(buildBookingNotes(null)).toBeNull()
  })
})
