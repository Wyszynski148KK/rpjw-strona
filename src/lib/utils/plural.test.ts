import { formatCount, pluralForm } from './plural'

const steps = ['krok', 'kroki', 'kroków'] as const

describe('pluralForm', () => {
  it.each([
    [1, 'krok'],
    [2, 'kroki'],
    [4, 'kroki'],
    [5, 'kroków'],
    [0, 'kroków'],
    [11, 'kroków'],
    [12, 'kroków'],
    [14, 'kroków'],
    [22, 'kroki'],
    [25, 'kroków'],
    [112, 'kroków'],
    [123, 'kroki'],
  ])('dla %i zwraca „%s”', (count, expected) => {
    expect(pluralForm(count, steps)).toBe(expected)
  })
})

describe('formatCount', () => {
  it('łączy liczbę z odmienionym rzeczownikiem', () => {
    expect(formatCount(1, steps)).toBe('1 krok')
    expect(formatCount(2, steps)).toBe('2 kroki')
    expect(formatCount(5, steps)).toBe('5 kroków')
  })
})
