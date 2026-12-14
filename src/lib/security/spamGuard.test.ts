import { isFilledTooFast, looksLikeSpam, minimumFillTimeMs } from './spamGuard'

describe('spamGuard', () => {
  it('wypełnione pole-pułapka to spam', () => {
    expect(looksLikeSpam({ website: 'http://spam.example', elapsedMs: 60_000 })).toBe(true)
  })

  it('wysłanie szybciej niż minimalny czas to spam', () => {
    expect(isFilledTooFast(minimumFillTimeMs - 1)).toBe(true)
    expect(looksLikeSpam({ website: '', elapsedMs: 500 })).toBe(true)
  })

  it('zwykłe wypełnienie przechodzi', () => {
    expect(looksLikeSpam({ website: '', elapsedMs: minimumFillTimeMs })).toBe(false)
    expect(looksLikeSpam({ website: '   ', elapsedMs: 20_000 })).toBe(false)
  })
})
