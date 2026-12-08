import { truncateAtWord } from './truncate'

describe('truncateAtWord', () => {
  it('nie zmienia krótkiego tekstu poza normalizacją spacji', () => {
    expect(truncateAtWord('  Krótki   opis ', 155)).toBe('Krótki opis')
  })

  it('przycina do limitu na granicy słowa i dodaje wielokropek', () => {
    const result = truncateAtWord(
      'Reprezentuję osoby pozywane przez firmy windykacyjne i fundusze wierzytelności',
      40,
    )
    expect(result.length).toBeLessThanOrEqual(40)
    expect(result.endsWith('…')).toBe(true)
    expect(result).toBe('Reprezentuję osoby pozywane przez firmy…')
  })

  it('usuwa przecinek przed wielokropkiem', () => {
    expect(truncateAtWord('Alfa beta, gamma delta epsilon', 12)).toBe('Alfa beta…')
  })
})
