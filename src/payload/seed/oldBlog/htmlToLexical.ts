import {
  headingNode,
  lineBreakNode,
  listNode,
  paragraphNode,
  quoteNode,
  richText,
  textNode,
} from '../lexical'
import {
  convertInline,
  hasVisibleText,
  isElement,
  skippedTags,
  tagOf,
  tidyInline,
} from './convertInline'

import type { ConversionContext, ConversionOptions } from './convertInline'
import type { ElementFormat, LexicalNode, LexicalRoot } from '../lexical'
import type { HTMLElement, Node } from 'node-html-parser'

export type { ConversionOptions }

export type ConversionResult = {
  content: LexicalRoot
  warnings: string[]
}

type Context = ConversionContext

const headingTags: Record<string, 'h2' | 'h3' | 'h4'> = {
  h1: 'h2',
  h2: 'h2',
  h3: 'h3',
  h4: 'h4',
  h5: 'h4',
  h6: 'h4',
}

function alignmentOf(node: HTMLElement): ElementFormat {
  const style = node.getAttribute('style') ?? ''
  const match = style.match(/text-align:\s*(left|center|right|justify)/i)
  return (match?.[1]?.toLowerCase() as ElementFormat | undefined) ?? ''
}

function convertList(node: HTMLElement, context: Context): LexicalNode | null {
  const items = node.childNodes
    .filter(isElement)
    .filter((child) => tagOf(child) === 'li')
    .map((item) => tidyInline(convertInline(item.childNodes, context)))
    .filter(hasVisibleText)
  if (items.length === 0) return null
  const start = Number(node.getAttribute('start') ?? '1')
  return listNode(tagOf(node) === 'ol' ? 'number' : 'bullet', items, start > 0 ? start : 1)
}

function convertTable(node: HTMLElement, context: Context): LexicalNode[] {
  context.warnings.push('Tabelę zamieniono na akapity (wiersz = akapit)')
  return node.querySelectorAll('tr').flatMap((row) => {
    const cells = row
      .querySelectorAll('td, th')
      .map((cell) => tidyInline(convertInline(cell.childNodes, context)))
      .filter(hasVisibleText)
    const inline = cells.flatMap((cell, index) => (index > 0 ? [textNode(' '), ...cell] : cell))
    return hasVisibleText(inline) ? [paragraphNode(tidyInline(inline))] : []
  })
}

function convertBlocks(nodes: Node[], context: Context): LexicalNode[] {
  const blocks: LexicalNode[] = []
  let pending: Node[] = []
  const flush = () => {
    const inline = tidyInline(convertInline(pending, context))
    if (hasVisibleText(inline)) blocks.push(paragraphNode(inline))
    pending = []
  }

  for (const node of nodes) {
    if (!isElement(node)) {
      pending.push(node)
      continue
    }
    const tag = tagOf(node)
    if (skippedTags.has(tag)) continue
    const headingTag = headingTags[tag]
    if (headingTag) {
      flush()
      const inline = tidyInline(convertInline(node.childNodes, context))
      if (hasVisibleText(inline)) blocks.push(headingNode(headingTag, inline))
      continue
    }
    if (tag === 'p') {
      flush()
      const inline = tidyInline(convertInline(node.childNodes, context))
      if (hasVisibleText(inline)) blocks.push(paragraphNode(inline, alignmentOf(node)))
      continue
    }
    if (tag === 'ul' || tag === 'ol') {
      flush()
      const list = convertList(node, context)
      if (list) blocks.push(list)
      continue
    }
    if (tag === 'blockquote') {
      flush()
      const paragraphs = convertBlocks(node.childNodes, context)
      const inline = paragraphs.flatMap((paragraph, index) => [
        ...(index > 0 ? [lineBreakNode()] : []),
        ...((paragraph.children as LexicalNode[] | undefined) ?? []),
      ])
      if (hasVisibleText(inline)) blocks.push(quoteNode(inline))
      continue
    }
    if (tag === 'table') {
      flush()
      blocks.push(...convertTable(node, context))
      continue
    }
    if (tag === 'img' || tag === 'figure') {
      flush()
      context.warnings.push(`Pominięto element <${tag}> w treści`)
      continue
    }
    if (['div', 'section', 'article', 'center'].includes(tag)) {
      flush()
      blocks.push(...convertBlocks(node.childNodes, context))
      continue
    }
    pending.push(node)
  }
  flush()
  return blocks
}

export function htmlToLexical(
  element: HTMLElement,
  options: ConversionOptions = {},
): ConversionResult {
  const context: Context = { ...options, warnings: [] }
  return {
    content: richText(...convertBlocks(element.childNodes, context)),
    warnings: context.warnings,
  }
}
