type TextFormat = { bold?: boolean; italic?: boolean }

export type InlineSeed =
  | string
  | ({ text: string } & TextFormat)
  | { text: string; href: string; newTab?: boolean }
  | 'linebreak'

type LexicalNode = {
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

const elementBase = { direction: 'ltr', format: '', indent: 0, version: 1 } as const

function textNode(text: string, format: TextFormat = {}): LexicalNode {
  const bits = (format.bold ? 1 : 0) | (format.italic ? 2 : 0)
  return { type: 'text', text, format: bits, detail: 0, mode: 'normal', style: '', version: 1 }
}

function inlineNode(item: InlineSeed): LexicalNode {
  if (item === 'linebreak') return { type: 'linebreak', version: 1 }
  if (typeof item === 'string') return textNode(item)
  if ('href' in item) {
    return {
      ...elementBase,
      type: 'link',
      version: 3,
      fields: { linkType: 'custom', url: item.href, newTab: Boolean(item.newTab) },
      children: [textNode(item.text)],
    }
  }
  return textNode(item.text, item)
}

export function paragraph(...content: InlineSeed[]): LexicalNode {
  return {
    ...elementBase,
    type: 'paragraph',
    textFormat: 0,
    textStyle: '',
    children: content.map(inlineNode),
  }
}

export function heading(tag: 'h2' | 'h3' | 'h4', text: string): LexicalNode {
  return { ...elementBase, type: 'heading', tag, children: [textNode(text)] }
}

export function quote(text: string): LexicalNode {
  return { ...elementBase, type: 'quote', children: [textNode(text)] }
}

export function list(kind: 'bullet' | 'number', items: InlineSeed[][]): LexicalNode {
  return {
    ...elementBase,
    type: 'list',
    listType: kind,
    start: 1,
    tag: kind === 'bullet' ? 'ul' : 'ol',
    children: items.map((content, index) => ({
      ...elementBase,
      type: 'listitem',
      value: index + 1,
      children: content.map(inlineNode),
    })),
  }
}

export function richText(...children: LexicalNode[]): LexicalRoot {
  return { root: { ...elementBase, type: 'root', children } }
}

export function paragraphs(...texts: string[]): LexicalRoot {
  return richText(...texts.map((text) => paragraph(text)))
}
