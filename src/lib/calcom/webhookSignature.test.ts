import { signCalcomPayload, verifyCalcomSignature } from './webhookSignature'

const secret = 'sekret-webhooka-testowy'
const body = JSON.stringify({ triggerEvent: 'BOOKING_CREATED', payload: { uid: 'abc' } })

describe('verifyCalcomSignature', () => {
  it('przyjmuje poprawny podpis HMAC-SHA256', () => {
    const signature = signCalcomPayload(body, secret)
    expect(verifyCalcomSignature(body, signature, secret)).toBe(true)
    expect(verifyCalcomSignature(body, signature.toUpperCase(), secret)).toBe(true)
  })

  it('odrzuca błędny podpis, zmienioną treść i inny sekret', () => {
    const signature = signCalcomPayload(body, secret)
    expect(verifyCalcomSignature(body, 'a'.repeat(64), secret)).toBe(false)
    expect(verifyCalcomSignature(`${body} `, signature, secret)).toBe(false)
    expect(verifyCalcomSignature(body, signature, 'inny-sekret')).toBe(false)
    expect(verifyCalcomSignature(body, signature.slice(0, 10), secret)).toBe(false)
  })

  it('odrzuca brak podpisu, podpis zastępczy Cal.com i brak sekretu', () => {
    expect(verifyCalcomSignature(body, null, secret)).toBe(false)
    expect(verifyCalcomSignature(body, '', secret)).toBe(false)
    expect(verifyCalcomSignature(body, 'no-secret-provided', secret)).toBe(false)
    expect(verifyCalcomSignature(body, signCalcomPayload(body, secret), undefined)).toBe(false)
  })
})
