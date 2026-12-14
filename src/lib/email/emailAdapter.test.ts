import { buildEmailAdapter, defaultMailFromName, getSmtpSettings } from './emailAdapter'

describe('getSmtpSettings', () => {
  it('bez SMTP_HOST lub MAIL_FROM e-maile nie są konfigurowane', () => {
    expect(getSmtpSettings({})).toBeNull()
    expect(getSmtpSettings({ SMTP_HOST: 'localhost' })).toBeNull()
    expect(buildEmailAdapter({})).toBeUndefined()
  })

  it('Mailpit lokalnie: port 1025 bez logowania i bez TLS', () => {
    const settings = getSmtpSettings({
      SMTP_HOST: 'localhost',
      SMTP_PORT: '1025',
      MAIL_FROM: 'strona@example.pl',
    })
    expect(settings).toMatchObject({
      defaultFromAddress: 'strona@example.pl',
      defaultFromName: defaultMailFromName,
      transportOptions: { host: 'localhost', port: 1025, secure: false, auth: undefined },
    })
  })

  it('SMTP lh.pl na porcie 465 używa TLS i logowania', () => {
    const settings = getSmtpSettings({
      SMTP_HOST: 'smtp.example.pl',
      SMTP_PORT: '465',
      SMTP_USER: 'strona@example.pl',
      SMTP_PASS: 'haslo',
      MAIL_FROM: 'strona@example.pl',
      MAIL_FROM_NAME: 'Kancelaria',
    })
    expect(settings?.defaultFromName).toBe('Kancelaria')
    expect(settings?.transportOptions).toMatchObject({
      port: 465,
      secure: true,
      auth: { user: 'strona@example.pl', pass: 'haslo' },
    })
  })
})
