import { replaceSettingsTokens, settingsTokensHelp } from './settingsTokens'

describe('replaceSettingsTokens', () => {
  it('podstawia dane z ustawień w miejsce znaczników', () => {
    expect(
      replaceSettingsTokens('Zadzwoń pod {telefon} albo napisz na {email}.', {
        telefon: '531 455 995',
        email: 'kontakt@example.com',
      }),
    ).toBe('Zadzwoń pod 531 455 995 albo napisz na kontakt@example.com.')
  })

  it('zostawia nieznane i puste znaczniki bez zmian', () => {
    expect(replaceSettingsTokens('{nieznany} {telefon}', { telefon: '' })).toBe(
      '{nieznany} {telefon}',
    )
  })

  it('opisuje dostępne znaczniki po polsku', () => {
    expect(settingsTokensHelp).toContain('{cena-brutto}')
  })
})
