import { slugify } from '@/lib/utils/slugify'

import type { RichTextNode } from '@/lib/utils/readingStats'

export type HeadingLevel = 2 | 3 | 4

export type PostHeading = {
  id: string
  text: string
  level: HeadingLevel
}

export const headingIdKey = 'anchorId'

export const minTableOfContentsItems = 2

const tocLevels = new Set<HeadingLevel>([2, 3])

function nodeText(node: RichTextNode): string {
  if (typeof node.text === 'string') return node.text
  return (node.children ?? []).map(nodeText).join('')
}

function headingLevel(node: RichTextNode): HeadingLevel | null {
  if (node.type !== 'heading' || typeof node.tag !== 'string') return null
  const level = Number(node.tag.replace('h', ''))
  return level === 2 || level === 3 || level === 4 ? level : null
}

function uniqueId(base: string, used: Map<string, number>): string {
  const fallback = base || 'sekcja'
  const count = used.get(fallback) ?? 0
  used.set(fallback, count + 1)
  return count === 0 ? fallback : `${fallback}-${count + 1}`
}

export function withHeadingIds<T extends { root?: unknown }>(
  value: T,
): { content: T; headings: PostHeading[] } {
  const headings: PostHeading[] = []
  const used = new Map<string, number>()
  const visit = (node: RichTextNode): RichTextNode => {
    const level = headingLevel(node)
    if (level) {
      const text = nodeText(node).replace(/\s+/g, ' ').trim()
      const id = uniqueId(slugify(text), used)
      headings.push({ id, text, level })
      return { ...node, [headingIdKey]: id }
    }
    return node.children ? { ...node, children: node.children.map(visit) } : node
  }
  if (!value.root || typeof value.root !== 'object') return { content: value, headings }
  return { content: { ...value, root: visit(value.root as RichTextNode) }, headings }
}

export function tableOfContentsHeadings(headings: PostHeading[]): PostHeading[] {
  return headings.filter((heading) => tocLevels.has(heading.level))
}
