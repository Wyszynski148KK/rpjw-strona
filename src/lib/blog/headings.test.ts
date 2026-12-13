import { heading, paragraph, richText } from '@/payload/seed/lexical'

import { headingIdKey, tableOfContentsHeadings, withHeadingIds } from './headings'

describe('withHeadingIds', () => {
  it('nadaje nagłówkom identyfikatory bez polskich znaków i zwraca listę do spisu treści', () => {
    const { content, headings } = withHeadingIds(
      richText(
        heading('h2', 'Czym jest sankcja kredytu darmowego'),
        paragraph('Treść'),
        heading('h3', 'Jakie umowy warto sprawdzić'),
        heading('h4', 'Szczegół'),
      ),
    )
    expect(headings).toEqual([
      {
        id: 'czym-jest-sankcja-kredytu-darmowego',
        text: 'Czym jest sankcja kredytu darmowego',
        level: 2,
      },
      { id: 'jakie-umowy-warto-sprawdzic', text: 'Jakie umowy warto sprawdzić', level: 3 },
      { id: 'szczegol', text: 'Szczegół', level: 4 },
    ])
    expect(content.root.children[0]).toMatchObject({
      [headingIdKey]: 'czym-jest-sankcja-kredytu-darmowego',
    })
  })

  it('rozróżnia powtarzające się nagłówki', () => {
    const { headings } = withHeadingIds(
      richText(heading('h2', 'Podsumowanie'), heading('h2', 'Podsumowanie')),
    )
    expect(headings.map((item) => item.id)).toEqual(['podsumowanie', 'podsumowanie-2'])
  })

  it('spis treści obejmuje tylko H2 i H3', () => {
    const { headings } = withHeadingIds(
      richText(heading('h2', 'A'), heading('h3', 'B'), heading('h4', 'C')),
    )
    expect(tableOfContentsHeadings(headings).map((item) => item.text)).toEqual(['A', 'B'])
  })

  it('nie zmienia oryginalnej treści', () => {
    const original = richText(heading('h2', 'A'))
    withHeadingIds(original)
    expect(original.root.children[0]).not.toHaveProperty(headingIdKey)
  })
})
