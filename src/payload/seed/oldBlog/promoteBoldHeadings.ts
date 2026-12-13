import { heading } from '../lexical'

import type { LexicalNode, LexicalRoot } from '../lexical'

const boldFormat = 1

export const maxHeadingLength = 100

type TextChild = { type?: string; text?: string; format?: number }

function paragraphText(node: LexicalNode): string | null {
  const children = (node.children ?? []) as TextChild[]
  if (children.length === 0) return null
  if (children.some((child) => child.type !== 'text')) return null
  const visible = children.filter((child) => (child.text ?? '').trim() !== '')
  if (visible.length === 0) return null
  if (!visible.every((child) => ((child.format ?? 0) & boldFormat) === boldFormat)) return null
  return children
    .map((child) => child.text ?? '')
    .join('')
    .replace(/\s+/g, ' ')
    .trim()
}

function isUppercaseLine(text: string): boolean {
  return text === text.toLocaleUpperCase('pl-PL') && /\p{L}/u.test(text)
}

export function isHeadingCandidate(text: string): boolean {
  if (text.length === 0 || text.length > maxHeadingLength) return false
  if (/[,;]$/.test(text)) return false
  if (/^[„"]/.test(text) || /^sygn\./i.test(text)) return false
  if (isUppercaseLine(text) && !text.endsWith(':')) return false
  return true
}

export function promoteBoldHeadings(content: LexicalRoot): {
  content: LexicalRoot
  promoted: string[]
} {
  const promoted: string[] = []
  const children = content.root.children.map((node) => {
    if (node.type !== 'paragraph') return node
    const text = paragraphText(node)
    if (!text || !isHeadingCandidate(text)) return node
    promoted.push(text)
    return heading('h2', text)
  })
  return { content: { ...content, root: { ...content.root, children } }, promoted }
}
