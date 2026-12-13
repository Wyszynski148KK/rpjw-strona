export type TextFormat = { bold?: boolean; italic?: boolean }

export type InlineSeed =
  | string
  | ({ text: string } & TextFormat)
  | { text: string; href: string; newTab?: boolean }
  | 'linebreak'

export type LexicalNode = {
  type: string
  version: number
  [key: string]: unknown
}

export type LexicalRoot = {
  root: {
    type: string
    children: LexicalNode[]
    direction: 'ltr' | 'rtl' | null
    format: '' | 'left' | 'start' | 'center' | 'right' | 'end' | 'justify'
    indent: number
    version: number
  }
  [key: string]: unknown
}

export type ElementFormat = LexicalRoot['root']['format']

export const elementBase = { direction: 'ltr', format: '', indent: 0, version: 1 } as const

export function textNode(text: string, format: TextFormat = {}): LexicalNode {
  const bits = (format.bold ? 1 : 0) | (format.italic ? 2 : 0)
  return { type: 'text', text, format: bits, detail: 0, mode: 'normal', style: '', version: 1 }
}

function inlineNode(item: InlineSeed): LexicalNode {
  if (item === 'linebreak') return { type: 'linebreak', version: 1 }
  if (typeof item === 'string') return textNode(item)
  if ('href' in item) return linkNode(item.href, [textNode(item.text)], item.newTab)
  return textNode(item.text, item)
}

export function linkNode(url: string, children: LexicalNode[], newTab = false): LexicalNode {
  return {
    ...elementBase,
    type: 'link',
    version: 3,
    fields: { linkType: 'custom', url, newTab },
    children,
  }
}

export function lineBreakNode(): LexicalNode {
  return { type: 'linebreak', version: 1 }
}

export function paragraphNode(children: LexicalNode[], format: ElementFormat = ''): LexicalNode {
  return { ...elementBase, format, type: 'paragraph', textFormat: 0, textStyle: '', children }
}

export function headingNode(tag: 'h2' | 'h3' | 'h4', children: LexicalNode[]): LexicalNode {
  return { ...elementBase, type: 'heading', tag, children }
}

export function quoteNode(children: LexicalNode[]): LexicalNode {
  return { ...elementBase, type: 'quote', children }
}

export function listNode(
  kind: 'bullet' | 'number',
  items: LexicalNode[][],
  start = 1,
): LexicalNode {
  return {
    ...elementBase,
    type: 'list',
    listType: kind,
    start,
    tag: kind === 'bullet' ? 'ul' : 'ol',
    children: items.map((children, index) => ({
      ...elementBase,
      type: 'listitem',
      value: start + index,
      children,
    })),
  }
}

export function paragraph(...content: InlineSeed[]): LexicalNode {
  return paragraphNode(content.map(inlineNode))
}

export function heading(tag: 'h2' | 'h3' | 'h4', text: string): LexicalNode {
  return headingNode(tag, [textNode(text)])
}

export function quote(text: string): LexicalNode {
  return quoteNode([textNode(text)])
}

export function list(kind: 'bullet' | 'number', items: InlineSeed[][]): LexicalNode {
  return listNode(
    kind,
    items.map((content) => content.map(inlineNode)),
  )
}

export function table(rows: string[][], headerRow = true): LexicalNode {
  return {
    ...elementBase,
    type: 'table',
    children: rows.map((cells, rowIndex) => ({
      ...elementBase,
      type: 'tablerow',
      children: cells.map((text) => ({
        ...elementBase,
        type: 'tablecell',
        headerState: headerRow && rowIndex === 0 ? 1 : 0,
        colSpan: 1,
        rowSpan: 1,
        children: [paragraph(text)],
      })),
    })),
  }
}

export function richText(...children: LexicalNode[]): LexicalRoot {
  return { root: { ...elementBase, type: 'root', children } }
}

export function paragraphs(...texts: string[]): LexicalRoot {
  return richText(...texts.map((text) => paragraph(text)))
}
