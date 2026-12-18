import { isMedia } from '@/lib/payload/media'
import { getAbsoluteUrl, getDocumentPath, isRoutableCollection } from '@/lib/seo/paths'

import type { RichTextNode, RichTextValue } from '@/lib/utils/readingStats'

const boldFlag = 1
const italicFlag = 2

type LinkFields = {
  url?: string | null
  doc?: { relationTo: string; value: unknown } | null
}

function childrenOf(node: RichTextNode): RichTextNode[] {
  return node.children ?? []
}

function linkTarget(fields: LinkFields | undefined): string | null {
  const doc = fields?.doc
  if (doc && isRoutableCollection(doc.relationTo)) {
    const value = doc.value as { slug?: string | null } | number | null
    if (typeof value !== 'object' || !value?.slug) return null
    return getAbsoluteUrl(getDocumentPath(doc.relationTo, value.slug))
  }
  const url = fields?.url?.trim()
  if (!url) return null
  return url.startsWith('/') ? getAbsoluteUrl(url) : url
}

function wrapText(text: string, marker: string): string {
  const content = text.trim()
  return content ? text.replace(content, () => `${marker}${content}${marker}`) : text
}

function textToMarkdown(node: RichTextNode): string {
  const format = typeof node.format === 'number' ? node.format : 0
  const text = node.text ?? ''
  const italic = format & italicFlag ? wrapText(text, '*') : text
  return format & boldFlag ? wrapText(italic, '**') : italic
}

function inlineToMarkdown(node: RichTextNode): string {
  if (node.type === 'linebreak') return '\n'
  if (typeof node.text === 'string') return textToMarkdown(node)
  const content = childrenOf(node).map(inlineToMarkdown).join('')
  if (node.type !== 'link' && node.type !== 'autolink') return content
  const target = linkTarget(node.fields as LinkFields | undefined)
  return target && content ? `[${content}](${target})` : content
}

function inlineChildren(node: RichTextNode): string {
  return childrenOf(node).map(inlineToMarkdown).join('').trim()
}

function listToMarkdown(node: RichTextNode, depth = 0): string {
  const isNumbered = node.listType === 'number'
  let position = typeof node.start === 'number' ? node.start : 1
  return childrenOf(node)
    .flatMap((item) => {
      const nested = childrenOf(item).filter((child) => child.type === 'list')
      const inline = childrenOf(item).filter((child) => child.type !== 'list')
      const text = inline.map(inlineToMarkdown).join('').trim()
      const marker = isNumbered ? `${position}.` : '-'
      const line = text ? [`${'  '.repeat(depth)}${marker} ${text}`] : []
      if (text) position += 1
      return [...line, ...nested.map((list) => listToMarkdown(list, depth + 1))]
    })
    .join('\n')
}

function tableToMarkdown(node: RichTextNode): string {
  const rows = childrenOf(node).map((row) =>
    childrenOf(row).map((cell) =>
      childrenOf(cell).map(inlineChildren).join(' ').replace(/\s+/g, ' ').replace(/\|/g, '\\|'),
    ),
  )
  const [header, ...body] = rows
  if (!header) return ''
  const line = (cells: string[]) => `| ${cells.join(' | ')} |`
  return [line(header), line(header.map(() => '---')), ...body.map(line)].join('\n')
}

function uploadToMarkdown(node: RichTextNode): string {
  const media = node.value as Parameters<typeof isMedia>[0]
  return isMedia(media) && media.alt ? `*Ilustracja: ${media.alt}*` : ''
}

function headingToMarkdown(node: RichTextNode, shift: number): string {
  const level = Number(String(node.tag ?? 'h2').slice(1)) || 2
  return `${'#'.repeat(Math.min(6, level + shift))} ${inlineChildren(node)}`
}

function blockToMarkdown(node: RichTextNode, headingShift: number): string {
  switch (node.type) {
    case 'heading':
      return headingToMarkdown(node, headingShift)
    case 'list':
      return listToMarkdown(node)
    case 'quote':
      return inlineChildren(node).replace(/^/gm, '> ')
    case 'table':
      return tableToMarkdown(node)
    case 'upload':
      return uploadToMarkdown(node)
    case 'horizontalrule':
      return '---'
    default:
      return inlineChildren(node)
  }
}

export function lexicalToMarkdown(
  value: RichTextValue | null | undefined,
  { headingShift = 0 }: { headingShift?: number } = {},
): string {
  return childrenOf(value?.root ?? {})
    .map((node) => blockToMarkdown(node, headingShift))
    .filter(Boolean)
    .join('\n\n')
}
