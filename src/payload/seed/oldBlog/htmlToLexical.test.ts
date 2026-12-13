import { parse } from 'node-html-parser'

import { decodeViewSource } from './decodeViewSource'
import { readOldBlogFixture, viewSourceFixture } from './fixtures.test-helpers'
import { htmlToLexical } from './htmlToLexical'
import { resolveOldSitePath } from './oldPostsMapping'
import { parseOldPost } from './parseOldPost'

import type { LexicalNode } from '../lexical'

function convert(html: string) {
  return htmlToLexical(parse(`<div>${html}</div>`).querySelector('div')!, { resolveOldSitePath })
}

function textOf(node: LexicalNode): string {
  if (typeof node.text === 'string') return node.text
  if (node.type === 'linebreak') return '\n'
  return ((node.children as LexicalNode[] | undefined) ?? []).map(textOf).join('')
}

describe('htmlToLexical', () => {
  it('zamienia akapity, nagłówki, pogrubienia i kursywę', () => {
    const { content } = convert(
      '<h2>Śródtytuł</h2><h4>Niższy</h4><p><strong>Szanowni Państwo,</strong> tekst <em>kursywą</em>.</p>',
    )
    const [h2, h4, paragraph] = content.root.children
    expect(h2).toMatchObject({ type: 'heading', tag: 'h2' })
    expect(h4).toMatchObject({ type: 'heading', tag: 'h4' })
    expect(paragraph?.type).toBe('paragraph')
    expect(paragraph?.children).toEqual([
      expect.objectContaining({ text: 'Szanowni Państwo,', format: 1 }),
      expect.objectContaining({ text: ' tekst ', format: 0 }),
      expect.objectContaining({ text: 'kursywą', format: 2 }),
      expect.objectContaining({ text: '.', format: 0 }),
    ])
  })

  it('pomija puste akapity z &nbsp; i zachowuje numerację list', () => {
    const { content } = convert(
      '<p>&nbsp;</p><ol start="3"><li>Trzeci krok</li></ol><ul><li>a</li><li>b</li></ul>',
    )
    expect(content.root.children).toHaveLength(2)
    expect(content.root.children[0]).toMatchObject({ type: 'list', listType: 'number', start: 3 })
    expect(content.root.children[0]?.children).toEqual([expect.objectContaining({ value: 3 })])
    expect(content.root.children[1]).toMatchObject({ type: 'list', listType: 'bullet', tag: 'ul' })
  })

  it('zamienia linki archiwum na oryginalne adresy', () => {
    const { content } = convert(
      '<p><a href="https://web.archive.org/web/20230320163611/https://wyszukiwarkaregon.stat.gov.pl/appBIR/index.aspx">REGON</a></p>',
    )
    expect(content.root.children[0]?.children).toEqual([
      expect.objectContaining({
        type: 'link',
        fields: expect.objectContaining({
          url: 'https://wyszukiwarkaregon.stat.gov.pl/appBIR/index.aspx',
        }),
      }),
    ])
  })

  it('linki do starej strony prowadzą do nowych adresów albo zostają samym tekstem', () => {
    const { content, warnings } = convert(
      '<p><a href="https://web.archive.org/web/2023/https://www.jerzywyszynski.pl/kary-pieniezne-w-zwiazku-z-covid-19/">wpis</a> i <a href="https://web.archive.org/web/2023/https://www.jerzywyszynski.pl/regulamin/">regulamin</a></p>',
    )
    const children = content.root.children[0]?.children as LexicalNode[]
    expect(children[0]).toMatchObject({
      type: 'link',
      fields: expect.objectContaining({ url: '/blog/kary-pieniezne-w-zwiazku-z-covid-19' }),
    })
    expect(children.slice(1).map(textOf).join('')).toBe(' i regulamin')
    expect(warnings).toEqual([expect.stringContaining('regulamin')])
  })

  it('zamienia tabele na akapity, nie gubiąc tekstu', () => {
    const { content } = convert(
      '<table><tr><td><em>Przewodniczący:</em></td><td><em>SSR X</em></td></tr></table>',
    )
    expect(textOf(content.root.children[0] as LexicalNode)).toBe('Przewodniczący: SSR X')
  })

  it('konwertuje cały stary wpis bez utraty treści', () => {
    const { html, sourceUrl } = decodeViewSource(readOldBlogFixture(viewSourceFixture))
    const parsed = parseOldPost(html, sourceUrl)
    const { content, warnings } = htmlToLexical(parsed.content, { resolveOldSitePath })
    const text = content.root.children.map(textOf).join('\n')
    expect(text.startsWith('Szanowni Państwo,')).toBe(true)
    expect(text).toContain('Krajowy Rejestr Długów S.A.')
    expect(text).toContain('Z wyrazami szacunku,')
    expect(text).not.toContain('web.archive.org')
    expect(
      content.root.children.filter((node) => node.type === 'list').length,
    ).toBeGreaterThanOrEqual(5)
    expect(warnings).toEqual([])
  })
})
