import {
  excerptFromContent,
  excerptWithoutContentCopy,
  isLeadRepeatedInContent,
  truncateExcerpt,
} from './excerpt'

import type { RichTextValue } from '@/lib/utils/readingStats'

function content(...paragraphs: string[]): RichTextValue {
  return {
    root: {
      type: 'root',
      children: paragraphs.map((text) => ({
        type: 'paragraph',
        children: [{ type: 'text', text }],
      })),
    },
  }
}

const longParagraph =
  'Dzisiaj chciałbym napisać o temacie odrzucenia spadku przez rodziców w imieniu dzieci i skutkach braku dokonania takiej czynności. Z uwagi na tematykę omówię obecny stan prawny.'

describe('isLeadRepeatedInContent', () => {
  it('wykrywa lead równy pierwszemu akapitowi', () => {
    expect(isLeadRepeatedInContent(longParagraph, content(longParagraph))).toBe(true)
  })

  it('wykrywa lead zaczynający się jak akapit po powitaniu', () => {
    const lead =
      'Chciałbym napisać o temacie odrzucenia spadku przez rodziców w imieniu dzieci i skutkach braku dokonania takiej czynności.'
    expect(isLeadRepeatedInContent(lead, content('Szanowni Państwo,', longParagraph))).toBe(true)
  })

  it('wykrywa uciętą zajawkę z opisu meta', () => {
    const lead = 'Szanowni Państwo, W związku z aktualnie panującą sytuacją zapewniam, […]'
    expect(
      isLeadRepeatedInContent(
        lead,
        content('Szanowni Państwo,', 'W związku z aktualnie panującą sytuacją zapewniam, że sprawy…'),
      ),
    ).toBe(true)
  })

  it('nie ukrywa leadu z inną treścią', () => {
    expect(
      isLeadRepeatedInContent('Praktyczny poradnik o rejestrach dłużników', content(longParagraph)),
    ).toBe(false)
  })

  it('nie ukrywa leadu bez treści wpisu', () => {
    expect(isLeadRepeatedInContent('Zajawka', null)).toBe(false)
    expect(isLeadRepeatedInContent('', content(longParagraph))).toBe(false)
  })
})

describe('truncateExcerpt', () => {
  it('bez końca zdania skraca do granicy słowa i dodaje wielokropek', () => {
    const result = truncateExcerpt(longParagraph.replace(/\./g, ''))
    expect(result.length).toBeLessThanOrEqual(161)
    expect(result.endsWith('…')).toBe(true)
    expect(longParagraph.replace(/\./g, '').startsWith(result.slice(0, -1))).toBe(true)
  })

  it('woli zakończyć skrót na końcu zdania', () => {
    expect(truncateExcerpt(longParagraph)).toBe(
      'Dzisiaj chciałbym napisać o temacie odrzucenia spadku przez rodziców w imieniu dzieci i skutkach braku dokonania takiej czynności.',
    )
  })

  it('zostawia krótki tekst bez zmian', () => {
    expect(truncateExcerpt('Krótki tekst.')).toBe('Krótki tekst.')
  })
})

describe('excerptFromContent', () => {
  it('pomija powitanie i bierze pierwszy merytoryczny akapit', () => {
    expect(excerptFromContent(content('Szanowni Państwo,', longParagraph))).toMatch(
      /^Dzisiaj chciałbym napisać/,
    )
  })
})

describe('excerptWithoutContentCopy', () => {
  it('zostawia zajawkę, która nie powtarza treści', () => {
    expect(excerptWithoutContentCopy('Inny opis wpisu', content(longParagraph))).toBe(
      'Inny opis wpisu',
    )
  })

  it('zastępuje kopię akapitu skrótem do 160 znaków', () => {
    const result = excerptWithoutContentCopy(longParagraph, content(longParagraph))
    expect(result).not.toBe(longParagraph)
    expect(result.length).toBeLessThanOrEqual(161)
  })
})
