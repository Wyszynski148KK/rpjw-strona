import {
  $createParagraphNode,
  $createRangeSelection,
  $createTextNode,
  $getNodeByKey,
  $getSelection,
  $isRangeSelection,
  $isTextNode,
  $setSelection,
} from '@payloadcms/richtext-lexical/lexical'
import { $getNearestBlockElementAncestorOrThrow } from '@payloadcms/richtext-lexical/lexical/utils'

import type {
  ElementNode,
  LexicalEditor,
  RangeSelection,
  TextNode,
} from '@payloadcms/richtext-lexical/lexical'

type SelectedBlock = {
  startKey: string
  startOffset: number
  endKey: string
  endOffset: number
  text: string
}

export type SelectedText = {
  blocks: SelectedBlock[]
  text: string
  hasLink: boolean
}

const paragraphSeparator = '\n\n'

const linkTypes = new Set(['link', 'autolink'])

function isInsideLink(node: TextNode): boolean {
  return node.getParents().some((parent) => linkTypes.has(parent.getType()))
}

function $groupByBlock(nodes: TextNode[]): TextNode[][] {
  const groups = new Map<ElementNode, TextNode[]>()
  for (const node of nodes) {
    const block = $getNearestBlockElementAncestorOrThrow(node)
    groups.set(block, [...(groups.get(block) ?? []), node])
  }
  return [...groups.values()]
}

function $createRange(block: Omit<SelectedBlock, 'text'>): RangeSelection {
  const range = $createRangeSelection()
  range.anchor.set(block.startKey, block.startOffset, 'text')
  range.focus.set(block.endKey, block.endOffset, 'text')
  return range
}

export function $readSelectedText(): SelectedText | null {
  const selection = $getSelection()
  if (!$isRangeSelection(selection) || selection.isCollapsed()) return null
  const [start, end] = selection.isBackward()
    ? [selection.focus, selection.anchor]
    : [selection.anchor, selection.focus]
  const endBlock = end.type === 'element' && end.offset === 0 ? end.getNode() : null
  const nodes = selection
    .getNodes()
    .filter($isTextNode)
    .filter((node) => !endBlock?.isParentOf(node))

  const blocks = $groupByBlock(nodes).flatMap((group) => {
    const first = group[0]
    const last = group[group.length - 1]
    const range = {
      startKey: first.getKey(),
      startOffset: first.getKey() === start.key ? start.offset : 0,
      endKey: last.getKey(),
      endOffset: last.getKey() === end.key ? end.offset : last.getTextContentSize(),
    }
    const text = $createRange(range).getTextContent()
    return text.trim() ? [{ ...range, text }] : []
  })
  if (blocks.length === 0) return null
  return {
    blocks,
    text: blocks.map((block) => block.text.trim()).join(paragraphSeparator),
    hasLink: nodes.some(isInsideLink),
  }
}

function $isUnchanged(block: SelectedBlock): boolean {
  const isPresent = [block.startKey, block.endKey].every((key) => $isTextNode($getNodeByKey(key)))
  return isPresent && $createRange(block).getTextContent() === block.text
}

function $clearMixedFormat(block: SelectedBlock): void {
  const first = $getNodeByKey(block.startKey)
  if (block.startKey !== block.endKey && block.startOffset === 0 && $isTextNode(first)) {
    first.setFormat(0)
  }
}

function $replaceBlock(block: SelectedBlock, text: string): void {
  const leading = block.text.match(/^\s*/)?.[0] ?? ''
  const trailing = block.text.match(/\s*$/)?.[0] ?? ''
  $clearMixedFormat(block)
  const range = $createRange(block)
  $setSelection(range)
  range.insertText(`${leading}${text}${trailing}`)
}

function $replaceAll(blocks: SelectedBlock[], paragraphs: string[]): void {
  const range = $createRange({
    startKey: blocks[0].startKey,
    startOffset: blocks[0].startOffset,
    endKey: blocks[blocks.length - 1].endKey,
    endOffset: blocks[blocks.length - 1].endOffset,
  })
  $setSelection(range)
  if (paragraphs.length === 1) {
    range.insertText(paragraphs[0])
    return
  }
  range.insertNodes(
    paragraphs.map((paragraph) => $createParagraphNode().append($createTextNode(paragraph))),
  )
}

export function replaceSelectedText(
  editor: LexicalEditor,
  { blocks }: SelectedText,
  text: string,
): boolean {
  if (!editor.getEditorState().read(() => blocks.every($isUnchanged))) return false
  const paragraphs = text
    .split(/\n{2,}/)
    .map((paragraph) => paragraph.replace(/\s*\n\s*/g, ' ').trim())
    .filter(Boolean)
  if (paragraphs.length === 0) return false
  editor.update(
    () => {
      if (paragraphs.length !== blocks.length) {
        $replaceAll(blocks, paragraphs)
        return
      }
      for (let index = blocks.length - 1; index >= 0; index--) {
        $replaceBlock(blocks[index], paragraphs[index])
      }
    },
    { discrete: true },
  )
  return true
}
