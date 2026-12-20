import {
  $createParagraphNode,
  $getRoot,
  $isElementNode,
  $setSelection,
} from '@payloadcms/richtext-lexical/lexical'
import { $convertFromMarkdownString } from '@payloadcms/richtext-lexical/lexical/markdown'

import type { LexicalEditor, LexicalNode } from '@payloadcms/richtext-lexical/lexical'
import type { Transformer } from '@payloadcms/richtext-lexical/lexical/markdown'

const topLevelHeading = /^#(?=\s)/gm

function isEmptyParagraph(node: LexicalNode): boolean {
  return $isElementNode(node) && node.getType() === 'paragraph' && node.isEmpty()
}

export function insertMarkdown(
  editor: LexicalEditor,
  transformers: Transformer[],
  markdown: string,
): void {
  editor.update(
    () => {
      $setSelection(null)
      const root = $getRoot()
      const container = $createParagraphNode()
      $convertFromMarkdownString(markdown.replace(topLevelHeading, '##'), transformers, container)
      if (root.getChildren().every(isEmptyParagraph)) root.clear()
      root.append(...container.getChildren())
    },
    { discrete: true },
  )
}
