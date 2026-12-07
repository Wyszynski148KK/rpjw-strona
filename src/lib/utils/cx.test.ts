import { cx } from './cx'

describe('cx', () => {
  it('łączy klasy spacją', () => {
    expect(cx('a', 'b', 'c')).toBe('a b c')
  })

  it('pomija wartości fałszywe', () => {
    expect(cx('a', false, null, undefined, 0, '', 'b')).toBe('a b')
  })

  it('obsługuje warunki', () => {
    const isActive = true
    const isDisabled = false
    expect(cx('btn', isActive && 'active', isDisabled && 'disabled')).toBe('btn active')
  })

  it('zwraca pusty napis bez klas', () => {
    expect(cx()).toBe('')
  })
})
