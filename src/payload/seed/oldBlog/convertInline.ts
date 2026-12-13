import { NodeType } from 'node-html-parser'

import { lineBreakNode, linkNode, textNode } from '../lexical'
import { getOldSitePath, unwrapArchiveUrl } from './archiveUrl'

import type { LexicalNode, TextFormat } from '../lexical'
import type { HTMLElement, Node } from 'node-html-parser'

export type ConversionOptions = {
  resolveOldSitePath?: (path: string) => string | null
}

export type ConversionContext = ConversionOptions & { warnings: string[] }

export const skippedTags = new Set([
  'script',
  'style',
  'noscript',
  'iframe',
  'form',
  'button',
  'svg',
])

export function isElement(node: Node): node is HTMLElement {
  return node.nodeType === NodeType.ELEMENT_NODE
}

export function tagOf(node: HTMLElement): string {
  return node.tagName?.toLowerCase() ?? ''
}

function normalizeWhitespace(value: string): string {
  return value.replace(/ /g, ' ').replace(/[\s]+/g, ' ')
}

function withFormat(format: TextFormat, tag: string): TextFormat {
  if (tag === 'strong' || tag === 'b') return { ...format, bold: true }
  if (tag === 'em' || tag === 'i') return { ...format, italic: true }
  return format
}

function resolveHref(href: string, context: ConversionContext): string | null {
  const url = unwrapArchiveUrl(href)
  if (!url || url.startsWith('#') || /^javascript:/i.test(url)) return null
  const oldPath = getOldSitePath(url)
  if (oldPath === null) return url
  const target = context.resolveOldSitePath?.(oldPath) ?? null
  if (!target) context.warnings.push(`Usunięto link do starej strony: ${url}`)
  return target
}

export function convertInline(
  nodes: Node[],
  context: ConversionContext,
  format: TextFormat = {},
): LexicalNode[] {
  const result: LexicalNode[] = []
  for (const node of nodes) {
    if (!isElement(node)) {
      const text = normalizeWhitespace(node.text)
      if (text) result.push(textNode(text, format))
      continue
    }
    const tag = tagOf(node)
    if (skippedTags.has(tag)) continue
    if (tag === 'br') {
      result.push(lineBreakNode())
      continue
    }
    if (tag === 'img') {
      context.warnings.push(`Pominięto obraz w treści: ${node.getAttribute('src') ?? ''}`)
      continue
    }
    if (tag === 'a') {
      const children = convertInline(node.childNodes, context, format)
      const href = node.getAttribute('href')
      const target = href ? resolveHref(href, context) : null
      if (target && children.length > 0) {
        result.push(linkNode(target, children, node.getAttribute('target') === '_blank'))
      } else result.push(...children)
      continue
    }
    result.push(...convertInline(node.childNodes, context, withFormat(format, tag)))
  }
  return result
}

function sameFormat(a: LexicalNode, b: LexicalNode): boolean {
  return a.type === 'text' && b.type === 'text' && a.format === b.format
}

export function tidyInline(nodes: LexicalNode[]): LexicalNode[] {
  const merged: LexicalNode[] = []
  for (const node of nodes) {
    const previous = merged[merged.length - 1]
    if (previous && sameFormat(previous, node)) {
      merged[merged.length - 1] = { ...previous, text: `${previous.text}${node.text}` }
    } else merged.push(node)
  }
  while (merged[0]?.type === 'linebreak') merged.shift()
  while (merged[merged.length - 1]?.type === 'linebreak') merged.pop()
  const first = merged[0]
  if (first?.type === 'text') merged[0] = { ...first, text: String(first.text).trimStart() }
  const lastIndex = merged.length - 1
  const last = merged[lastIndex]
  if (last?.type === 'text') merged[lastIndex] = { ...last, text: String(last.text).trimEnd() }
  return merged.filter((node) => node.type !== 'text' || node.text !== '')
}

export function hasVisibleText(nodes: LexicalNode[]): boolean {
  return nodes.some((node) =>
    node.type === 'text'
      ? String(node.text).trim() !== ''
      : Array.isArray(node.children) && hasVisibleText(node.children as LexicalNode[]),
  )
}
