import { countWords, extractPlainText, getReadingStats } from './readingStats'

const paragraph = (text: string) => ({ type: 'paragraph', children: [{ type: 'text', text }] })

describe('extractPlainText', () => {
  it('łączy tekst z akapitów, nagłówków i list', () => {
    const value = {
      root: {
        type: 'root',
        children: [
          { type: 'heading', children: [{ type: 'text', text: 'Nagłówek' }] },
          paragraph('Pierwszy akapit.'),
          {
            type: 'list',
            children: [{ type: 'listitem', children: [{ type: 'text', text: 'punkt' }] }],
          },
        ],
      },
    }
    expect(extractPlainText(value)).toBe('Nagłówek Pierwszy akapit. punkt')
  })

  it('zwraca pusty napis dla braku treści', () => {
    expect(extractPlainText(null)).toBe('')
  })
})

describe('countWords', () => {
  it('pomija samodzielne znaki interpunkcyjne', () => {
    expect(countWords('Sankcja kredytu – kiedy z niej skorzystać?')).toBe(6)
  })
})

describe('getReadingStats', () => {
  it('zaokrągla czas czytania w górę, minimum 1 minuta', () => {
    const value = { root: { type: 'root', children: [paragraph('jedno dwa trzy')] } }
    expect(getReadingStats(value)).toEqual({ wordCount: 3, readingTime: 1 })
  })

  it('liczy minuty przy 200 słowach na minutę', () => {
    const words = Array.from({ length: 401 }, () => 'słowo').join(' ')
    const value = { root: { type: 'root', children: [paragraph(words)] } }
    expect(getReadingStats(value)).toEqual({ wordCount: 401, readingTime: 3 })
  })

  it('zwraca zera dla pustej treści', () => {
    expect(getReadingStats({ root: { type: 'root', children: [] } })).toEqual({
      wordCount: 0,
      readingTime: 0,
    })
  })
})
