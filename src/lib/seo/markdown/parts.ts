import { withoutPlaceholder } from '@/lib/utils/placeholder'

export type MarkdownPart = string | null | undefined | false

function present(part: MarkdownPart): part is string {
  return Boolean(part) && withoutPlaceholder(part || null) !== null
}

export function bulletList(items: MarkdownPart[]): string | null {
  const lines = items.filter(present).map((item) => `- ${item}`)
  return lines.length > 0 ? lines.join('\n') : null
}

export function joinInline(parts: MarkdownPart[], separator = ' – '): string {
  return parts.filter(present).join(separator)
}

export function joinBlocks(parts: MarkdownPart[]): string {
  return parts
    .map((part) => (part || '').trim())
    .filter(Boolean)
    .join('\n\n')
}

export function section(title: MarkdownPart, level: number, parts: MarkdownPart[]): string | null {
  const body = joinBlocks(parts)
  if (!body) return null
  return joinBlocks([present(title) && `${'#'.repeat(level)} ${title}`, body])
}
