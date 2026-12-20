import { parse } from 'node-html-parser'

import type { HTMLElement, Node } from 'node-html-parser'

const nestedIndent = '  '

const containerTags = new Set([
  'DIV',
  'SECTION',
  'ARTICLE',
  'TABLE',
  'TBODY',
  'THEAD',
  'TR',
  'TD',
  'TH',
])

function isElement(node: Node): node is HTMLElement {
  return node.nodeType === 1
}

function inlineText(node: Node): string {
  if (!isElement(node)) return node.text
  if (node.tagName === 'BR') return '\n'
  return node.childNodes.map(inlineText).join('')
}

function normalize(text: string): string {
  return text
    .split('\n')
    .map((line) => line.replace(/[^\S\n]+/g, ' ').trim())
    .filter(Boolean)
    .join('\n')
}

function isList(node: Node): boolean {
  return isElement(node) && (node.tagName === 'UL' || node.tagName === 'OL')
}

function listToText(list: HTMLElement, depth = 0): string {
  const items = list.childNodes.filter(isElement).filter(({ tagName }) => tagName === 'LI')
  return items
    .flatMap((item, index) => {
      const marker = list.tagName === 'OL' ? `${index + 1}.` : '-'
      const text = normalize(
        item.childNodes
          .filter((node) => !isList(node))
          .map(inlineText)
          .join(''),
      )
      return [
        ...(text ? [`${nestedIndent.repeat(depth)}${marker} ${text}`] : []),
        ...item.childNodes
          .filter(isElement)
          .filter(isList)
          .map((nested) => listToText(nested, depth + 1)),
      ]
    })
    .join('\n')
}

function blockToText(node: Node): string[] {
  if (!isElement(node)) return [normalize(node.text)]
  if (isList(node)) return [listToText(node)]
  if (containerTags.has(node.tagName)) return node.childNodes.flatMap(blockToText)
  const text = normalize(inlineText(node))
  const level = node.tagName.match(/^H([1-6])$/)?.[1]
  return [text && level ? `${'#'.repeat(Number(level))} ${text.replace(/\n/g, ' ')}` : text]
}

export function htmlToText(html: string): string {
  return parse(html).childNodes.flatMap(blockToText).filter(Boolean).join('\n\n')
}
