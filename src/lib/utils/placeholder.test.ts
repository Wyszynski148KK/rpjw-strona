import { isPlaceholderText, withoutPlaceholder } from './placeholder'

describe('placeholder', () => {
  it('rozpoznaje puste teksty i znaczniki do uzupełnienia', () => {
    expect(isPlaceholderText(null)).toBe(true)
    expect(isPlaceholderText('  ')).toBe(true)
    expect(isPlaceholderText('[DO UZUPEŁNIENIA PRZEZ KLIENTA]')).toBe(true)
    expect(isPlaceholderText('Opis')).toBe(false)
  })

  it('zwraca przyciętą treść albo null', () => {
    expect(withoutPlaceholder(' Opis ')).toBe('Opis')
    expect(withoutPlaceholder('[DO UZUPEŁNIENIA]')).toBeNull()
  })
})
