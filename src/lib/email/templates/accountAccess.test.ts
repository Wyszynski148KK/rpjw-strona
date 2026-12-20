import { passwordResetEmail, userInvitationEmail } from './accountAccess'

const data = {
  name: 'Anna <b>Nowak</b>',
  resetUrl: 'https://rpjw.pl/admin/reset/token123',
  siteHost: 'rpjw.pl',
  validHours: 1,
}

describe('e-maile z dostępem do panelu', () => {
  it('reset hasła zawiera link w HTML i w wersji tekstowej', () => {
    const { subject, html, text } = passwordResetEmail(data)
    expect(subject).toBe('Reset hasła do panelu rpjw.pl')
    expect(html).toContain('href="https://rpjw.pl/admin/reset/token123"')
    expect(text).toContain('Ustaw nowe hasło: https://rpjw.pl/admin/reset/token123')
    expect(text).toContain('Link jest ważny przez godzinę.')
  })

  it('zaproszenie ma własną treść i czas ważności', () => {
    const { subject, text } = userInvitationEmail({ ...data, validHours: 72 })
    expect(subject).toBe('Zaproszenie do panelu rpjw.pl')
    expect(text).toContain('Utworzono dla Ciebie konto')
    expect(text).toContain('72 godz.')
  })

  it('zabezpiecza imię przed wstrzyknięciem HTML', () => {
    expect(passwordResetEmail(data).html).not.toContain('<b>Nowak</b>')
  })
})
