import { getClientIp, unknownClientIp } from './clientIp'

describe('getClientIp', () => {
  it('bierze pierwszy adres z X-Forwarded-For ustawionego przez Caddy', () => {
    expect(getClientIp(new Headers({ 'x-forwarded-for': '5.6.7.8, 10.0.0.2' }))).toBe('5.6.7.8')
  })

  it('w drugiej kolejności używa X-Real-IP', () => {
    expect(getClientIp(new Headers({ 'x-real-ip': '9.9.9.9' }))).toBe('9.9.9.9')
  })

  it('bez nagłówków zwraca wspólny klucz', () => {
    expect(getClientIp(new Headers())).toBe(unknownClientIp)
  })
})
