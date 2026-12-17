export type SettingsTokenValues = {
  telefon?: string | null
  email?: string | null
  adres?: string | null
  ulica?: string | null
  administrator?: string | null
  'cena-brutto'?: string | null
  'cena-netto'?: string | null
  nazwa?: string | null
  nip?: string | null
  'nr-wpisu'?: string | null
}

export type SettingsToken = keyof SettingsTokenValues

export const settingsTokenDescriptions: Record<SettingsToken, string> = {
  telefon: 'numer telefonu',
  email: 'adres e-mail',
  adres: 'pełny adres kancelarii',
  ulica: 'ulica i numer kancelarii',
  administrator: 'pełne dane kancelarii (nazwa, adres, NIP, e-mail, telefon)',
  'cena-brutto': 'cena konsultacji brutto',
  'cena-netto': 'cena konsultacji netto',
  nazwa: 'nazwa kancelarii',
  nip: 'NIP',
  'nr-wpisu': 'numer wpisu na listę radców prawnych',
}

export const settingsTokensHelp = `Możesz wpisać w tekście: ${Object.keys(settingsTokenDescriptions)
  .map((token) => `{${token}}`)
  .join(', ')} – w tych miejscach pojawią się aktualne dane z Ustawień globalnych.`

export function replaceSettingsTokens(text: string, values: SettingsTokenValues): string {
  return text.replace(/\{([a-z-]+)\}/g, (match, token: string) => {
    const value = values[token as SettingsToken]
    return typeof value === 'string' && value.length > 0 ? value : match
  })
}
