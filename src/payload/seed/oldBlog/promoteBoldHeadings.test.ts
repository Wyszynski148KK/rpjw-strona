import { paragraph, paragraphNode, richText, textNode } from '../lexical'
import { isHeadingCandidate, promoteBoldHeadings } from './promoteBoldHeadings'

function boldParagraph(text: string) {
  return paragraphNode([textNode(text, { bold: true })])
}

describe('promoteBoldHeadings', () => {
  it('zamienia samodzielne pogrubione akapity na H2', () => {
    const { content, promoted } = promoteBoldHeadings(
      richText(
        boldParagraph('Szanowni Państwo,'),
        boldParagraph('2. Odrzucenie spadku w imieniu dzieci'),
        paragraph('Zwykły akapit.'),
        boldParagraph('PODSUMOWANIE:'),
        boldParagraph('WYROK'),
        boldParagraph('Z wyrazami szacunku,'),
      ),
    )
    expect(promoted).toEqual(['2. Odrzucenie spadku w imieniu dzieci', 'PODSUMOWANIE:'])
    expect(content.root.children.map((node) => node.type)).toEqual([
      'paragraph',
      'heading',
      'paragraph',
      'heading',
      'paragraph',
      'paragraph',
    ])
  })

  it('pomija akapity częściowo pogrubione', () => {
    const mixed = paragraphNode([textNode('Pogrubione ', { bold: true }), textNode('zwykłe')])
    expect(promoteBoldHeadings(richText(mixed)).promoted).toEqual([])
  })

  it('odrzuca długie zdania, sygnatury i cytaty', () => {
    expect(isHeadingCandidate('a'.repeat(101))).toBe(false)
    expect(isHeadingCandidate('Sygn. akt I C 1976/19')).toBe(false)
    expect(isHeadingCandidate('„Sygn. akt I C 1092/19')).toBe(false)
    expect(isHeadingCandidate('Historia I.')).toBe(true)
  })
})
